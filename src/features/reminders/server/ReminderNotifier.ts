import { type MikroORM } from '@mikro-orm/sqlite'
import { User } from '#features/identity'
import '#features/time/TimeSpan.time.js'
import { createLogger } from '#infrastructure/logging/Logger.js'
import { localizeIn } from '#infrastructure/i18n/dictionaries.js'
import { State } from '#infrastructure/database/State.js'
import { BackgroundJob } from '#infrastructure/server/BackgroundJob.js'
import { DueReminder, ReminderDue } from '../Reminders.js'
import { domainEvents } from '#infrastructure/database/DomainEvents.js'
import { NotificationDestination } from '#features/notifications/NotificationDestination.js'
import { Notifier } from '#features/notifications/server/Notifier.js'
import { Webhook } from '#features/webhooks/Webhook.js'

const MINUTE = 60_000

/** Missed-while-down grace: reminders older than this on boot are dropped, not replayed. */
const CLAMP = 15 * MINUTE

/**
 * Notifies users of their reminders as they come due. Every minute it claims the reminders due in
 * `(watermark, now + interval]`, sets an exact timer for each, and keeps the watermark so a restart neither repeats nor
 * loses one.
 */
export class ReminderNotifier extends Notifier {
	protected override readonly logger = createLogger('Reminders')

	private static readonly interval = 60_000
	private static readonly watermarkStateKey = 'reminder.watermark'

	/** In-flight timers keyed by `entryId|minutes|fireAt`. */
	private readonly dispatched = new Map<string, number>()

	private readonly job = new BackgroundJob(this.logger, { every: ReminderNotifier.interval }, () => this.tick())

	constructor(private readonly orm: MikroORM) {
		super()
	}

	start() {
		this.logger.info(`Started the reminder notifier. Will check every ${ReminderNotifier.interval / 1000}s.`)
		this.job.start()
	}

	private async readWatermark(): Promise<Date | undefined> {
		const iso = await State.read<string>(this.orm.em.fork(), ReminderNotifier.watermarkStateKey)
		return iso ? new Date(iso) : undefined
	}

	private writeWatermark(value: Date) {
		return State.write(this.orm.em.fork(), ReminderNotifier.watermarkStateKey, value.toISOString())
	}

	private async tick() {
		const now = new Date()
		const persisted = (await this.readWatermark())?.getTime() ?? now.getTime()
		const watermark = new Date(Math.max(persisted, now.getTime() - CLAMP))
		if (persisted < watermark.getTime()) {
			this.logger.warn(`Skipped reminders due between ${new Date(persisted).toISOString()} and ${watermark.toISOString()}: too far behind to still be useful.`)
		}
		const until = new Date(now.getTime() + ReminderNotifier.interval)

		const em = this.orm.em.fork()
		// Only those a reminder reaches are reminded, a device or service of theirs or a webhook hearing of it, each where theirs was seen last.
		const destinations = Map.groupBy(await em.find(NotificationDestination, {}, { orderBy: { lastSeenAt: 'desc' } }), destination => destination.userId)
		const webhooks = Map.groupBy((await em.find(Webhook, {})).filter(webhook => webhook.hears(ReminderDue)), webhook => webhook.userId)
		let scheduled = 0
		for (const user of await em.find(User, { id: { $in: [...new Set([...destinations.keys(), ...webhooks.keys()])] } })) {
			const zone = [...destinations.get(user.id) ?? [], ...webhooks.get(user.id) ?? []].find(reader => reader.timeZone)?.timeZone
			for (const reminder of await DueReminder.of(em, user, watermark, until, zone)) {
				const key = `${reminder.occurrence.key}|${reminder.minutes}|${reminder.fireAt}`
				if (this.dispatched.has(key)) {
					continue
				}
				this.dispatched.set(key, reminder.fireAt)
				this.schedule(user, reminder, now.getTime(), destinations.has(user.id))
				scheduled++
			}
		}
		this.logger.debug(`Tick: window (${watermark.toISOString()}, ${until.toISOString()}]: ${scheduled} reminder(s) scheduled`)

		// Advance watermark only to `now` so unexecuted timers in `(now, until]` remain recoverable on crash.
		await this.writeWatermark(now)
		for (const [key, fireAt] of this.dispatched) {
			if (fireAt <= now.getTime()) {
				this.dispatched.delete(key)
			}
		}
	}

	/** Notifies at the reminder's exact time, the user's devices and services where they have some, and tells whoever else listens. */
	private schedule(user: User, reminder: DueReminder, now: number, notifies: boolean) {
		const { occurrence: { entry }, minutes, fireAt } = reminder
		const notification = reminder.notification()
		const send = () => {
			this.logger.info(`Reminder: "${entry.heading}" ${minutes ? `in ${TimeSpan.fromMinutes(minutes).formatAsWholeUnit(localizeIn('en'))}` : 'now'}`)
			if (notifies) {
				this.notify(user, notification).catch(error => this.logger.warn('Reminder delivery failed:', error instanceof Error ? error.message : error))
			}
			domainEvents.dispatch(new ReminderDue(user.id, notification))
		}
		const delay = fireAt - now
		if (delay <= 0) {
			send()
		} else {
			setTimeout(send, delay)
		}
	}
}
