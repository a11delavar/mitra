import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { OperationServer } from '#infrastructure/operations/OperationServer.testing.js'
import { addWebPush } from './destinations.testing.js'
import { ListNotificationDestinations } from './ListNotificationDestinations.js'

describe('ListNotificationDestinations', () => {
	let server: OperationServer
	before(async () => server = await OperationServer.start())
	after(() => server.close())

	it('lists the user\'s destinations', async () => {
		assert.deepEqual(await ListNotificationDestinations.call(), [])
		await addWebPush('https://push.example/phone')
		await addWebPush('https://push.example/laptop')
		assert.deepEqual((await ListNotificationDestinations.call()).map(destination => destination.endpoint.href).sort(), ['https://push.example/laptop', 'https://push.example/phone'])
	})
})
