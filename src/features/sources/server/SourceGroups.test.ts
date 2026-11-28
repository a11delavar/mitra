import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { ListIntegrations } from '#integrations/server/ListIntegrations.js'
import { OperationServer } from '#infrastructure/operations/OperationServer.testing.js'
import { byOrder } from '#infrastructure/model'
import { CreateSource } from './CreateSource.js'
import { CreateSourceGroup } from './CreateSourceGroup.js'
import { DeleteSourceGroup } from './DeleteSourceGroup.js'
import { GroupSource } from './GroupSource.js'
import { ListSourceGroups } from './ListSourceGroups.js'
import { RenameSourceGroup } from './RenameSourceGroup.js'
import { ReorderSourceGroups } from './ReorderSourceGroups.js'
import { ReorderSources } from './ReorderSources.js'

describe('calendar groups', () => {
	let server: OperationServer
	before(async () => server = await OperationServer.start())
	after(() => server.close())

	const groupOf = async (id: string) => (await ListIntegrations.call()).flatMap(integration => integration.sources).find(source => source.id === id)?.groupId
	const names = async () => (await ListSourceGroups.call()).sort(byOrder).map(group => group.name)

	it('creates, renames and orders the user\'s groups', async () => {
		const family = await CreateSourceGroup.call({ name: ' Family ' })
		const work = await CreateSourceGroup.call({ name: 'Work' })
		assert.equal(family.name, 'Family')
		assert.deepEqual(await names(), ['Family', 'Work'])

		await ReorderSourceGroups.call({ ids: [work.id, family.id] })
		assert.deepEqual(await names(), ['Work', 'Family'])

		assert.equal((await RenameSourceGroup.call({ id: work.id, name: 'Office' })).name, 'Office')
		assert.deepEqual(await names(), ['Office', 'Family'])
	})

	it('refuses a group without a name, and one the user does not own', async () => {
		await assert.rejects(CreateSourceGroup.call({ name: ' ' }))
		await assert.rejects(RenameSourceGroup.call({ id: crypto.randomUUID(), name: 'Work' }))
		await assert.rejects(ReorderSourceGroups.call({ ids: [crypto.randomUUID()] }))
		await assert.rejects(DeleteSourceGroup.call({ id: crypto.randomUUID() }))
	})

	it('puts a calendar in a group, in another, and in none', async () => {
		const [first, second] = [await CreateSourceGroup.call({ name: 'First' }), await CreateSourceGroup.call({ name: 'Second' })]
		assert.equal((await GroupSource.call({ id: server.source.id, groupId: first.id })).groupId, first.id)
		await GroupSource.call({ id: server.source.id, groupId: second.id })
		assert.equal(await groupOf(server.source.id), second.id)
		await GroupSource.call({ id: server.source.id, groupId: null })
		assert.equal(await groupOf(server.source.id), undefined)

		await assert.rejects(GroupSource.call({ id: server.source.id, groupId: crypto.randomUUID() }))
		await assert.rejects(GroupSource.call({ id: crypto.randomUUID(), groupId: first.id }))
	})

	it('puts a calendar in a group at a place among the calendars there', async () => {
		const group = await CreateSourceGroup.call({ name: 'Placed' })
		const [a, b] = [await CreateSource.call({ id: server.integration.id, name: 'First' }), await CreateSource.call({ id: server.integration.id, name: 'Second' })]
		await GroupSource.call({ id: a.id, groupId: group.id })
		await GroupSource.call({ id: b.id, groupId: group.id })
		await GroupSource.call({ id: server.source.id, groupId: group.id, ids: [a.id, server.source.id, b.id] })
		const grouped = (await ListIntegrations.call()).flatMap(integration => integration.sources).filter(source => source.groupId === group.id).sort(byOrder)
		assert.deepEqual(grouped.map(source => source.name), ['First', 'Home', 'Second'])
		await DeleteSourceGroup.call({ id: group.id })
	})

	it('refuses an order naming a calendar outside the group it goes in', async () => {
		const group = await CreateSourceGroup.call({ name: 'Strict' })
		const outside = await CreateSource.call({ id: server.integration.id, name: 'Outside' })
		await assert.rejects(GroupSource.call({ id: server.source.id, groupId: group.id, ids: [server.source.id, outside.id] }))
		await DeleteSourceGroup.call({ id: group.id })
	})

	it('leaves a deleted group\'s calendars, in no group', async () => {
		const group = await CreateSourceGroup.call({ name: 'Passing' })
		await GroupSource.call({ id: server.source.id, groupId: group.id })
		await DeleteSourceGroup.call({ id: group.id })
		assert.ok(!(await names()).includes('Passing'))
		assert.equal(await groupOf(server.source.id), undefined)
	})

	it('orders some calendars among each other, the rest keeping their places', async () => {
		const [a, b, c] = [await CreateSource.call({ id: server.integration.id, name: 'A' }), await CreateSource.call({ id: server.integration.id, name: 'B' }), await CreateSource.call({ id: server.integration.id, name: 'C' })]
		const ordered = new Set([server.source.id, a.id, b.id, c.id])
		const shown = async () => (await ListIntegrations.call()).flatMap(integration => integration.sources).filter(source => ordered.has(source.id)).sort(byOrder).map(source => source.name)
		await ReorderSources.call({ ids: [server.source.id, a.id, b.id, c.id] })
		await ReorderSources.call({ ids: [c.id, a.id] })
		assert.deepEqual(await shown(), ['Home', 'C', 'B', 'A'])
	})
})
