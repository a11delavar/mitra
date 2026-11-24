import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { DateTime } from '@3mo/date-time'
import { Entry, EntryPatch, EntryType } from '#features/entries'
import { Recurrence } from '#features/recurrence'
import { TimeZone } from '#features/time/TimeZone.js'
import { CreateEntry } from '#features/entries/server/CreateEntry.js'
import { OperationServer } from '#infrastructure/operations/OperationServer.testing.js'
import { EntryReminders } from '../EntryReminders.js'
import { DueReminder } from '../Reminders.js'

describe('DueReminder.of', () => {
	let server: OperationServer
	before(async () => server = await OperationServer.start())
	after(() => server.close())

	const em = async () => (await import('#infrastructure/database/orm.js')).orm.em.fork()
	const create = (heading: string, start: DateTime, minutes: number) =>
		CreateEntry.call(EntryPatch.creating(new Entry({ sourceId: server.source.id, type: EntryType.Event, heading, start, end: start.add({ minutes: 30 }), reminders: EntryReminders.normalize([minutes]) })))

	it('reads the user\'s reminders due in the window', async () => {
		const now = new Date()
		const soon = new DateTime(now.getTime() + 20 * 60_000)
		await create('Standup', soon, 15)
		await create('Review', soon.add({ hours: 3 }), 15)

		const due = await DueReminder.of(await em(), server.user, new Date(now.getTime() - 60_000), new Date(now.getTime() + 10 * 60_000))
		assert.deepEqual(due.map(reminder => [reminder.occurrence.entry.heading, reminder.minutes]), [['Standup', 15]])
	})

	it('reads a yearly all-day entry\'s reminder where its day begins a day before UTC\'s', async () => {
		const day = new DateTime('2025-08-14T00:00:00Z')
		await CreateEntry.call(EntryPatch.creating(new Entry({ sourceId: server.source.id, type: EntryType.Event, heading: 'Anniversary', start: day, end: day.add({ days: 1 }), allDay: true, recurrence: Recurrence.fromRRule('FREQ=YEARLY'), reminders: EntryReminders.normalize([0]) })))

		// August 14 begins at 10:00 UTC on August 13 in Kiritimati (UTC+14), a day before the occurrence's stored midnight.
		const midnight = Date.parse('2026-08-13T10:00:00Z')
		const due = await DueReminder.of(await em(), server.user, new Date(midnight - 60_000), new Date(midnight + 60_000), TimeZone.of('Pacific/Kiritimati'))
		assert.deepEqual(due.map(reminder => [reminder.occurrence.entry.heading, reminder.fireAt]), [['Anniversary', midnight]])
	})
})
