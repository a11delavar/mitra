import { AddNotificationDestination, GetWebPushKey, RemoveNotificationDestination } from '#operations'
import { PageState } from '#infrastructure/http/PageState.js'
import { TimeZone } from '#features/time/TimeZone.js'
import { DeviceFacts } from '../DeviceFacts.js'
import { type NotificationDestination } from '../NotificationDestination.js'
import { WebPush } from '../WebPush.js'

function base64UrlToBytes(value: string): Uint8Array {
	const padded = value + '='.repeat((4 - value.length % 4) % 4)
	const binary = atob(padded.replace(/-/g, '+').replace(/_/g, '/'))
	return Uint8Array.from(binary, character => character.charCodeAt(0))
}

let subscribed: boolean | undefined

/**
 * Whether this browser gets reminders: never without permission, else unknown until the page has looked, as removing
 * it from the list unsubscribes it.
 */
export function pushSubscribed() {
	return pushSupported() && Notification.permission === 'granted' ? subscribed : false
}

function noteSubscribed(value: boolean) {
	subscribed = value
	PageState.changed()
}

export function pushSupported() {
	return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
}

async function subscribe(): Promise<PushSubscription> {
	const registration = await navigator.serviceWorker.register('/sw.js')
	const { key } = await GetWebPushKey.call()
	const subscription = await registration.pushManager.subscribe({
		userVisibleOnly: true,
		applicationServerKey: base64UrlToBytes(key) as BufferSource,
	})
	const { endpoint, keys } = subscription.toJSON()
	await AddNotificationDestination.call({
		destination: new WebPush({
			endpoint: new URL(endpoint!),
			keys: { p256dh: keys!.p256dh!, auth: keys!.auth! },
			timeZone: TimeZone.parse(TimeZone.deviceId),
			locale: String(Localizer.locales.current),
			...DeviceFacts.current(),
		}),
	})
	noteSubscribed(true)
	return subscription
}

export async function enablePushNotifications(): Promise<boolean> {
	if (!pushSupported()) {
		return false
	}
	if (await Notification.requestPermission() !== 'granted') {
		// A refusal is shown where the browser would have been added.
		PageState.changed()
		return false
	}
	await subscribe()
	return true
}

/**
 * Registers this browser again, its locale and zone as they are now, while it still holds a subscription. One removed
 * from the list gave its subscription up, and stays removed until it is turned on again.
 */
export async function syncPushSubscription() {
	if (!pushSupported() || Notification.permission !== 'granted') {
		return
	}
	try {
		const registration = await navigator.serviceWorker.register('/sw.js')
		if (await registration.pushManager.getSubscription()) {
			await subscribe()
		} else {
			noteSubscribed(false)
		}
	} catch {
		// Retried on the next load; reminders reach the subscription the server already has.
	}
}

// Notifications are written in the locale the device last registered with.
Localizer.locales.change.subscribe(() => void syncPushSubscription())

export async function currentEndpoint(): Promise<string | undefined> {
	if (!pushSupported() || Notification.permission !== 'granted') {
		return undefined
	}
	const registration = await navigator.serviceWorker.getRegistration()
	const subscription = await registration?.pushManager.getSubscription()
	return subscription?.endpoint
}

/** Also unsubscribes this browser when it is the destination removed. */
export async function removeDestination(destination: NotificationDestination) {
	await RemoveNotificationDestination.call({ id: destination.id })
	if (await currentEndpoint() === destination.endpoint.href) {
		const registration = await navigator.serviceWorker.getRegistration()
		await (await registration?.pushManager.getSubscription())?.unsubscribe()
		noteSubscribed(false)
	}
}
