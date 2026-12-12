import type { EntityManager } from '@mikro-orm/core'
import { z } from 'zod'
import type { User } from '#features/identity'
import { validation } from '#infrastructure/validation'
import type { ReminderNotification } from '#features/reminders/ReminderNotification.js'
import { NotificationDestination } from './NotificationDestination.js'
import type { Notifier } from './server/Notifier.js'

/** The HTTP request a service is sent a notification as. */
export interface NotificationRequest {
	readonly url: URL
	readonly headers: Readonly<Record<string, string>>
	readonly body: string
}

/** An address the server may send to: http(s), without credentials in it, as those belong in a field of their own. */
export const serviceAddress = z.instanceof(URL, { error: 'Enter an http or https address' })
	.refine(address => ['http:', 'https:'].includes(address.protocol), 'Enter an http or https address')
	.refine(address => !address.username && !address.password && !address.hash, 'Enter the address without a user name or password in it')

/**
 * A service of the user's own, which the server sends each notification to as an HTTP request, written in the shape that
 * service reads. It is added in a browser, and so reads its notifications in that browser's locale and zone.
 */
export abstract class ServiceNotificationDestination extends NotificationDestination {
	static override readonly supportedInDemo: boolean = false

	@validation(serviceAddress) declare endpoint: URL

	/** The request carrying `notification`, written as the service expects it. */
	abstract request(notification: ReminderNotification, now: number): Promise<NotificationRequest>

	/** A new one of this kind for `user`, as two may well share an address, keeping of what was sent what `merge` takes. */
	add(em: EntityManager, user: User) {
		const destination = new (this.constructor as new (init: Partial<ServiceNotificationDestination>) => this)({ id: crypto.randomUUID(), userId: user.id })
		destination.merge(this)
		em.persist(destination)
		return Promise.resolve(destination)
	}

	/** Takes what was sent that every service keeps: where it is, its name, and the reader it reads as. A kind adds its own. */
	protected merge(sent: this) {
		this.endpoint = sent.endpoint
		this.rename(sent.name)
		this.timeZone = sent.timeZone
		this.locale = sent.locale
	}

	/** Retried until the reminder's grace runs out. A service is never gone: a failure is noted, as the address is the user's to fix. */
	async deliver(notification: ReminderNotification, notifier: Notifier) {
		const now = Date.now()
		await notifier.send(this, await this.request(notification, now), now + notification.ttlSeconds(now) * 1000)
		return undefined
	}

	get status() {
		return String(!this.lastDeliveredAt ? t('nothing delivered yet') : t('last delivered ${when}', { when: new DateTime(this.lastDeliveredAt).since().format() }))
	}

	/** The header `credentials` sign in with: `user:password` as Basic credentials, anything else as a bearer token. */
	protected authorization(credentials: string | undefined): Record<string, string> {
		return !credentials ? {} : credentials.includes(':')
			? { authorization: `Basic ${btoa(String.fromCharCode(...new TextEncoder().encode(credentials)))}` }
			: { authorization: `Bearer ${credentials}` }
	}
}
