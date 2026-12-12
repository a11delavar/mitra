import { html, ElementRef } from '@a11d/lit'
import { SendTestNotification } from '#operations'
import { Setting, setting, type SettingStorage } from '#features/settings/client/Setting.js'
import { PageState } from '#infrastructure/http/PageState.js'
import { session } from '#infrastructure/http/PageSession.js'
import { DialogAddNotificationDestination, type ServiceType } from './DialogAddNotificationDestination.js'
import { enablePushNotifications, pushSubscribed, pushSupported } from './webPush.js'
import './NotificationDestinationList.js'

/**
 * Where notifications arrive: the browsers that show them, and services of the user's own (ntfy, Apprise), in one list;
 * a test sent to them all, and this browser or a service added. Nothing here is a preference: the browser's permission
 * is asked for as it is added.
 */
@setting()
export class NotificationDestinationsSetting extends Setting<undefined> {
	private static sent?: 'event' | 'task'

	/** The list this setting renders, told when a destination is added or tested from here. */
	private readonly list = new ElementRef<HTMLElementTagNameMap['mitra-notification-destination-list']>()

	readonly heading = t('Devices and services')
	readonly icon = 'monitor-smartphone'
	readonly keywords = t('NotificationDestinationsSetting.Keywords')
	readonly page = 'notifications'
	readonly fallback = undefined

	protected readonly storage: SettingStorage<undefined> = { read: () => undefined, write: () => undefined }

	override get hint() {
		switch (NotificationDestinationsSetting.sent) {
			case 'event': return t('Sent a test event reminder to your devices and services.')
			case 'task': return t('Sent a test task reminder to your devices and services.')
		}
		if (!pushSupported()) {
			return t('This browser can\'t show notifications from Mitra.')
		}
		return Notification.permission === 'denied'
			? t('This browser is blocking notifications. Allow them in its site settings to get reminders here.')
			: t('Where your reminders arrive')
	}

	/** Can be added: one that shows notifications, not added yet, and not refusing them. */
	private get browserAddable() {
		return pushSupported() && pushSubscribed() === false && Notification.permission !== 'denied'
	}

	override get verbs() {
		return !this.browserAddable ? [] : [{
			heading: `${this.heading}: ${t('Add this browser')}`,
			apply: () => this.addBrowser(),
		}]
	}

	private async test(kind: 'event' | 'task') {
		await SendTestNotification.call({ kind })
		NotificationDestinationsSetting.sent = kind
		PageState.changed()
		await this.list.value?.refresh()
	}

	/** Asks for the permission where it is not given yet; the list reloads itself once the browser is on it. */
	private async addBrowser() {
		await enablePushNotifications()
	}

	private async addService(type: ServiceType) {
		await new DialogAddNotificationDestination({ type }).confirm()
		await this.list.value?.refresh()
	}

	override get control() {
		const browser = pushSupported() && pushSubscribed() === false
		const services = !session.instance.demo
		return html`
			<mitra-popover-container>
				<mitra-button>${t('Test')}</mitra-button>
				<mitra-menu slot="popover">
					<mitra-menu-item icon="calendar" @click=${() => this.test('event')}>${t('Test event')}</mitra-menu-item>
					<mitra-menu-item icon="calendar-check" @click=${() => this.test('task')}>${t('Test task')}</mitra-menu-item>
				</mitra-menu>
			</mitra-popover-container>
			${!browser && !services ? html.nothing : html`
				<mitra-popover-container>
					<mitra-button>${t('Add')}</mitra-button>
					<mitra-menu slot="popover">
						${!browser ? html.nothing : html`
							<mitra-menu-item icon="monitor-smartphone" ?disabled=${!this.browserAddable} @click=${() => this.addBrowser()}>${t('This browser')}</mitra-menu-item>
						`}
						${!services ? html.nothing : html`
							<mitra-menu-item icon="bell" @click=${() => this.addService('ntfy')}>ntfy</mitra-menu-item>
							<mitra-menu-item icon="megaphone" @click=${() => this.addService('apprise')}>Apprise</mitra-menu-item>
						`}
					</mitra-menu>
				</mitra-popover-container>
			`}
		`
	}

	override get details() {
		return html`<mitra-notification-destination-list ${this.list.ref()}></mitra-notification-destination-list>`
	}
}
