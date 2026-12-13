/**
 * Written on the server per notification destination, in its locale and zone; the service worker only shows the result. The body states
 * the entry's time, never a countdown: a shown notification is never re-rendered, and Android counts down from `timestamp`.
 */

import { TimeZone } from '#features/time/TimeZone.js'
import { localizeIn } from '#infrastructure/i18n/dictionaries.js'
import type { EntryOccurrence } from '#features/recurrence/EntryOccurrence.js'

const MINUTE = 60_000

/** When the entry happens, in epoch ms. */
export interface ReminderWhen {
	start?: number
	end?: number
	/** Instants are UTC-midnight encodings, read back in UTC. */
	allDay?: boolean
	/** Instants encode wall-clock time, read back in UTC. */
	floating?: boolean
	/** A task with no start: the reminder counts back from `end`. */
	due?: boolean
}

export interface ReminderEntry {
	/** As the calendar renders it: the composite `<master>__<ms>` id for an occurrence. */
	id: string
	master?: string
	recurrenceId?: number
}

/** What a reminder is about; sent along so a device can snooze or complete it. */
export interface ReminderFacts {
	heading: string
	/** Browser notification replacement tag. */
	tag: string
	kind?: 'event' | 'task'
	/** A test notification, headed by its localized name instead of an entry's. */
	rehearsal?: boolean
	/** Anchor event timestamp in epoch ms. */
	timestamp?: number
	when?: ReminderWhen
	location?: string
	entry?: ReminderEntry
}

/** The notification as one reader shows it: what a browser's service worker is sent, and what a service is written from. */
export interface PushPayload {
	title: string
	body: string
	tag: string
	timestamp?: number
	actions: Array<{ action: 'done' | 'snooze', title: string }>
	/** Where pressing it leads: the entry in Mitra, relative, as a browser reads it on its own origin (see `absolute`). */
	url: string
	facts: ReminderFacts
}

/** What only the server knows, for a reader outside the browser: the instance's own address, which links are written under. */
export interface ReminderLinks {
	readonly origin: string
}

/** The destination a notification is written for: its reader. */
export interface Reader {
	/** A BCP 47 tag: its language picks the words, the whole tag the clock and the date order. */
	locale?: string
	timeZone?: TimeZone
}

type Localize = ReturnType<typeof localizeIn>

export class ReminderNotification {
	/** How long after the start a reminder is still worth delivering. */
	private static readonly grace = 5 * MINUTE

	static readonly snoozeMinutes = 10

	constructor(
		readonly facts: ReminderFacts,
		readonly links?: ReminderLinks,
		/** The occurrence it reminds of, for a reader that takes the whole entry (a webhook); never sent to a browser, as Web Push caps a message near 4 KB. */
		readonly occurrence?: EntryOccurrence,
	) { }

	/** The same notification, with the links the server makes for readers outside the browser. */
	linked(links: ReminderLinks | undefined) {
		return new ReminderNotification(this.facts, links, this.occurrence)
	}

	/**
	 * A link of the notification as a reader outside the browser follows it: under the instance's address, or none
	 * without the server's links, rather than a broken one. A browser keeps it relative, on the origin it runs on.
	 */
	absolute(url: string) {
		return this.links ? new URL(url, this.links.origin).href : undefined
	}

	/** A real reminder for a made-up entry half an hour out. With no entry behind it, Done only dismisses it. */
	static rehearsal(kind: 'event' | 'task', now: number) {
		const anchor = now + 30 * MINUTE
		return new ReminderNotification({
			heading: '',
			rehearsal: true,
			kind,
			tag: `mitra-test-${kind}`,
			timestamp: anchor,
			when: kind === 'task' ? { end: anchor, due: true } : { start: anchor, end: anchor + 60 * MINUTE },
		})
	}

	/** Facts a device sent back to snooze them, keeping only known fields within bounds. */
	static parse(input: unknown): ReminderNotification | undefined {
		const value = (input ?? {}) as Record<string, unknown>
		const text = (field: unknown, max: number) => typeof field === 'string' && field.trim() ? field.trim().slice(0, max) : undefined
		const number = (field: unknown) => typeof field === 'number' && Number.isFinite(field) ? field : undefined
		const flag = (field: unknown) => field === true || undefined
		const tag = text(value.tag, 120)
		if (!tag) {
			return undefined
		}
		const when = value.when as Record<string, unknown> | undefined
		const entry = value.entry as Record<string, unknown> | undefined
		return new ReminderNotification({
			heading: text(value.heading, 120) ?? '',
			tag,
			kind: value.kind === 'task' || value.kind === 'event' ? value.kind : undefined,
			rehearsal: flag(value.rehearsal),
			timestamp: number(value.timestamp),
			when: !when ? undefined : { start: number(when.start), end: number(when.end), allDay: flag(when.allDay), floating: flag(when.floating), due: flag(when.due) },
			location: text(value.location, 240),
			entry: !text(entry?.id, 200) ? undefined : { id: text(entry!.id, 200)!, master: text(entry!.master, 200), recurrenceId: number(entry!.recurrenceId) },
		})
	}

