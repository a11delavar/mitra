import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { DateTime } from '@3mo/date-time'
import { Entry, EntryPatch, EntryType } from '#features/entries'
import { Recurrence } from '#features/recurrence'
import { CreateEntry } from '#features/entries/server/CreateEntry.js'
import { CompleteTask } from '#features/entries/server/CompleteTask.js'
import { DeleteEntry } from '#features/entries/server/DeleteEntry.js'
import { ReminderDue } from '#features/reminders/Reminders.js'
import { ReminderNotification } from '#features/reminders/ReminderNotification.js'
import { Ntfy } from '#features/notifications/Ntfy.js'
import { addService, Receiver } from '#features/notifications/server/destinations.testing.js'
import { OperationServer } from '#infrastructure/operations/OperationServer.testing.js'
import { asBrowser } from '#infrastructure/model/wire.testing.js'
import { setObservedOrigin } from '#infrastructure/http/instanceUrl.js'
import { domainEvents } from '#infrastructure/database/DomainEvents.js'
import { Webhook } from '../Webhook.js'
import { AddWebhook } from './AddWebhook.js'
import { ListWebhooks } from './ListWebhooks.js'
import { RenameWebhook } from './RenameWebhook.js'
import { RemoveWebhook } from './RemoveWebhook.js'
import { TestWebhook } from './TestWebhook.js'

