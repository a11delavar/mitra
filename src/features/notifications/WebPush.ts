import type { EntityManager } from '@mikro-orm/core'
import type { User } from '#features/identity'
import { TimeZone } from '#features/time/TimeZone.js'
import { model, entity, property } from '#infrastructure/model'
import { z } from 'zod'
import { validation } from '#infrastructure/validation'
import type { ReminderNotification } from '#features/reminders/ReminderNotification.js'
import { NotificationDestination } from './NotificationDestination.js'
import type { Notifier } from './server/Notifier.js'
import { type DeviceFacts } from './DeviceFacts.js'

export type PushKeys = { p256dh: string, auth: string }

/** What a browser registers itself with: its push keys, and the facts and reader it reports. */
export type WebPushRegistration = DeviceFacts & {
	readonly keys: PushKeys
	readonly timeZone?: TimeZone | string
	readonly locale?: string
}

/** A browser, reached through Web Push: the browser registers it, and keeps it current, itself. */
@model('WebPush')
@entity({ discriminatorValue: 'web-push' })
export class WebPush extends NotificationDestination {
	private static readonly shortBrands = new Map([['Google Chrome', 'Chrome'], ['Microsoft Edge', 'Edge'], ['Mozilla Firefox', 'Firefox']])

	/**
	 * The browser at `endpoint`, whoever's it is: a browser signed in to by another user registers the same endpoint,
	 * which then becomes theirs (`register`).
	 */
	static at(em: EntityManager, endpoint: URL) {
		return em.findOne(WebPush, { endpoint })
	}

	@validation(z.object({ p256dh: z.string().min(1), auth: z.string().min(1) }, 'Missing subscription endpoint or keys'))
	declare keys: PushKeys

	@validation(z.string().max(64).nullish())
	@property({ type: 'string', nullable: true }) platform?: string

	@validation(z.string().max(64).nullish())
	@property({ type: 'string', nullable: true }) browser?: string

	@validation(z.boolean().nullish())
	@property({ type: 'boolean', nullable: true }) mobile?: boolean

	constructor(init?: Partial<WebPush>) {
		super()
		this.type = 'web-push'
		Object.assign(this, init)
	}

	/** What the browser reports about itself, e.g. "Chrome on Android". */
	get label() {
		const browser = !this.browser ? undefined : WebPush.shortBrands.get(this.browser) ?? this.browser
		const platform = this.platform || undefined
		if (browser && platform) {
			return String(t('${browser} on ${platform}', { browser, platform }))
		}
		return String(browser ?? platform ?? t('Unknown device'))
	}

	get icon() {
		return this.mobile ? 'smartphone' : 'monitor'
	}

	/**
	 * This browser, for `user`: registering an endpoint again updates it, whoever's it was, and a renewed subscription
	 * takes the place of the one it replaces.
	 */
	async add(em: EntityManager, user: User, previousEndpoint?: string) {
		const destination = await WebPush.at(em, this.endpoint) ?? new WebPush({ id: crypto.randomUUID(), endpoint: this.endpoint })
		destination.register(user.id, this)
		const replaced = previousEndpoint ? URL.parse(previousEndpoint) : undefined
		const [previous] = replaced && replaced.href !== this.endpoint.href
			? await user.filterNotificationDestinations(em, { endpoint: replaced, type: 'web-push' })
			: []
		if (previous) {
			destination.succeed(previous)
			em.remove(previous)
		}
		em.persist(destination)
		return destination
	}

	get status() {
		return t('last seen ${when}', { when: !this.lastSeenAt ? t('never') : new DateTime(this.lastSeenAt).since().format() }).toString()
	}

	deliver(notification: ReminderNotification, notifier: Notifier) {
		return notifier.webPush(this, notification)
	}

	/**
	 * Restamps what the device reports on every registration, leaving the user's `name` alone. A browser signed in to by
	 * another user becomes theirs, as its endpoint is unique, but the name the previous user gave it does not.
	 */
	register(userId: string, registration: WebPushRegistration) {
		if (this.userId && this.userId !== userId) {
			this.name = undefined
		}
		this.userId = userId
		this.keys = { p256dh: registration.keys.p256dh, auth: registration.keys.auth }
		this.timeZone = TimeZone.parse(registration.timeZone)
		this.locale = registration.locale ?? this.locale
		this.platform = registration.platform
		this.browser = registration.browser
		this.mobile = registration.mobile
		this.lastSeenAt = new Date()
	}

	/**
	 * Takes over from the subscription the browser rotated away from. The service worker that re-subscribes
	 * cannot read the app's locale, and the user's name belongs to the device, not the endpoint.
	 */
	succeed(previous: NotificationDestination) {
		this.name ??= previous.name
		this.locale ??= previous.locale
	}
}
