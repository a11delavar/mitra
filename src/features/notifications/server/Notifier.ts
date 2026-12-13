import webpush from 'web-push'
import { fetch } from 'undici'
import type { EntityClass } from '@mikro-orm/core'
import type { User } from '#features/identity'
import type { Webhook } from '#features/webhooks/Webhook.js'
import type { ReminderNotification } from '#features/reminders/ReminderNotification.js'
import { createLogger } from '#infrastructure/logging/Logger.js'
import { orm } from '#infrastructure/database/orm.js'
import { State } from '#infrastructure/database/State.js'
import { environment } from '#infrastructure/server/Environment.js'
import { instanceOrigin } from '#infrastructure/http/instanceUrl.js'
import { OutboundAgent, RefusedAddress } from '#infrastructure/http/outbound.js'
import { type WebPush } from '../WebPush.js'
import { type ServiceNotificationDestination, type NotificationRequest } from '../ServiceNotificationDestination.js'

interface VapidKeys {
	readonly publicKey: string
	readonly privateKey: string
}

/**
 * Sends notifications to a user's destinations. Each destination says what it is sent and the notifier how: a browser
 * through Web Push, signed with the instance's own keys, made once and kept; a service of the user's own by an HTTP
 * request, as a webhook is sent what it hears of, retried until the deadline. A reminder after its event is worse than none, so unlike Standard
 * Webhooks' schedule of days, the retries end with the reminder's grace. They are held in memory, as push is; the
 * reminder notifier's watermark bounds what a restart replays.
 */
export class Notifier {
	protected readonly logger = createLogger('Notifier')

	/** Before each attempt at a service, from the first. */
	static delays = [0, 5_000, 30_000, 120_000]

	static readonly timeout = 10_000

	private static readonly agent = new OutboundAgent({ privateNetwork: environment.privateNetwork, maxResponseSize: 64 * 1024 })

	private static keys?: Promise<VapidKeys>

	/** The instance's keys, read or made on first use rather than as the server loads. */
	private static vapid() {
		return Notifier.keys ??= (async () => {
			const stored = await State.read<VapidKeys>(orm.em.fork(), 'vapid')
			if (stored) {
				return stored
			}
			const made = webpush.generateVAPIDKeys()
			await State.write(orm.em.fork(), 'vapid', made)
			createLogger('Notifier').info('Generated a new VAPID keypair for push notifications')
			return made
		})()
	}

	/** The key a browser subscribes with. */
	static async publicKey() {
		return (await Notifier.vapid()).publicKey
	}

	/**
	 * Delivers `notification` to each destination the user has, or the one `only` names; one gone for good is let go. A
	 * service's first attempt is noted on it before this answers.
	 */
	async notify(user: User, notification: ReminderNotification, only?: string) {
		const em = orm.em.fork()
		const destinations = only ? await user.filterNotificationDestinations(em, { id: only }) : await user.getNotificationDestinations(em)
		const heading = notification.facts.heading
		if (!destinations.length) {
			this.logger.warn(`"${heading}" not delivered: user ${user.id} has no notification destinations on this instance.`)
			return
		}
		this.logger.debug(`Delivering "${heading}" to ${destinations.length} destination(s) for user ${user.id}`)
		const linked = await this.link(notification)
		await Promise.all(destinations.map(async destination => {
			if (await destination.deliver(linked, this) === 'gone') {
				em.remove(destination)
				this.logger.info(`Let go of a destination that is gone for user ${user.id} (${destination.endpoint.href.slice(0, 48)}…).`)
			}
		}))
		await em.flush()
	}

	/** Pushes `notification` to a browser, written for it. */
	async webPush(destination: WebPush, notification: ReminderNotification) {
		const { publicKey, privateKey } = await Notifier.vapid()
		const now = Date.now()
		const options = { TTL: notification.ttlSeconds(now), urgency: 'high', vapidDetails: { subject: environment.vapidSubject, publicKey, privateKey } } as const
		try {
			await webpush.sendNotification({ endpoint: destination.endpoint.href, keys: destination.keys }, JSON.stringify(notification.for(destination, now)), options)
			destination.delivered()
			return undefined
		} catch (error) {
			const status = (error as { statusCode?: number }).statusCode
			if (status === 404 || status === 410) {
				return 'gone'
			}
			destination.delivered(error instanceof Error ? error.message : String(error))
			this.logger.warn(`Push to ${destination.endpoint.href.slice(0, 48)}… failed:`, error instanceof Error ? error.message : error)
			return undefined
		}
	}

	/**
	 * Sends `request` to a service, answering once the first attempt has: what it ran into, if anything. The retries go on
	 * without holding up the caller, and each attempt is noted on the destination, as people wiring a pipeline need to see
	 * it fail.
	 */
	send(destination: ServiceNotificationDestination | Webhook, request: NotificationRequest, deadline: number) {
		const attempt = async (index: number): Promise<string | undefined> => {
			const error = await Notifier.attempt(request)
			await this.note(destination, error)
			const delay = Notifier.delays[index + 1]
			if (error?.retry && delay !== undefined && Date.now() + delay < deadline) {
				this.logger.debug(`Retrying ${request.url.host} in ${delay / 1000}s: ${error.message}`)
				setTimeout(() => void attempt(index + 1), delay).unref()
			} else if (error) {
				this.logger.warn(`Not delivered to ${request.url.host}: ${error.message}`)
			}
			return error?.message
		}
		return attempt(0)
	}

	/** The links a reader outside the browser needs, which only the server can write: none without the instance's address. */
	private link(notification: ReminderNotification) {
		const origin = instanceOrigin()
		return Promise.resolve(notification.linked(origin ? { origin } : undefined))
	}

	private static async attempt({ url, headers, body }: NotificationRequest) {
		try {
			// A service answers where it was added: a redirect is reported as its status, not followed.
			const response = await fetch(url, { method: 'POST', headers, body, redirect: 'manual', signal: AbortSignal.timeout(Notifier.timeout), dispatcher: Notifier.agent })
			if (response.status >= 200 && response.status < 300) {
				return undefined
			}
			// What a service says in words is worth showing; an HTML error page is not.
			const detail = response.headers.get('content-type')?.includes('html') ? '' : (await response.text().catch(() => '')).replace(/\s+/g, ' ').trim().slice(0, 120)
			return {
				message: [`HTTP ${response.status}`, response.statusText, detail].filter(Boolean).join(' · '),
				// Only what may pass: the service's own trouble, or too many requests. A 401 or 404 stays until the address is fixed.
				retry: response.status >= 500 || response.status === 429 || response.status === 408,
			}
		} catch (error) {
			// fetch fails with a TypeError whose cause says why.
			const cause = error instanceof Error && error.cause instanceof Error ? error.cause : error
			return { message: cause instanceof Error ? cause.message : String(cause), retry: !(cause instanceof RefusedAddress) }
		}
	}

	/** Noted at once, as a retry outlives the request that started it. */
	private async note(destination: ServiceNotificationDestination | Webhook, error: { message: string } | undefined) {
		destination.delivered(error?.message)
		try {
			await orm.em.fork().nativeUpdate(destination.constructor as EntityClass<{ id: string, lastError?: string | null, lastDeliveredAt?: Date | null }>, { id: destination.id }, {
				lastError: destination.lastError ?? null,
				lastDeliveredAt: destination.lastDeliveredAt ?? null,
			})
		} catch (cause) {
			this.logger.warn('Could not note a delivery:', cause instanceof Error ? cause.message : cause)
		}
	}
}

export const notifier = new Notifier()
