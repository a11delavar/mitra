import { Component, component, html, css, state, repeat } from '@a11d/lit'
import { Task, TaskStatus } from '@lit/task'
import { ListWebhooks, RemoveWebhook, RenameWebhook, TestWebhook } from '#operations'
import { type TextField } from '#design/TextField.js'
import { ClockController } from '#features/time/client/ClockController.js'
import { DialogSettings } from '#features/settings/client/DialogSettings.js'
import { type Webhook } from '../Webhook.js'

/**
 * The user's webhooks, each renamed, tested or removed from its menu; laid out as its setting's list. Each row says how
 * its last delivery went, as people wiring an automation need to see it fail.
 */
@component('mitra-webhook-list')
export class WebhookList extends Component {
	@state() private renamingId?: string

	protected readonly clock = new ClockController(this)

	/** What the list shows: the last load, kept until the next one is in, so a reload never empties it in between. */
	@state() private loaded?: ReadonlyArray<Webhook>

	private readonly webhooks = new Task(this, {
		args: () => [] as const,
		task: () => ListWebhooks.call(),
		onComplete: loaded => void this.show(loaded),
	})

	/** The first load shows as it is, as does one with the same webhooks; one that added or removed some morphs into it. */
	private show(loaded: ReadonlyArray<Webhook>) {
		const ids = (list?: ReadonlyArray<Webhook>) => list?.map(webhook => webhook.id).join()
		if (!this.loaded || ids(this.loaded) === ids(loaded)) {
			this.loaded = loaded
			return
		}
		return DialogSettings.transition(this, async () => {
			this.loaded = loaded
			await this.updateComplete
		})
	}

	protected override createRenderRoot() { return this }

	/** Loads the webhooks again, as one was added elsewhere. */
	refresh() {
		return this.webhooks.run()
	}

	private async test(webhook: Webhook) {
		await TestWebhook.call({ id: webhook.id })
		await this.webhooks.run()
	}

	private async removeWebhook(webhook: Webhook) {
		await RemoveWebhook.call({ id: webhook.id })
		await this.webhooks.run()
	}

	// A string, never t()'s fresh object: the clock renders every second, and a new object would reset the field being typed in.
	private name(webhook: Webhook) {
		return webhook.name || webhook.label
	}

	// A text field replaces the label: making a lit-rendered label contenteditable breaks lit's next update.
	private async startRename(webhook: Webhook) {
		this.renamingId = webhook.id
		await this.updateComplete
		const field = this.querySelector<TextField>(`mitra-text-field[data-rename-id="${webhook.id}"]`)
		field?.focus()
		field?.input?.select()
	}

	// Stopped, not just prevented: the dialog closes on any Escape that reaches the window.
	private handleRenameKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			e.preventDefault()
			e.stopPropagation();
			(e.currentTarget as HTMLElement).blur()
		} else if (e.key === 'Escape') {
			e.preventDefault()
			e.stopPropagation()
			this.renamingId = undefined
		}
	}

	/** Typing the host back clears the custom name. */
	private async commitRename(webhook: Webhook, field: TextField) {
		if (this.renamingId !== webhook.id) {
			return
		}
		this.renamingId = undefined
		const typed = field.value.trim()
		const name = typed === webhook.label ? '' : typed
		if (name === (webhook.name ?? '')) {
			return
		}
		await RenameWebhook.call({ id: webhook.id, name })
		await this.webhooks.run()
	}

	static override get styles() {
		return css`
			mitra-webhook-list {
				/* Exactly the label it replaces, without a ring: the caret alone says it is being renamed. */
				mitra-text-field {
					--control-height: 1lh;
					--mitra-field-padding: 0;
					--mitra-field-ring: transparent;
					margin-inline-start: -1px;
					font-size: 0.875rem;
					font-weight: 500;
				}

				.hint {
					&[data-failed] {
						color: var(--color-error);
					}
				}
			}
		`
	}

	protected override get template() {
		if (!this.loaded) {
			return this.webhooks.status !== TaskStatus.ERROR ? html.nothing : html`<p class="note">${t('Could not load your webhooks.')}</p>`
		}
		// Keyed, so a webhook keeps its row: the transition moves rows by what they are, not where they were.
		return !this.loaded.length
			? html`<p class="note">${t('No webhook hears from Mitra yet.')}</p>`
			: html`<ul>${repeat(this.loaded, webhook => webhook.id, webhook => this.getWebhookTemplate(webhook))}</ul>`
	}

	private getWebhookTemplate(webhook: Webhook) {
		return html`
			<li>
				<mitra-icon icon="webhook"></mitra-icon>
				<span class="text">
					${this.renamingId !== webhook.id ? html`<span class="label" @dblclick=${() => this.startRename(webhook)}>${this.name(webhook)}</span>` : html`
						<mitra-text-field plain data-rename-id=${webhook.id} maxlength="60"
							.value=${this.name(webhook)} aria-label=${t('Rename')}
							@keydown=${(e: KeyboardEvent) => this.handleRenameKeydown(e)}
							@focusout=${(e: Event) => this.commitRename(webhook, e.currentTarget as TextField)}
						></mitra-text-field>
					`}
					<span class="hint">${[webhook.name ? webhook.label : undefined, webhook.events.join(', '), webhook.status].filter(Boolean).join(' · ')}</span>
					${!webhook.lastError ? html.nothing : html`<span class="hint" data-failed>${t('Last delivery failed: ${error}', { error: webhook.lastError })}</span>`}
				</span>
				<span class="end">
					<mitra-popover-container>
						<mitra-icon-button size="small" icon="more-horizontal" label=${t('Options')}></mitra-icon-button>
						<mitra-menu slot="popover">
							<mitra-menu-item icon="pencil" @click=${() => this.startRename(webhook)}>${t('Rename')}</mitra-menu-item>
							<mitra-menu-item icon="send" @click=${() => this.test(webhook)}>${t('Send a test')}</mitra-menu-item>
							<mitra-menu-item icon="x" variant="danger" @click=${() => this.removeWebhook(webhook)}>${t('Remove')}</mitra-menu-item>
						</mitra-menu>
					</mitra-popover-container>
				</span>
			</li>
		`
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-webhook-list': WebhookList
	}
}
