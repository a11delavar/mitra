import { converter } from '@a11d/converter'
import { z } from 'zod'
import { User } from '#features/identity'
import { EntryDeleted, EntryEvent } from '#features/entries'
import { ReminderDue } from '#features/reminders/Reminders.js'
import type { ReminderNotification } from '#features/reminders/ReminderNotification.js'
import { localeTag } from '#features/notifications/NotificationDestination.js'
import { serviceAddress, type NotificationRequest } from '#features/notifications/ServiceNotificationDestination.js'
import { TimeZone } from '#features/time/TimeZone.js'
import { model, entity, primaryKey, property, manyToOne, withheld, instant, url, UrlMapper, DomainEvent, type DomainEventKind } from '#infrastructure/model'
import { validation } from '#infrastructure/validation'

/**
 * An address of the user's own that Mitra tells what happens, for an automation to act on: the events it picked, each a
 * JSON request signed as Standard Webhooks (standardwebhooks.com) sign, so a receiver can verify it came from this
 * instance, or ignore the signature. Not a notification: nobody reads it but a program.
 */
@model('Webhook')
@entity()
export class Webhook {
	/**
	 * A new signing secret: `whsec_` and 24 random bytes in base64, as Standard Webhooks writes one. Made in the browser
	 * adding the webhook, which shows it to the user before it is sent, so the server never has to answer it.
	 */
	static secret() {
		return `whsec_${btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24))))}`
	}

	/** HMAC-SHA256 under the secret's bytes (the base64 after `whsec_`), in base64. */
	static async sign(secret: string, content: string) {
		const bytes = Uint8Array.from(atob(secret.replace(/^whsec_/, '')), character => character.charCodeAt(0))
		const key = await crypto.subtle.importKey('raw', bytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
		const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(content)))
		return btoa(String.fromCharCode(...signature))
	}

	/** How long a change to an entry is worth retrying. */
	static readonly patience = 5 * 60_000

	@primaryKey({ type: 'string' }) id!: string
	@manyToOne(() => User, { mapToPk: true, deleteRule: 'cascade' }) userId!: string

	@validation(serviceAddress.refine(address => address.href.length <= 2000, 'The address is too long'))
	@converter(url)
	@property({ type: UrlMapper }) endpoint!: URL

	/** Its signing secret, which its receiver checks requests against: Standard Webhooks' 24 to 64 bytes. Never answered. */
	@validation(z.string({ error: 'Missing the signing secret' }).regex(/^whsec_[A-Za-z0-9+/]{32,88}={0,2}$/, 'A signing secret is whsec_ and base64'))
	@converter(withheld())
	@property({ type: 'string' }) secret!: string

	@validation(z.string().trim().max(60).nullish())
	@property({ type: 'string', nullable: true }) name?: string

	/** The names of the events it hears of. */
	// Read as it is judged: the events are not all loaded yet as this class is.
	@validation(z.array(z.string().refine(name => DomainEvent.names.includes(name), 'Not an event a webhook hears of')).min(1, 'Pick at least one event'))
	@property({ type: 'json' }) events!: Array<string>

	/** The zone and locale (a BCP 47 tag) of the browser that added it, which a reminder's text is written for. */
	@converter(TimeZone.converter)
	@property({ type: TimeZone.Mapper, nullable: true }) timeZone?: TimeZone
	@validation(localeTag.nullish())
	@property({ type: 'string', nullable: true }) locale?: string

	@converter(instant)
	@property({ type: 'Date' }) createdAt!: Date

	/** When a request last arrived, and why the last attempt did not, if it did not. */
	@converter(instant)
	@property({ type: 'Date', nullable: true }) lastDeliveredAt?: Date
	@property({ type: 'string', nullable: true }) lastError?: string

	constructor(init?: Partial<Webhook>) {
		Object.assign(this, init)
	}

	/** A new one for `user`, taking of what was sent only what is the webhook's own, never an id, owner or delivery record. */
	static of(user: User, sent: Webhook) {
		return new Webhook({
			id: crypto.randomUUID(),
			userId: user.id,
			endpoint: sent.endpoint,
			secret: sent.secret,
			name: sent.name?.trim() || undefined,
			events: [...new Set(sent.events)],
			timeZone: sent.timeZone,
			locale: sent.locale,
			createdAt: new Date(),
		})
	}

	/** What it is called without a name of the user's own. */
	get label() {
		return this.endpoint.host
	}

	/** How it is doing, as its row says. */
	get status() {
		return String(!this.lastDeliveredAt ? t('nothing delivered yet') : t('last delivered ${when}', { when: new DateTime(this.lastDeliveredAt).since().format() }))
	}

	/** Whether it hears of events of `kind`. */
	hears(kind: DomainEventKind) {
		return kind.names.some(name => this.events.includes(name))
	}

	/** An empty name falls back to its label. */
	rename(name: string | undefined) {
		this.name = name?.trim() || undefined
	}

	/** Notes how the last delivery went, keeping the time of the last one that arrived. */
	delivered(error?: string, now = new Date()) {
		this.lastError = error?.slice(0, 240) || undefined
		if (!error) {
			this.lastDeliveredAt = now
		}
	}

	/** `notification` as `reminder.due`, written in its locale and zone, with the entry on the date it reminds of. */
	reminding(notification: ReminderNotification, now: number) {
		const shown = notification.for(this, now)
		const { facts, occurrence } = notification
		const url = notification.absolute(shown.url)
		return this.signed(ReminderDue.names[0]!, now, {
			title: shown.title,
			body: shown.body,
			...url ? { url } : {},
			...facts.kind ? { kind: facts.kind } : {},
			...facts.rehearsal ? { test: true } : {},
			...facts.timestamp !== undefined ? { minutesBefore: Math.max(0, Math.round((facts.timestamp - now) / 60_000)) } : {},
			// The entry on the date it reminds of, as the API writes an occurrence.
			entry: occurrence ?? null,
		})
	}

	/** What the user did to an entry, the entry as the API writes it, linked under `origin` unless it is gone. */
	announcing(event: EntryEvent, now: number, origin?: string) {
		const { entry } = event
		return this.signed(event.name, now, {
			title: entry.heading ?? '',
			...origin && !(event instanceof EntryDeleted) ? { url: `${origin}/?selected=${encodeURIComponent(entry.id!)}` } : {},
			kind: entry.type.isTask ? 'task' : 'event',
			entry,
		})
	}

	/** `data` as an event of `type`, under an id unique to it and kept across retries, so a receiver can drop a duplicate. */
	private async signed(type: string, now: number, data: Readonly<Record<string, unknown>>): Promise<NotificationRequest> {
		const id = `msg_${crypto.randomUUID()}`
		const timestamp = Math.floor(now / 1000)
		const body = JSON.stringify({ type, timestamp: new Date(now).toISOString(), data })
		return {
			url: this.endpoint,
			headers: {
				'content-type': 'application/json',
				'webhook-id': id,
				'webhook-timestamp': String(timestamp),
				'webhook-signature': `v1,${await Webhook.sign(this.secret, `${id}.${timestamp}.${body}`)}`,
			},
			body,
		}
	}
}
