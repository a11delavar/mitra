import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { Api } from '@a11d/api'
import { TimeZone } from '#features/time/TimeZone.js'
import { OperationServer } from '#infrastructure/operations/OperationServer.testing.js'
import { Ntfy } from '../Ntfy.js'
import { Apprise } from '../Apprise.js'
import { addService, addWebPush, listDestinations } from './destinations.testing.js'
import { ListNotificationDestinations } from './ListNotificationDestinations.js'
import { RenameNotificationDestination } from './RenameNotificationDestination.js'

const keys = { p256dh: 'p256dh', auth: 'auth' }

describe('AddNotificationDestination', () => {
	let server: OperationServer
	before(async () => server = await OperationServer.start())
	after(() => server.close())

	it('refuses a destination that names no kind', async () => {
		await assert.rejects(Api.post('/notifications/destinations', { endpoint: 'https://push.example/e', keys }), /a kind Mitra knows/)
	})

	describe('WebPush', () => {
		it('adds a browser once however often it adds itself', async () => {
			await addWebPush('https://push.example/a')
			await addWebPush('https://push.example/a')
			assert.deepEqual((await ListNotificationDestinations.call()).map(destination => destination.endpoint.href), ['https://push.example/a'])
		})

		it('hands a rotated subscription its predecessor\'s name', async () => {
			const first = await addWebPush('https://push.example/b')
			await RenameNotificationDestination.call({ id: first.id, name: 'Laptop' })
			const rotated = await addWebPush('https://push.example/c', {}, 'https://push.example/b')
			assert.equal(rotated.name, 'Laptop')
			assert.ok(!(await ListNotificationDestinations.call()).some(destination => destination.endpoint.href === 'https://push.example/b'))
		})

		it('refuses a subscription without its keys', async () => {
			await assert.rejects(Api.post('/notifications/destinations', { '@type': 'WebPush', endpoint: 'https://push.example/d' }), /Missing subscription endpoint or keys/)
		})

		it('refuses what a destination cannot hold, and a zone Mitra knows none by', async () => {
			await assert.rejects(Api.post('/notifications/destinations', { '@type': 'WebPush', endpoint: 'https://push.example/f', keys, mobile: 'yes' }))
			await assert.rejects(Api.post('/notifications/destinations', { '@type': 'WebPush', endpoint: 'https://push.example/f', keys: { p256dh: 1, auth: 'a' } }))
			await assert.rejects(Api.post('/notifications/destinations', { '@type': 'WebPush', endpoint: 'https://push.example/f', keys, timeZone: 'Mars/Olympus' }), /is not a time zone/)
			assert.ok(!(await ListNotificationDestinations.call()).some(destination => destination.endpoint.href === 'https://push.example/f'))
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
			assert.deepEqual((await ListNotificationDestinations.call()).filter(destination => destination.endpoint.href.startsWith('https://push.example/h')), [])
		})

		it('keeps the keys a browser sends, which it never answers', async () => {
			const added = await addWebPush('https://push.example/j')
			assert.equal((added as unknown as { keys: unknown }).keys, '')
			const [row] = await server.query<{ keys: string }>('select keys from notification_destination where id = ?', [added.id])
			assert.deepEqual(JSON.parse(row!.keys), { p256dh: 'p256dh', auth: 'auth' })
		})

		it('keeps a push endpoint exactly as the browser sent it, and finds it again by it', async () => {
			const endpoint = 'https://fcm.googleapis.com/fcm/send/fXy-1:APA91bH_k%3Dz~9'
			const added = await addWebPush(endpoint)
			const [row] = await server.query<{ endpoint: string }>('select endpoint from notification_destination where id = ?', [added.id])
			assert.equal(row!.endpoint, endpoint)
			assert.equal((await addWebPush(endpoint)).id, added.id)
		})

		it('refuses an endpoint that is no address at all', async () => {
			await assert.rejects(Api.post('/notifications/destinations', { '@type': 'WebPush', endpoint: 'not an address', keys }), /is not an address/)
		})
	})

	describe('a service', () => {
		it('keeps only what it is, never a sent id, owner or delivery record', async () => {
			const sent = new Ntfy({ id: 'chosen', userId: 'someone-else', endpoint: new URL('https://ntfy.sh/merged'), name: '  Phone  ', lastDeliveredAt: new Date(0), lastError: 'HTTP 500' })
			const destination = await addService(sent)
			assert.notEqual(destination.id, 'chosen')
			assert.equal(destination.name, 'Phone')
			assert.equal(destination.lastDeliveredAt, undefined)
			assert.equal(destination.lastError, undefined)
			const [row] = await server.query<{ user_id: string }>('select user_id from notification_destination where id = ?', [destination.id])
			assert.equal(row!.user_id, server.user.id)
		})

		it('lets two services share an address, which only browsers may not', async () => {
			await addService(new Ntfy({ endpoint: new URL('https://ntfy.sh/shared') }))
			await addService(new Ntfy({ endpoint: new URL('https://ntfy.sh/shared') }))
		})

		it('refuses an address it could not send to', async () => {
			await assert.rejects(addService(new Ntfy({ endpoint: new URL('ftp://example.com/topic') })), /http or https/)
			await assert.rejects(addService(new Ntfy({ endpoint: new URL('https://user:pass@example.com/topic') })), /without a user name/)
		})

		it('refuses a locale Intl does not take, and a name longer than a row shows', async () => {
			await assert.rejects(addService(new Ntfy({ endpoint: new URL('https://ntfy.sh/topic'), locale: 'de-u-ca-' })), /Not a locale/)
			await assert.rejects(addService(new Ntfy({ endpoint: new URL('https://ntfy.sh/topic'), name: 'x'.repeat(61) })))
		})
	})

	describe('Ntfy', () => {
		it('adds a topic read in the browser\'s zone and locale, its token kept back', async () => {
			const destination = await addService(new Ntfy({ endpoint: new URL('https://ntfy.sh/my-reminders/'), keys: { token: 'tk_secret' }, timeZone: TimeZone.of('Europe/Berlin'), locale: 'de-DE' }))
			assert.equal(destination.type, 'ntfy')
			assert.equal(destination.endpoint.href, 'https://ntfy.sh/my-reminders')
			assert.equal(destination.keys, '')
			const [row] = await server.query<{ keys: string, time_zone: string, locale: string }>('select keys, time_zone, locale from notification_destination where id = ?', [destination.id])
			assert.deepEqual(JSON.parse(row!.keys), { token: 'tk_secret' })
			assert.equal(row!.time_zone, 'Europe/Berlin')
			assert.equal(row!.locale, 'de-DE')
			assert.ok((await listDestinations()).some(listed => listed.id === destination.id))
		})

		it('refuses a server without a topic', async () => {
			await assert.rejects(addService(new Ntfy({ endpoint: new URL('https://ntfy.sh/') })), /Name the topic/)
		})
	})

	describe('Apprise', () => {
		it('adds one by a saved configuration\'s key, narrowed by a tag', async () => {
			const keyed = await addService(new Apprise({ endpoint: Apprise.endpointOf(new URL('http://apprise:8000'), 'family'), tag: 'phones' }))
			assert.equal(keyed.endpoint.href, 'http://apprise:8000/notify/family')
			assert.equal((keyed as Apprise).tag, 'phones')
		})

		it('adds one by its Apprise URLs, kept back as secrets', async () => {
			const stateless = await addService(new Apprise({ endpoint: new URL('http://apprise:8000'), keys: { urls: 'tgram://bot/chat' } }))
			assert.equal(stateless.endpoint.href, 'http://apprise:8000/notify/')
			const [row] = await server.query<{ keys: string }>('select keys from notification_destination where id = ?', [stateless.id])
			assert.deepEqual(JSON.parse(row!.keys), { urls: 'tgram://bot/chat' })
		})

		it('refuses one with nothing to notify', async () => {
			await assert.rejects(addService(new Apprise({ endpoint: new URL('http://apprise:8000') })), /key of a configuration/)
		})
	})
})