	/** RFC 8030 TTL: until the grace after the anchor runs out. */
	ttlSeconds(now: number): number {
		const start = this.facts.timestamp ?? now
		return Math.ceil((Math.max(0, start - now) + ReminderNotification.grace) / 1000)
	}

	/** The notification as `reader` shows it. */
	for(reader: Reader, now: number): PushPayload {
		const t = localizeIn(reader.locale)
		const { facts } = this
		const title = facts.rehearsal
			? facts.kind === 'task' ? t('Test task') : t('Test event')
			: facts.heading || t('Untitled')
		const snooze = { action: 'snooze' as const, title: t('Snooze ${count} min', { count: ReminderNotification.snoozeMinutes }) }
		// Chrome shows at most two buttons, so there is no "Open": tapping the notification already opens the entry.
		const actions = !facts.kind ? [] : facts.kind === 'task' ? [{ action: 'done' as const, title: t('Done') }, snooze] : [snooze]
		return {
			title,
			body: this.body(reader, now, t),
			tag: facts.tag,
			timestamp: facts.timestamp,
			actions,
			url: this.link(reader.timeZone),
			facts,
		}
	}

	private body(reader: Reader, now: number, t: Localize): string {
		const { when, location } = this.facts
		const at = ReminderNotification.anchorOf(when)
		if (!when || at === undefined) {
			return ''
		}
		const locale = reader.locale ?? undefined
		const readerZone = reader.timeZone
		// All-day and floating values encode wall-clock time as UTC; only the reader's "today" is read in their zone.
		const zone = when.allDay || when.floating ? TimeZone.UTC : readerZone
		const day = this.dayPhrase(at, now, zone, readerZone, locale, t)
		const clock = when.allDay ? t('All day') : this.clockPhrase(when, zone, locale)
		// An all-day task due today reads "Due Today"; a timed one just "Due 10:00".
		const timing = when.due
			? t('Due ${when}', { when: (when.allDay ? [day || t('Today')] : [day, clock]).filter(Boolean).join(' ') })
			: [day, clock].filter(Boolean).join(' · ')
		return [timing, location].filter(Boolean).join(' · ')
	}

	/** The calendar URL with the entry's day and the entry selected, as the page writes it itself. */
	private link(timeZone: TimeZone | undefined): string {
		const { entry, when } = this.facts
		const at = ReminderNotification.anchorOf(when)
		if (!entry) {
			return '/'
		}
		const parameters = new URLSearchParams()
		if (at !== undefined) {
			parameters.set('date', (when!.allDay || when!.floating ? TimeZone.UTC : timeZone ?? TimeZone.device).dayOf(new Date(at)).toString())
		}
		parameters.set('selected', entry.id)
		return `/?${parameters}`
	}

	/** The due date for a due-only task, else the start. */
	private static anchorOf(when: ReminderWhen | undefined): number | undefined {
		return when === undefined ? undefined : when.due ? when.end : when.start ?? when.end
	}

	/** Empty for today, else "Tomorrow", "Yesterday" or the date. */
	private dayPhrase(at: number, now: number, zone: TimeZone | undefined, readerZone: TimeZone | undefined, locale: string | undefined, t: Localize): string {
		const target = (zone ?? TimeZone.device).dayOf(new Date(at))
		const today = (readerZone ?? TimeZone.device).dayOf(new Date(now))
		if (target.equals(today)) {
			return ''
		}
		if (target.equals(today.add({ days: 1 }))) {
			return t('Tomorrow')
		}
		if (target.equals(today.subtract({ days: 1 }))) {
			return t('Yesterday')
		}
		return new Intl.DateTimeFormat(locale, { timeZone: zone?.id, weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(at))
	}

	private clockPhrase(when: ReminderWhen, zone: TimeZone | undefined, locale: string | undefined): string {
		const format = new Intl.DateTimeFormat(locale, { timeZone: zone?.id, timeStyle: 'short' })
		return when.start !== undefined && when.end !== undefined && when.end > when.start
			? format.formatRange(new Date(when.start), new Date(when.end))
			: format.format(new Date(ReminderNotification.anchorOf(when)!))
	}
}
