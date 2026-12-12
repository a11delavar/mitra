import { z } from 'zod'
import { model, entity } from '#infrastructure/model'
import { validation } from '#infrastructure/validation'
import type { ReminderNotification } from '#features/reminders/ReminderNotification.js'
import { ServiceNotificationDestination, serviceAddress, type NotificationRequest } from './ServiceNotificationDestination.js'

/**
 * An ntfy topic, addressed by its URL (`https://ntfy.sh/<topic>`, or on a server of one's own). Notifications are
 * published as JSON to the server's root, the entry as what tapping it opens, on Android and iOS alike.
 */
@model('Ntfy')
@entity({ discriminatorValue: 'ntfy' })
export class Ntfy extends ServiceNotificationDestination {
	/** The topic is the address's last segment, the server everything before it (ntfy may be served under a path). */
	@validation(serviceAddress.refine(address => !address.search && /^(\/[^/]+)*\/[\w-]{1,64}\/?$/.test(address.pathname), 'Name the topic in the address, like https://ntfy.sh/your-topic'))
	declare endpoint: URL

	/** An access token (`tk_…`) or `user:password`, where the topic is protected. */
	@validation(z.object({ token: z.string().max(500).nullish() }).nullish())
	declare keys: { token?: string }

	constructor(init?: Partial<Ntfy>) {
		super()
		this.type = 'ntfy'
		Object.assign(this, init)
	}

	protected override merge(sent: this) {
		super.merge(sent)
		this.endpoint = new URL(sent.endpoint.href.replace(/\/+$/, ''))
		this.keys = { token: sent.keys?.token || undefined }
	}

	/** Where it publishes: the server, whose root takes every topic's messages. */
	get server() {
		return new URL('./', this.endpoint)
	}

	get topic() {
		return this.endpoint.pathname.split('/').at(-1)!
	}

	get label() {
		return `ntfy · ${this.endpoint.host}${this.endpoint.pathname}`
	}

	get icon() {
		return 'bell'
	}

	request(notification: ReminderNotification, now: number): Promise<NotificationRequest> {
		const shown = notification.for(this, now)
		const click = notification.absolute(shown.url)
		return Promise.resolve({
			url: this.server,
			headers: { 'content-type': 'application/json', ...this.authorization(this.keys.token) },
			body: JSON.stringify({
				topic: this.topic,
				title: shown.title,
				message: shown.body || shown.title,
				tags: [notification.facts.kind === 'task' ? 'white_check_mark' : 'calendar'],
				// Reminders are time-critical: ntfy's "high" sounds and vibrates longer, where "urgent" would break through Do Not Disturb.
				priority: 4,
				...click ? { click } : {},
			}),
		})
	}
}
