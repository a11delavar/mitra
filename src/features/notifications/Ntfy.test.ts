import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { wireOf } from '#infrastructure/model/wire.testing.js'
import { ReminderNotification } from '#features/reminders/ReminderNotification.js'
import { validation } from '#infrastructure/validation'
import { Ntfy } from './Ntfy.js'

const now = Date.parse('2026-10-12T13:00:00Z')

const notification = new ReminderNotification({
	heading: 'Dentist',
	tag: 't',
	kind: 'task',
	timestamp: now + 30 * 60_000,
	when: { end: now + 30 * 60_000, due: true },
	location: 'Main St 4',
	entry: { id: '1' },
}, { origin: 'https://mitra.example.com' })

describe('Ntfy', () => {
	it('publishes JSON to the server root, the topic named in the body, the entry as what tapping it opens', async () => {
		const request = await new Ntfy({ endpoint: new URL('https://example.com/ntfy/reminders'), keys: { token: 'tk_secret' } }).request(notification, now)
		assert.equal(request.url.href, 'https://example.com/ntfy/')
		assert.equal(request.headers.authorization, 'Bearer tk_secret')
		const body = JSON.parse(request.body)
		assert.equal(body.topic, 'reminders')
		assert.equal(body.title, 'Dentist')
		assert.match(body.message, /Main St 4/)
		assert.match(body.click, /^https:\/\/mitra\.example\.com\/\?date=2026-10-12&selected=1$/)
		assert.deepEqual(body.tags, ['white_check_mark'])
	})

	it('sends user:password as Basic credentials', async () => {
		const request = await new Ntfy({ endpoint: new URL('https://ntfy.sh/reminders'), keys: { token: 'user:pass' } }).request(notification, now)
		assert.equal(request.headers.authorization, `Basic ${Buffer.from('user:pass').toString('base64')}`)
	})

	it('answers without its token', () => {
		assert.equal(wireOf(new Ntfy({ endpoint: new URL('https://ntfy.sh/reminders'), keys: { token: 'tk_secret' } })).keys, '')
	})

	it('tells a topic\'s address from a server\'s, and the server it publishes to', () => {
		assert.equal([...validation.errorsIn(new Ntfy({ endpoint: new URL('https://ntfy.sh/my-reminders/') }))].length, 0)
		assert.notEqual([...validation.errorsIn(new Ntfy({ endpoint: new URL('https://ntfy.sh/') }))].length, 0)
		assert.notEqual([...validation.errorsIn(new Ntfy({ endpoint: new URL('https://ntfy.sh/topic?x=1') }))].length, 0)
		const served = new Ntfy({ endpoint: new URL('https://example.com/ntfy/reminders') })
		assert.equal(served.server.href, 'https://example.com/ntfy/')
		assert.equal(served.topic, 'reminders')
	})

	it('is named by its server and topic', () => {
		assert.equal(new Ntfy({ endpoint: new URL('https://ntfy.sh/reminders') }).label, 'ntfy · ntfy.sh/reminders')
	})
})
