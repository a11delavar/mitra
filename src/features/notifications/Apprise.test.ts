import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { ReminderNotification } from '#features/reminders/ReminderNotification.js'
import { Apprise } from './Apprise.js'

const now = Date.parse('2026-10-12T13:00:00Z')

const notification = new ReminderNotification({
	heading: 'Dentist',
	tag: 't',
	kind: 'event',
	timestamp: now + 30 * 60_000,
	when: { start: now + 30 * 60_000, end: now + 60 * 60_000 },
	location: 'Main St 4',
	entry: { id: '1' },
}, { origin: 'https://mitra.example.com' })

describe('Apprise', () => {
	it('notifies a saved configuration by its key, narrowed to its tag, the link on a line of its own', async () => {
		const endpoint = Apprise.endpointOf(new URL('http://apprise:8000'), 'family')
		assert.equal(endpoint.href, 'http://apprise:8000/notify/family')
		const { title, body, ...rest } = JSON.parse((await new Apprise({ endpoint, tag: 'phone', keys: {} }).request(notification, now)).body)
		assert.equal(title, 'Dentist')
		assert.match(body, /Main St 4\nhttps:\/\/mitra\.example\.com\/\?date=2026-10-12&selected=1$/)
		assert.deepEqual(rest, { type: 'info', format: 'text', tag: 'phone' })
	})

	it('sends its URLs without a saved configuration', async () => {
		const endpoint = Apprise.endpointOf(new URL('http://apprise:8000/'))
		assert.equal(endpoint.href, 'http://apprise:8000/notify/')
		const destination = new Apprise({ endpoint, keys: { urls: 'ntfys://ntfy.sh/topic' } })
		assert.ok(!destination.keyed)
		assert.equal(JSON.parse((await destination.request(notification, now)).body).urls, 'ntfys://ntfy.sh/topic')
	})
})
