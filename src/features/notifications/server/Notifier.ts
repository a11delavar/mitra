import webpush from 'web-push'
import type { User } from '#features/identity'
import type { ReminderNotification } from '#features/reminders/ReminderNotification.js'
import { createLogger } from '#infrastructure/logging/Logger.js'
import { orm } from '#infrastructure/database/orm.js'
import { State } from '#infrastructure/database/State.js'
import { environment } from '#infrastructure/server/Environment.js'
import { type WebPush } from '../WebPush.js'

interface VapidKeys {
	readonly publicKey: string
	readonly privateKey: string
}

/**
 * Sends notifications to a user's destinations. Each destination says what it is sent and the notifier how: a browser
 * through Web Push, signed with the instance's own keys, made once and kept.
 */
export class Notifier {
	protected readonly logger = createLogger('Notifier')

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

	/** Delivers `notification` to each destination the user has, or the one `only` names; one gone for good is let go. */
	async notify(user: User, notification: ReminderNotification, only?: string) {
		const em = orm.em.fork()
		const destinations = only ? await user.filterNotificationDestinations(em, { id: only }) : await user.getNotificationDestinations(em)
		const heading = notification.facts.heading
		if (!destinations.length) {
			this.logger.warn(`"${heading}" not delivered: user ${user.id} has no notification destinations on this instance.`)
			return
		}
		this.logger.debug(`Delivering "${heading}" to ${destinations.length} destination(s) for user ${user.id}`)
		await Promise.all(destinations.map(async destination => {
			if (await destination.deliver(notification, this) === 'gone') {
				em.remove(destination)
				this.logger.info(`Let go of a destination that is gone for user ${user.id} (${destination.endpoint.slice(0, 48)}…).`)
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
			await webpush.sendNotification({ endpoint: destination.endpoint, keys: destination.keys }, JSON.stringify(notification.for(destination, now)), options)
			destination.delivered()
			return undefined
		} catch (error) {
			const status = (error as { statusCode?: number }).statusCode
			if (status === 404 || status === 410) {
				return 'gone'
			}
			destination.delivered(error instanceof Error ? error.message : String(error))
			this.logger.warn(`Push to ${destination.endpoint.slice(0, 48)}… failed:`, error instanceof Error ? error.message : error)
			return undefined
		}
	}
}

export const notifier = new Notifier()
