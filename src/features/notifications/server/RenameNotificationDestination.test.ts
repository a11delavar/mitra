import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { OperationServer } from '#infrastructure/operations/OperationServer.testing.js'
import { addWebPush } from './destinations.testing.js'
import { RenameNotificationDestination } from './RenameNotificationDestination.js'

describe('RenameNotificationDestination', () => {
	let server: OperationServer
	before(async () => server = await OperationServer.start())
	after(() => server.close())

	it('names a destination, trimmed', async () => {
		const destination = await addWebPush('https://push.example/phone')
		assert.equal((await RenameNotificationDestination.call({ id: destination.id, name: ' Phone ' })).name, 'Phone')
	})

	it('refuses a destination that is not the user\'s', async () => {
		await assert.rejects(RenameNotificationDestination.call({ id: crypto.randomUUID(), name: 'Phone' }))
	})
})
