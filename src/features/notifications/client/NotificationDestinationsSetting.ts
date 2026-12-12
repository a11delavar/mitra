import { html, ElementRef } from '@a11d/lit'
import { SendTestNotification } from '#operations'
import { Setting, setting, type SettingStorage } from '#features/settings/client/Setting.js'
import { PageState } from '#infrastructure/http/PageState.js'
import { session } from '#infrastructure/http/PageSession.js'
import { DialogAddNotificationDestination } from './DialogAddNotificationDestination.js'
import './NotificationDestinationList.js'

/**
 * Where notifications arrive: the browsers that show them, and services of the user's own (an ntfy topic), in one list;
 * a test sent to them all, and a service added. Nothing here is a preference.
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
			default: return t('Where your reminders arrive')
		}
	}

	private async test(kind: 'event' | 'task') {
		await SendTestNotification.call({ kind })
		NotificationDestinationsSetting.sent = kind
		PageState.changed()
		await this.list.value?.refresh()
	}

	private async add() {
		await new DialogAddNotificationDestination().confirm()
		await this.list.value?.refresh()
	}

	override get control() {
		return html`
			<mitra-popover-container>
				<mitra-button>${t('Test')}</mitra-button>
				<mitra-menu slot="popover">
					<mitra-menu-item icon="calendar" @click=${() => this.test('event')}>${t('Test event')}</mitra-menu-item>
					<mitra-menu-item icon="calendar-check" @click=${() => this.test('task')}>${t('Test task')}</mitra-menu-item>
				</mitra-menu>
			</mitra-popover-container>
			${session.instance.demo ? html.nothing : html`<mitra-button @click=${() => this.add()}>${t('Add service')}</mitra-button>`}
		`
	}

	override get details() {
		return html`<mitra-notification-destination-list ${this.list.ref()}></mitra-notification-destination-list>`
	}
}
