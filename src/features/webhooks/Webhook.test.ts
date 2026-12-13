import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { wireOf } from '#infrastructure/model/wire.testing.js'
import { ReminderNotification } from '#features/reminders/ReminderNotification.js'
import { Entry, EntryCreated, EntryDeleted, EntryType, TaskCompleted } from '#features/entries'
import { ReminderDue } from '#features/reminders/Reminders.js'
import { EntryOccurrence } from '#features/recurrence/EntryOccurrence.js'
import { Webhook } from './Webhook.js'

const now = Date.parse('2026-10-12T15:00:00Z')

const start = new DateTime(now + 30 * 60_000)
const end = new DateTime(now + 60 * 60_000)
const entry = new Entry({ id: '1', heading: 'Dentist', start, end, location: 'Main St 4', description: 'Bring the X-rays' })

const notification = new ReminderNotification({
	heading: 'Dentist',
	tag: 't',
	kind: 'event',
	timestamp: start.getTime(),
	when: { start: start.getTime(), end: end.getTime() },
	entry: { id: '1' },
}, { origin: 'https://mitra.example.com' }, new EntryOccurrence(entry, start, end, undefined))

const webhook = (init: Partial<Webhook> = {}) => new Webhook({ endpoint: new URL('https://hooks.example.com/mitra'), secret: Webhook.secret(), events: ['reminder.due'], ...init })

describe('Webhook', () => {
	describe('reminding', () => {
		it('signs as Standard Webhooks do, over the id, the timestamp and the body', async () => {
			const secret = Webhook.secret()
			assert.match(secret, /^whsec_/)
			const request = await webhook({ secret }).reminding(notification, now)
			const id = request.headers['webhook-id']!
			const timestamp = request.headers['webhook-timestamp']!
			assert.match(id, /^msg_/)
			assert.equal(timestamp, String(now / 1000))
			const expected = createHmac('sha256', Buffer.from(secret.slice('whsec_'.length), 'base64')).update(`${id}.${timestamp}.${request.body}`).digest('base64')
			assert.equal(request.headers['webhook-signature'], `v1,${expected}`)
		})

		it('sends the reminder with the entry on the date it reminds of, as the API writes an occurrence', async () => {
			const body = JSON.parse((await webhook().reminding(notification, now)).body)
			assert.equal(body.type, 'reminder.due')
			assert.equal(body.data.title, 'Dentist')
			assert.deepEqual(body.data.entry, JSON.parse(JSON.stringify(notification.occurrence)))
			assert.equal(body.data.entry.description, 'Bring the X-rays')
			assert.equal(body.data.entry.start, '2026-10-12T15:30:00.000Z')
			assert.equal(body.data.url, 'https://mitra.example.com/?date=2026-10-12&selected=1')
			assert.equal(body.data.minutesBefore, 30)
		})

		it('sends a test with no entry behind it as none', async () => {
			const { data } = JSON.parse((await webhook().reminding(ReminderNotification.rehearsal('event', now), now)).body)
			assert.equal(data.test, true)
			assert.equal(data.entry, null)
		})
	})

	describe('announcing', () => {
		const task = new Entry({ id: '7', heading: 'Send the invoice', type: EntryType.Task })

		it('sends what was done to an entry under its name, the entry as the API writes it, linked in Mitra', async () => {
			const body = JSON.parse((await webhook().announcing(new TaskCompleted(task), now, 'https://mitra.example.com')).body)
			assert.equal(body.type, 'task.completed')
			assert.equal(body.data.kind, 'task')
			assert.equal(body.data.url, 'https://mitra.example.com/?selected=7')
			assert.deepEqual(body.data.entry, JSON.parse(JSON.stringify(task)))
		})

		it('links no entry that is gone', async () => {
			const body = JSON.parse((await webhook().announcing(new EntryDeleted(task), now, 'https://mitra.example.com')).body)
			assert.equal(body.data.url, undefined)
		})
	})

	it('hears only of the events it picked', () => {
		const hook = webhook({ events: ['entry.created', 'task.completed'] })
		assert.deepEqual([ReminderDue, EntryCreated, EntryDeleted, TaskCompleted].map(kind => hook.hears(kind)), [false, true, false, true])
	})

	it('answers without its secret, which only the browser that made it shows', () => {
		assert.equal(wireOf(webhook()).secret, '')
	})
})
