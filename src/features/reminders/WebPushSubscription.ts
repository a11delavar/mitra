import type { EntityManager } from '@mikro-orm/core'
import { TimeZone } from '#features/time/TimeZone.js'
import { model, entity, property } from '#infrastructure/model'
import { NotificationSubscription } from './NotificationSubscription.js'
import { type DeviceFacts } from './DeviceFacts.js'

export type PushKeys = { p256dh: string, auth: string }

/** A browser's push subscription: the browser registers it, and keeps it current, itself. */
@model('WebPushSubscription')
@entity({ discriminatorValue: 'web-push' })
export class WebPushSubscription extends NotificationSubscription {
	/**
	 * The subscription at `endpoint`, whoever's it is: a browser signed in to by another user registers the same endpoint,
	 * which then becomes theirs (`register`).
	 */
	static at(em: EntityManager, endpoint: string) {
		return em.findOne(WebPushSubscription, { endpoint })
	}

	declare keys: PushKeys

	@property({ type: 'string', nullable: true }) platform?: string
	@property({ type: 'string', nullable: true }) browser?: string
	@property({ type: 'boolean', nullable: true }) mobile?: boolean

	constructor(init?: Partial<WebPushSubscription>) {
		super()
		this.type = 'web-push'
		Object.assign(this, init)
	}

	/**
	 * Restamps what the device reports on every registration, leaving the user's `name` alone. A browser signed in to by
	 * another user becomes theirs, as its endpoint is unique, but the name the previous user gave it does not.
	 */
	register(userId: string, registration: DeviceFacts & { keys: PushKeys, timeZone?: string, locale?: string }) {
		if (this.userId && this.userId !== userId) {
			this.name = undefined
		}
		this.userId = userId
		this.keys = registration.keys
		this.timeZone = TimeZone.parse(registration.timeZone)
		this.locale = NotificationSubscription.localeOf(registration.locale) ?? this.locale
		this.platform = WebPushSubscription.textOf(registration.platform, 64)
		this.browser = WebPushSubscription.textOf(registration.browser, 64)
		this.mobile = registration.mobile
		this.lastSeenAt = new Date()
	}
}
