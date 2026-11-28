import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { ListIntegrations } from '#integrations/server/ListIntegrations.js'
import { OperationServer } from '#infrastructure/operations/OperationServer.testing.js'
import { CreateSource } from './CreateSource.js'
import { SetSourcesVisibility } from './SetSourcesVisibility.js'

describe('SetSourcesVisibility', () => {
	let server: OperationServer
	before(async () => server = await OperationServer.start())
	after(() => server.close())

	const hidden = async () => (await ListIntegrations.call())[0]!.sources.map(source => source.hidden)

	it('hides several calendars together and shows them again', async () => {
		const work = await CreateSource.call({ id: server.integration.id, name: 'Work' })
		const ids = [server.source.id, work.id]
		await SetSourcesVisibility.call({ ids, hidden: true })
		assert.deepEqual(await hidden(), [true, true])
		await SetSourcesVisibility.call({ ids, hidden: false })
		assert.deepEqual(await hidden(), [false, false])
	})

	it('refuses a calendar it does not know, changing none', async () => {
		await assert.rejects(SetSourcesVisibility.call({ ids: [server.source.id, 'unknown'], hidden: true }))
		assert.deepEqual(await hidden(), [false, false])
	})
})
