import { z } from 'zod'
import { model, entity, property } from '#infrastructure/model'
import { validation, ValidationError } from '#infrastructure/validation'
import type { ReminderNotification } from '#features/reminders/ReminderNotification.js'
import { ServiceNotificationDestination, type NotificationRequest } from './ServiceNotificationDestination.js'

/**
 * An Apprise API, which fans a notification out to the services it names: a configuration saved there, addressed by its
 * key (`/notify/<key>`) and optionally narrowed to a `tag`, or the Apprise URLs given here (`/notify/`).
 */
@model('Apprise')
@entity({ discriminatorValue: 'apprise' })
export class Apprise extends ServiceNotificationDestination {
	/**
	 * The notify address for an API at `base`: under a saved configuration's `key`, or stateless. An address that already
	 * names `/notify/…` is kept as it is.
	 */
	static endpointOf(base: URL, key?: string) {
		if (/\/notify(\/|$)/.test(base.pathname)) {
			return base
		}
		return new URL(`notify/${key ? encodeURIComponent(key) : ''}`, base.href.endsWith('/') ? base : `${base.href}/`)
	}

	/** Apprise URLs carry each service's own tokens, so they are kept as secrets, beside `user:password` where the API asks. */
	@validation(z.object({ urls: z.string().max(4000).nullish(), credentials: z.string().max(500).nullish() }).nullish())
	declare keys: { urls?: string, credentials?: string }

	/** Narrows a saved configuration to some of its services. */
	@validation(z.string().max(120).nullish())
	@property({ type: 'string', nullable: true }) tag?: string

	constructor(init?: Partial<Apprise>) {
		super()
		this.type = 'apprise'
		Object.assign(this, init)
	}

	/** Whether the address names a saved configuration, which then needs no URLs. */
	get keyed() {
		return /\/notify\/[^/]+\/?$/.test(this.endpoint.pathname)
	}

	/**
	 * The API's notify address, which needs a saved configuration's key in it, or URLs to notify: a rule across two
	 * members, so it is checked here, once the address is the one kept.
	 */
	protected override merge(sent: this) {
		super.merge(sent)
		this.endpoint = Apprise.endpointOf(sent.endpoint)
		this.tag = sent.tag || undefined
		this.keys = { urls: sent.keys?.urls || undefined, credentials: sent.keys?.credentials || undefined }
		if (!this.keyed && !this.keys.urls) {
			throw new ValidationError('Give the key of a configuration saved on the Apprise API, or the Apprise URLs to notify', ['endpoint', 'keys'])
		}
	}

	get label() {
		return `Apprise · ${this.endpoint.host}`
	}

	get icon() {
		return 'megaphone'
	}

	request(notification: ReminderNotification, now: number): Promise<NotificationRequest> {
		const shown = notification.for(this, now)
		return Promise.resolve({
			url: this.endpoint,
			headers: { 'content-type': 'application/json', ...this.authorization(this.keys.credentials) },
			body: JSON.stringify({
				title: shown.title,
				// Apprise has no click target, so the link goes on a line of its own, which most services make tappable.
				body: [shown.body, notification.absolute(shown.url)].filter(Boolean).join('\n') || shown.title,
				type: 'info',
				format: 'text',
				...this.keyed ? {} : { urls: this.keys.urls },
				...this.tag ? { tag: this.tag } : {},
			}),
		})
	}
}
