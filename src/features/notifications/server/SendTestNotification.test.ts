import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { OperationServer } from '#infrastructure/operations/OperationServer.testing.js'
import { setObservedOrigin } from '#infrastructure/http/instanceUrl.js'
import { SendTestNotification } from './SendTestNotification.js'
import { Ntfy } from '../Ntfy.js'
import { addService, listDestinations, Receiver } from './destinations.testing.js'

describe('SendTestNotification', () => {
	let server: OperationServer
	let receiver: Receiver
	before(async () => {
		server = await OperationServer.start()
		receiver = await Receiver.start()
		setObservedOrigin('https://mitra.example.com')
	})
	after(async () => {
		await receiver.close()
		await server.close()
	})

	it('accepts a rehearsal, which reaches no one without a destination', async () => {
		await SendTestNotification.call({ kind: 'task' })
	})

	it('publishes a rehearsal to an ntfy topic in its reader\'s language, and notes it arrived', async () => {
		const destination = await addService(new Ntfy({ endpoint: new URL(`${receiver.url}/reminders`), locale: 'de' }))
		await SendTestNotification.call({ kind: 'event', id: destination.id })
		const request = await receiver.next()
		assert.equal(request?.path, '/')
		const body = JSON.parse(request!.body)
		assert.equal(body.topic, 'reminders')
		assert.equal(body.title, 'Testtermin')
		assert.equal(body.click, 'https://mitra.example.com/')
		const listed = (await listDestinations()).find(each => each.id === destination.id)
		assert.ok(listed?.lastDeliveredAt)
		assert.equal(listed?.lastError, undefined)
	})

	it('notes a refusal, which it does not retry, and keeps the destination', async () => {
		const refusing = await Receiver.start(401)
		try {
			const destination = await addService(new Ntfy({ endpoint: new URL(`${refusing.url}/reminders`) }))
			await SendTestNotification.call({ kind: 'task', id: destination.id })
			await refusing.next()
			await new Promise(resolve => setTimeout(resolve, 50))
			assert.equal(refusing.received.length, 1)
			const listed = (await listDestinations()).find(each => each.id === destination.id)
			assert.match(listed?.lastError ?? '', /^HTTP 401/)
		} finally {
			await refusing.close()
		}
	})
})
