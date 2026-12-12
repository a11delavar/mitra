import http from 'node:http'
import { type AddressInfo } from 'node:net'
import { asBrowser } from '#infrastructure/model/wire.testing.js'
import { type NotificationDestination } from '../NotificationDestination.js'
import { WebPush } from '../WebPush.js'
import { AddNotificationDestination } from './AddNotificationDestination.js'
import { ListNotificationDestinations } from './ListNotificationDestinations.js'
import { Notifier } from './Notifier.js'

/** A browser as it adds itself, whose keys the server keeps without checking them; sent as the browser sends it, keys and all. */
export const addWebPush = (endpoint: string, init: Partial<WebPush> = {}, previousEndpoint?: string) =>
	asBrowser(() => AddNotificationDestination.call({ destination: new WebPush({ endpoint: new URL(endpoint), keys: { p256dh: 'p256dh', auth: 'auth' }, ...init }), previousEndpoint }))

/** A service added as a browser adds it, its credentials and all. */
export const addService = (destination: NotificationDestination) => asBrowser(() => AddNotificationDestination.call({ destination }))

export const listDestinations = () => ListNotificationDestinations.call()
/** What a receiver was sent. */
export interface Received {
	readonly path: string
	readonly headers: http.IncomingHttpHeaders
	readonly body: string
}

/**
 * A service of the user's on loopback, answering every request with `status`, which a single user's instance may reach.
 * The notifier retries at once rather than after seconds, so a test sees every attempt.
 */
export class Receiver {
	static async start(status = 204) {
		Notifier.delays = [0, 1, 2, 3]
		const receiver = new Receiver(status)
		await new Promise<void>(resolve => receiver.server.listen(0, '127.0.0.1', resolve))
		return receiver
	}

	readonly received = new Array<Received>()

	private readonly server = http.createServer((request, response) => {
		let body = ''
		request.on('data', chunk => body += chunk)
		request.on('end', () => {
			this.received.push({ path: request.url ?? '', headers: request.headers, body })
			response.statusCode = this.status
			response.end(this.status >= 400 ? 'Unauthorized' : '')
		})
	})

	private constructor(public status: number) { }

	get url() {
		return `http://127.0.0.1:${(this.server.address() as AddressInfo).port}`
	}

	/** Waits for the `count`th request, or what arrived by then. */
	async next(count = 1, timeout = 2000) {
		const until = Date.now() + timeout
		while (this.received.length < count && Date.now() < until) {
			await new Promise(resolve => setTimeout(resolve, 10))
		}
		return this.received[count - 1]
	}

	close() {
		return new Promise(resolve => this.server.close(resolve))
	}
}
