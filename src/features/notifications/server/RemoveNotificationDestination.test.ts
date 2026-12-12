import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { OperationServer } from '#infrastructure/operations/OperationServer.testing.js'
import { addWebPush } from './destinations.testing.js'
import { ListNotificationDestinations } from './ListNotificationDestinations.js'
import { RemoveNotificationDestination } from './RemoveNotificationDestination.js'

describe('RemoveNotificationDestination', () => {
	let server: OperationServer
	before(async () => server = await OperationServer.start())
	after(() => server.close())

	it('removes a destination, and a second time finds nothing to refuse', async () => {
		const destination = await addWebPush('https://push.example/phone')
		await RemoveNotificationDestination.call({ id: destination.id })
		assert.deepEqual(await ListNotificationDestinations.call(), [])
		await RemoveNotificationDestination.call({ id: destination.id })
	})
})
