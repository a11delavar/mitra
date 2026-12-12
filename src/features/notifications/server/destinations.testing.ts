import { asBrowser } from '#infrastructure/model/wire.testing.js'
import { WebPush } from '../WebPush.js'
import { AddNotificationDestination } from './AddNotificationDestination.js'

/** A browser as it adds itself, whose keys the server keeps without checking them; sent as the browser sends it, keys and all. */
export const addWebPush = (endpoint: string, init: Partial<WebPush> = {}, previousEndpoint?: string) =>
	asBrowser(() => AddNotificationDestination.call({ destination: new WebPush({ endpoint, keys: { p256dh: 'p256dh', auth: 'auth' }, ...init }), previousEndpoint }))
