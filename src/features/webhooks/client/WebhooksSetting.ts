import { html, ElementRef } from '@a11d/lit'
import { Setting, setting, type SettingStorage } from '#features/settings/client/Setting.js'
import { session } from '#infrastructure/http/PageSession.js'
import { DialogAddWebhook } from './DialogAddWebhook.js'
import { DialogWebhookSecret } from './DialogWebhookSecret.js'
import './WebhookList.js'

/** Addresses of the user's own that Mitra tells what happens, for automations. Nothing here is a preference. */
@setting()
export class WebhooksSetting extends Setting<undefined> {
	readonly heading = t('Webhooks')
	readonly icon = 'webhook'
	readonly keywords = t('WebhooksSetting.Keywords')
	readonly page = 'notifications'
	readonly fallback = undefined

	/** The list this setting renders, told when a webhook is added from here. */
	private readonly list = new ElementRef<HTMLElementTagNameMap['mitra-webhook-list']>()

	protected readonly storage: SettingStorage<undefined> = { read: () => undefined, write: () => undefined }

	// The demo would otherwise send requests anywhere a visitor names.
	override get applies() {
		return !session.instance.demo
	}

	override get hint() {
		return t('Tell your automations when reminders come due and entries change')
	}

	/** Added in one dialog; its secret, shown only now, in the next. */
	private async add() {
		const { secret } = await new DialogAddWebhook().confirm()
		await this.list.value?.refresh()
		await new DialogWebhookSecret({ secret }).confirm()
	}

	override get control() {
		return html`<mitra-button @click=${() => this.add()}>${t('Add')}</mitra-button>`
	}

	override get details() {
		return html`<mitra-webhook-list ${this.list.ref()}></mitra-webhook-list>`
	}
}
