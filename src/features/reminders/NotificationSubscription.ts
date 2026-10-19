import { converter } from '@a11d/converter'
import { User } from '#features/identity'
import { TimeZone } from '#features/time/TimeZone.js'
import { entity, primaryKey, property, manyToOne, unique, withheld, instant } from '#infrastructure/model'

/**
 * Somewhere the user's reminders arrive, one class per kind: so far a browser's push subscription. Each is a reader of its
 * own, its notifications written in its `locale` and read in its `timeZone`.
 */
@entity({ abstract: true, discriminatorColumn: 'type' })
// Only a browser's endpoint is unique: other kinds of destination may well share an address.
@unique({ name: 'notification_subscription_endpoint_unique', expression: 'create unique index `notification_subscription_endpoint_unique` on `notification_subscription` (`endpoint`) where `type` = \'web-push\'' })
export abstract class NotificationSubscription {
	@primaryKey({ type: 'string' }) id!: string
	@manyToOne(() => User, { mapToPk: true, deleteRule: 'cascade' }) userId!: string
	@property({ type: 'string' }) type!: string

	/** Where it is delivered: for a browser, its push service's endpoint. */
	@property({ type: 'string' }) endpoint!: string

	/** What it is delivered with (a browser's push keys), never sent to a client. */
	@property({ type: 'json' })
	@converter(withheld()) keys!: Record<string, string | undefined>

	@property({ type: 'string', nullable: true }) name?: string

	/** The zone floating reminders resolve in and its notifications are read in. */
	@converter(TimeZone.converter)
	@property({ type: TimeZone.Mapper, nullable: true }) timeZone?: TimeZone

	/** The app's locale where it was added (a BCP 47 tag), which its notifications are written and formatted in. */
	@property({ type: 'string', nullable: true }) locale?: string

	@converter(instant)
	@property({ type: 'Date', nullable: true }) lastSeenAt?: Date

	/** When a notification last arrived, and why the last attempt did not, if it did not. */
	@converter(instant)
	@property({ type: 'Date', nullable: true }) lastDeliveredAt?: Date
	@property({ type: 'string', nullable: true }) lastError?: string

	constructor(init?: Partial<NotificationSubscription>) {
		Object.assign(this, init)
	}

	/** What a device reports, as it is kept: trimmed, at most `max` characters, none when blank. */
	protected static textOf(value: string | undefined, max: number) {
		return value?.trim().slice(0, max) || undefined
	}

	/** Notes how the last delivery went, keeping the time of the last one that arrived. */
	delivered(error?: string, now = new Date()) {
		this.lastError = error?.slice(0, 240) || undefined
		if (!error) {
			this.lastDeliveredAt = now
		}
	}

	/** A tag every Intl formatter takes: one they refuse would throw at each of its reminders. */
	static localeOf(tag: unknown) {
		try {
			return typeof tag === 'string' ? Intl.getCanonicalLocales(tag)[0] : undefined
		} catch {
			return undefined
		}
	}

	/**
	 * Takes over from the subscription the browser rotated away from. The service worker that re-subscribes
	 * cannot read the app's locale, and the user's name belongs to the device, not the endpoint.
	 */
	succeed(previous: NotificationSubscription) {
		this.name ??= previous.name
		this.locale ??= previous.locale
	}

	/** An empty name falls back to what the browser reports. */
	rename(name: string | undefined) {
		this.name = NotificationSubscription.textOf(name, 60)
	}
}
