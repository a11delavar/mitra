import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { asBrowser, wireOf } from '#infrastructure/model/wire.testing.js'
import { validation } from '#infrastructure/validation'
import { WebPush } from './WebPush.js'

describe('WebPush', () => {
	const keys = { p256dh: 'public-key', auth: 'auth-secret' }
	const subscription = () => new WebPush({ id: 's', userId: 'u', endpoint: new URL('https://push.example.com/abc'), keys, name: 'Phone' })

	describe('register', () => {
		it('restamps what the device reports and keeps the name the user gave it', () => {
			const registered = subscription()
			registered.register('u', { keys, timeZone: 'Europe/Berlin', platform: 'Android', browser: 'Google Chrome', mobile: true })
			assert.equal(registered.name, 'Phone')
			assert.equal(registered.platform, 'Android')
			assert.equal(registered.mobile, true)
			assert.ok(registered.lastSeenAt instanceof Date)
		})

		it('keeps the locale when a registration cannot tell it', () => {
			const registered = subscription()
			registered.register('u', { keys, locale: 'de' })
			registered.register('u', { keys })
			assert.equal(registered.locale, 'de')
		})

		it('takes only a locale Intl takes', () => {
			assert.equal([...validation.errorsIn(new WebPush({ ...subscription(), locale: 'en-gb' }))].length, 0)
			assert.notEqual([...validation.errorsIn(new WebPush({ ...subscription(), locale: 'de-u-ca-' }))].length, 0)
		})

		it('forgets the name the previous user gave the device once another user registers it', () => {
			const registered = subscription()
			registered.register('someone-else', { keys })
			assert.equal(registered.userId, 'someone-else')
			assert.equal(registered.name, undefined)
		})

		it('clears facts the device no longer reports', () => {
			const registered = subscription()
			registered.register('u', { keys, platform: 'Android' })
			registered.register('u', { keys })
			assert.equal(registered.platform, undefined)
			assert.equal(registered.timeZone, undefined)
		})
	})

	it('keeps the name and locale of the subscription the browser rotated away from', () => {
		const rotated = new WebPush({ id: 'r', endpoint: new URL('https://push.example.com/new') })
		rotated.register('u', { keys })
		rotated.succeed(new WebPush({ ...subscription(), locale: 'de' }))
		assert.equal(rotated.name, 'Phone')
		assert.equal(rotated.locale, 'de')
	})

	it('notes why the last delivery failed, keeping when the one before arrived', () => {
		const device = subscription()
		device.delivered(undefined, new Date('2026-10-01T08:00:00Z'))
		device.delivered('HTTP 410')
		assert.equal(device.lastError, 'HTTP 410')
		assert.deepEqual(device.lastDeliveredAt, new Date('2026-10-01T08:00:00Z'))
		device.delivered()
		assert.equal(device.lastError, undefined)
	})

	it('labels itself by browser and platform, or what it knows of them', () => {
		assert.equal(new WebPush({ browser: 'Google Chrome', platform: 'Android' }).label, 'Chrome on Android')
		assert.equal(new WebPush({ platform: 'Linux' }).label, 'Linux')
		assert.equal(new WebPush().label, 'Unknown device')
	})

	it('falls back to the reported name when renamed to nothing', () => {
		const renamed = subscription()
		renamed.rename(undefined)
		assert.equal(renamed.name, undefined)
	})

	describe('crossing the API', () => {
		it('answers without the push keys', () => {
			assert.equal(wireOf(subscription()).keys, '')
		})

		it('names its kind, which the list shows it by', () => {
			assert.equal(wireOf(subscription()).type, 'web-push')
		})

		it('keeps the endpoint, by which a browser recognizes itself', () => {
			assert.equal(wireOf(subscription()).endpoint, 'https://push.example.com/abc')
		})

		it('carries the keys when it is the browser asking', () => {
			assert.deepEqual(asBrowser(() => wireOf(subscription())).keys, keys)
		})
	})
})
