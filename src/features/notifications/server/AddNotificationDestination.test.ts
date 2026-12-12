import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { Api } from '@a11d/api'
import { OperationServer } from '#infrastructure/operations/OperationServer.testing.js'
import { addWebPush } from './destinations.testing.js'
import { ListNotificationDestinations } from './ListNotificationDestinations.js'
import { RenameNotificationDestination } from './RenameNotificationDestination.js'

const keys = { p256dh: 'p256dh', auth: 'auth' }

describe('AddNotificationDestination', () => {
	let server: OperationServer
	before(async () => server = await OperationServer.start())
	after(() => server.close())

	it('adds a browser once however often it adds itself', async () => {
		await addWebPush('https://push.example/a')
		await addWebPush('https://push.example/a')
		assert.deepEqual((await ListNotificationDestinations.call()).map(destination => destination.endpoint), ['https://push.example/a'])
	})

	it('hands a rotated subscription its predecessor\'s name', async () => {
		const first = await addWebPush('https://push.example/b')
		await RenameNotificationDestination.call({ id: first.id, name: 'Laptop' })
		const rotated = await addWebPush('https://push.example/c', {}, 'https://push.example/b')
		assert.equal(rotated.name, 'Laptop')
		assert.ok(!(await ListNotificationDestinations.call()).some(destination => destination.endpoint === 'https://push.example/b'))
	})

	it('refuses a subscription without its keys', async () => {
		await assert.rejects(Api.post('/notifications/destinations', { '@type': 'WebPush', endpoint: 'https://push.example/d' }), /Missing subscription endpoint or keys/)
	})

	it('refuses a destination that names no kind', async () => {
		await assert.rejects(Api.post('/notifications/destinations', { endpoint: 'https://push.example/e', keys }), /a kind Mitra knows/)
	})

	it('refuses what a destination cannot hold, and a zone Mitra knows none by', async () => {
		await assert.rejects(Api.post('/notifications/destinations', { '@type': 'WebPush', endpoint: 'https://push.example/f', keys, mobile: 'yes' }))
		await assert.rejects(Api.post('/notifications/destinations', { '@type': 'WebPush', endpoint: 'https://push.example/f', keys: { p256dh: 1, auth: 'a' } }))
		await assert.rejects(Api.post('/notifications/destinations', { '@type': 'WebPush', endpoint: 'https://push.example/f', keys, timeZone: 'Mars/Olympus' }), /is not a time zone/)
		assert.ok(!(await ListNotificationDestinations.call()).some(destination => destination.endpoint === 'https://push.example/f'))
	})

	it('takes nothing a request says of its id, its owner or its deliveries', async () => {
		const added = await Api.post<{ id: string, userId: string, lastDeliveredAt?: string, lastError?: string }>('/notifications/destinations', {
			'@type': 'WebPush', endpoint: 'https://push.example/g', keys,
			id: 'chosen', userId: 'someone-else', lastDeliveredAt: '2026-01-01T00:00:00.000Z', lastError: 'made up',
		})
		assert.notEqual(added.id, 'chosen')
		assert.equal(added.userId, server.user.id)
		assert.equal(added.lastDeliveredAt, undefined)
		assert.equal(added.lastError, undefined)
	})

	it('adds a browser as its service worker writes it, the endpoint it replaces in the query', async () => {
		const first = await addWebPush('https://push.example/h', { locale: 'de' })
		await RenameNotificationDestination.call({ id: first.id, name: 'Tablet' })
		const renewed = await Api.post<{ name?: string, locale?: string, timeZone?: { id: string }, platform?: string }>(`/notifications/destinations?previousEndpoint=${encodeURIComponent('https://push.example/h')}`, {
			'@type': 'WebPush', endpoint: 'https://push.example/i', keys, timeZone: 'Europe/Berlin', platform: 'Android', browser: 'Google Chrome', mobile: true,
		})
		assert.equal(renewed.name, 'Tablet')
		assert.equal(renewed.locale, 'de')
		assert.equal(renewed.timeZone?.id, 'Europe/Berlin')
		assert.equal(renewed.platform, 'Android')
		assert.deepEqual((await ListNotificationDestinations.call()).filter(destination => destination.endpoint.startsWith('https://push.example/h')), [])
	})

	it('keeps the keys a browser sends, which it never answers', async () => {
		const added = await addWebPush('https://push.example/j')
		assert.equal((added as unknown as { keys: unknown }).keys, '')
		const [row] = await server.query<{ keys: string }>('select keys from notification_destination where id = ?', [added.id])
		assert.deepEqual(JSON.parse(row!.keys), { p256dh: 'p256dh', auth: 'auth' })
	})
})
