import { converter } from '@a11d/converter'
import type { EntityManager } from '@mikro-orm/core'
import { User } from '#features/identity'
import { TimeZone } from '#features/time/TimeZone.js'
import { z } from 'zod'
import { entity, primaryKey, property, manyToOne, unique, withheld, instant, url, UrlMapper } from '#infrastructure/model'
import { validation } from '#infrastructure/validation'
import type { ReminderNotification } from '#features/reminders/ReminderNotification.js'
import type { Notifier } from './server/Notifier.js'

/** A BCP 47 tag every Intl formatter takes, as one they refuse would throw at each of its reminders. */
export const localeTag = z.string().refine(tag => {
	try {
		return Intl.getCanonicalLocales(tag).length === 1
	} catch {
		return false
	}
}, 'Not a locale, like en-GB')

/**
 * Where the user's notifications arrive, one class per kind: a browser by Web Push, or a service of the user's own. Each
 * is a reader of its own, its notifications written in its `locale` and read in its `timeZone`, and each knows how it is
 * added and delivered to.
 */
@entity({ abstract: true, discriminatorColumn: 'type' })
@unique({
	name: 'notification_destination_endpoint_unique',
	// Only a browser's endpoint is unique: two destinations may well share a server, or two people one topic.
	expression: 'create unique index `notification_destination_endpoint_unique` on `notification_destination` (`endpoint`) where `type` = \'web-push\'',
})
export abstract class NotificationDestination {
	@primaryKey({ type: 'string' }) id!: string
	@manyToOne(() => User, { mapToPk: true, deleteRule: 'cascade' }) userId!: string
	@property({ type: 'string' }) type!: string

	/** Where it is delivered: a browser's push service endpoint, or the address of the user's service. */
	@validation(z.instanceof(URL, { error: 'Missing where it is delivered' }).refine(address => address.href.length <= 2000, 'The address is too long'))
	@converter(url)
	@property({ type: UrlMapper }) endpoint!: URL

	/** What it is delivered with (a browser's push keys, a service's credentials), never sent to a client. */
	@property({ type: 'json' })
	@converter(withheld()) keys!: Record<string, string | undefined>

	@validation(z.string().trim().max(60).nullish())
	@property({ type: 'string', nullable: true }) name?: string

	/** The zone floating reminders resolve in and its notifications are read in. */
	@converter(TimeZone.converter)
	@property({ type: TimeZone.Mapper, nullable: true }) timeZone?: TimeZone

	/** The app's locale where it was added (a BCP 47 tag), which its notifications are written and formatted in. */
	@validation(localeTag.nullish())
	@property({ type: 'string', nullable: true }) locale?: string

	@converter(instant)
	@property({ type: 'Date', nullable: true }) lastSeenAt?: Date

	/** When a notification last arrived, and why the last attempt did not, if it did not. */
	@converter(instant)
	@property({ type: 'Date', nullable: true }) lastDeliveredAt?: Date
	@property({ type: 'string', nullable: true }) lastError?: string

	constructor(init?: Partial<NotificationDestination>) {
		Object.assign(this, init)
	}

	/** What it is called without a name of the user's own. */
	abstract get label(): string

	abstract get icon(): string

	/** How it is doing, as its row says: when a browser last checked in, or when a service last received something. */
	abstract get status(): string

	/** Whether a visitor to the demo may add one: a browser may; a service would have the server send wherever they name. */
	static readonly supportedInDemo: boolean = true

	/**
	 * Adds this, as a browser sent it, for `user`, answering the destination that is kept: one the server makes, or one this
	 * renews, taking from what was sent only what the kind's own (never the id, owner or delivery record a request
	 * carried). `previousEndpoint` names one of the user's that this replaces, as a browser's rotated subscription does.
	 */
	abstract add(em: EntityManager, user: User, previousEndpoint?: string): Promise<NotificationDestination>

	/** Sends `notification` here by the notifier's means, answering `gone` when this destination no longer exists. */
	abstract deliver(notification: ReminderNotification, notifier: Notifier): Promise<'gone' | undefined>

	/** Notes how the last delivery went, keeping the time of the last one that arrived. */
	delivered(error?: string, now = new Date()) {
		this.lastError = error?.slice(0, 240) || undefined
		if (!error) {
			this.lastDeliveredAt = now
		}
	}

	/** An empty name falls back to its label. */
	rename(name: string | undefined) {
		this.name = name?.trim() || undefined
	}
}
