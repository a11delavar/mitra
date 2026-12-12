import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { OperationServer } from '#infrastructure/operations/OperationServer.testing.js'
import { ServiceNotificationDestination } from '../ServiceNotificationDestination.js'
import { Notifier } from './Notifier.js'
import { Receiver } from './destinations.testing.js'

/** A service that is sent its title as it is, the way every kind's own shape would carry it. */
class EchoService extends ServiceNotificationDestination {
	get label() { return 'Echo' }
	get icon() { return 'bell' }

	request() {
		return Promise.resolve({ url: new URL(this.endpoint), headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: 'Dentist' }) })
	}
}

describe('Notifier', () => {
	let server: OperationServer
	before(async () => server = await OperationServer.start())
	after(() => server.close())

	const send = async (status: number, deadline = Date.now() + 60_000) => {
		const receiver = await Receiver.start(status)
		const service = new EchoService({ id: crypto.randomUUID(), endpoint: new URL(`${receiver.url}/hook`) })
		const error = await new Notifier().send(service, await service.request(), deadline)
		return { receiver, service, error }
	}

	it('delivers a request to a service and notes that it arrived', async () => {
		const { receiver, service, error } = await send(204)
		assert.equal(error, undefined)
		assert.equal(JSON.parse(receiver.received[0]!.body).title, 'Dentist')
		assert.ok(service.lastDeliveredAt)
		await receiver.close()
	})

	it('notes a refusal, which it does not retry', async () => {
		const { receiver, service, error } = await send(401)
		assert.match(error ?? '', /^HTTP 401/)
		await new Promise(resolve => setTimeout(resolve, 50))
		assert.equal(receiver.received.length, 1)
		assert.equal(service.lastError, error)
		await receiver.close()
	})

	it('retries a service that is down, the same request each time', async () => {
		const { receiver } = await send(503)
		assert.ok(await receiver.next(4))
		assert.deepEqual(new Set(receiver.received.map(each => each.body)).size, 1)
		await receiver.close()
	})

	it('gives up at the deadline', async () => {
		const { receiver } = await send(503, Date.now())
		await new Promise(resolve => setTimeout(resolve, 50))
		assert.equal(receiver.received.length, 1)
		await receiver.close()
	})
})