describe('Webhooks', () => {
	let server: OperationServer
	before(async () => {
		server = await OperationServer.start()
		setObservedOrigin('https://mitra.example.com')
	})
	after(() => server.close())

	/** Added as a browser adds one, its secret and all. */
	const add = (address: string, init: Partial<Webhook> = {}) => asBrowser(() => AddWebhook.call({ webhook: new Webhook({ endpoint: new URL(address), secret: Webhook.secret(), events: ['reminder.due'], ...init }) }))
	const bodyOf = (receiver: Receiver, index: number) => JSON.parse(receiver.received[index]!.body) as { type: string, data: Record<string, unknown> & { entry: { id: string, heading: string } } }

	describe('adding', () => {
		it('keeps the signing secret the browser made, and never answers it', async () => {
			const secret = Webhook.secret()
			const webhook = await add('http://127.0.0.1:9/kept', { secret, events: ['entry.created', 'entry.created'] })
			assert.equal(webhook.secret, '')
			assert.deepEqual(webhook.events, ['entry.created'])
			assert.equal((await ListWebhooks.call()).find(listed => listed.id === webhook.id)?.secret, '')
			const [row] = await server.query<{ secret: string }>('select secret from webhook where id = ?', [webhook.id])
			assert.equal(row!.secret, secret)
		})

		it('refuses one without a signing secret, with one not written as Standard Webhooks writes it, or without an event it can hear of', async () => {
			await assert.rejects(add('http://127.0.0.1:9/refused', { secret: undefined }), /Missing the signing secret/)
			await assert.rejects(add('http://127.0.0.1:9/refused', { secret: 'hunter2' }), /whsec_/)
			await assert.rejects(add('http://127.0.0.1:9/refused', { events: [] }), /Pick at least one event/)
			await assert.rejects(add('http://127.0.0.1:9/refused', { events: ['entry.moved'] }))
		})
	})

	it('is renamed, and named by its host again without a name', async () => {
		const { id } = await add('http://127.0.0.1:9/named')
		assert.equal((await RenameWebhook.call({ id, name: 'Zapier' })).name, 'Zapier')
		assert.equal((await RenameWebhook.call({ id, name: '' })).name, undefined)
	})

	it('is removed, and removing it again is not refused', async () => {
		const { id } = await add('http://127.0.0.1:9/removed')
		await RemoveWebhook.call({ id })
		await RemoveWebhook.call({ id })
		assert.ok(!(await ListWebhooks.call()).some(webhook => webhook.id === id))
	})

	it('is sent a test reminder in its locale, with absolute links, signed under the secret its browser made', async () => {
		const receiver = await Receiver.start()
		try {
			const secret = Webhook.secret()
			const { id } = await add(`${receiver.url}/hook`, { secret, locale: 'de', events: ['entry.created'] })
			await TestWebhook.call({ id })
			const request = await receiver.next()
			assert.equal(request?.path, '/hook')
			const signed = `${String(request?.headers['webhook-id'])}.${String(request?.headers['webhook-timestamp'])}.${request!.body}`
			assert.equal(request?.headers['webhook-signature'], `v1,${await Webhook.sign(secret, signed)}`)
			const { type, data } = bodyOf(receiver, 0)
			assert.equal(type, 'reminder.due')
			assert.equal(data.title, 'Testtermin')
			assert.equal(data.test, true)
			assert.equal(data.url, 'https://mitra.example.com/')
		} finally {
			await receiver.close()
		}
	})

	describe('hearing', () => {
		let automation: Receiver
		let completions: Receiver
		let reminders: Receiver
		before(async () => {
			automation = await Receiver.start()
			completions = await Receiver.start()
			reminders = await Receiver.start()
			await add(automation.url, { events: ['entry.created', 'entry.deleted', 'task.completed'] })
			await add(completions.url, { events: ['task.completed'] })
			await add(reminders.url, { events: ['reminder.due'] })
			await addService(new Ntfy({ endpoint: new URL(`${reminders.url}/topic`) }))
		})
		after(async () => {
			await automation.close()
			await completions.close()
			await reminders.close()
		})

		const task = (heading: string, recurrence?: string) => CreateEntry.call(EntryPatch.creating(new Entry({
			sourceId: server.source.id,
			type: EntryType.Task,
			heading,
			start: new DateTime('2026-07-01T09:00:00Z'),
			end: new DateTime('2026-07-01T10:00:00Z'),
			recurrence: Recurrence.fromRRule(recurrence),
		})))

		it('tells a webhook of the entries the user creates, completes and deletes, where it picked them, and nothing else', async () => {
			const created = await task('Send the invoice')
			await automation.next(1)
			assert.equal(bodyOf(automation, 0).type, 'entry.created')
			assert.equal(bodyOf(automation, 0).data.entry.heading, 'Send the invoice')

			await CompleteTask.call({ id: created.id! })
			await automation.next(2)
			assert.equal(bodyOf(automation, 1).type, 'task.completed')

			await DeleteEntry.call({ id: created.id! })
			await automation.next(3)
			assert.equal(bodyOf(automation, 2).type, 'entry.deleted')

			assert.equal(reminders.received.length, 0)
		})

		it('tells of a repeating task done on one date as the entry that date became, once', async () => {
			const series = await task('Water the plants', 'FREQ=DAILY')
			const before = completions.received.length
			await CompleteTask.call({ id: series.id!, occurrence: new Date('2026-07-03T09:00:00Z') })
			await completions.next(before + 1)
			const { type, data } = bodyOf(completions, before)
			assert.equal(type, 'task.completed')
			assert.equal(data.entry.heading, 'Water the plants')
			assert.notEqual(data.entry.id, series.id)

			// A second tap finds it done, and tells nobody again.
			await CompleteTask.call({ id: data.entry.id })
			await new Promise(resolve => setTimeout(resolve, 200))
			assert.equal(completions.received.length, before + 1)
		})

		it('tells a webhook that picked them of reminders coming due, and none that did not', async () => {
			const before = { reminders: reminders.received.length, automation: automation.received.length }
			domainEvents.dispatch(new ReminderDue(server.user.id, ReminderNotification.rehearsal('task', Date.now())))
			await reminders.next(before.reminders + 1)
			assert.equal(bodyOf(reminders, before.reminders).type, 'reminder.due')
			await new Promise(resolve => setTimeout(resolve, 200))
			assert.equal(automation.received.length, before.automation)
		})
	})
})
