import { Component, component, html, css, state } from '@a11d/lit'
import { Task } from '@lit/task'
import { ListNotificationDestinations, RenameNotificationDestination } from '#operations'
import { type TextField } from '#design/TextField.js'
import { ClockController } from '#features/time/client/ClockController.js'
import { type NotificationDestination } from '../NotificationDestination.js'
import { currentEndpoint, removeDestination } from './webPush.js'

/** Where the user's notifications arrive, each renamed or removed from its menu; laid out as its setting's list. */
@component('mitra-notification-destination-list')
export class NotificationDestinationList extends Component {
	@state() private renamingId?: string

	protected readonly clock = new ClockController(this)

	private readonly destinations = new Task(this, {
		args: () => [] as const,
		task: async () => ({
			endpoint: await currentEndpoint(),
			destinations: await ListNotificationDestinations.call(),
		}),
	})

	protected override createRenderRoot() { return this }

	private readonly stopNotifying = async (destination: NotificationDestination) => {
		await removeDestination(destination)
		await this.destinations.run()
	}

	// A string, never t()'s fresh object: the clock renders every second, and a new object would reset the field being typed in.
	private name(destination: NotificationDestination) {
		return destination.name || destination.label
	}

	// A text field replaces the label: making a lit-rendered label contenteditable breaks lit's next update.
	private async startRename(destination: NotificationDestination) {
		this.renamingId = destination.id
		await this.updateComplete
		const field = this.querySelector<TextField>(`mitra-text-field[data-rename-id="${destination.id}"]`)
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

	/** Typing the reported label back clears the custom name. */
	private async commitRename(destination: NotificationDestination, field: TextField) {
		if (this.renamingId !== destination.id) {
			return
		}
		this.renamingId = undefined
		const typed = field.value.trim()
		const name = typed === destination.label ? '' : typed
		if (name === (destination.name ?? '')) {
			return
		}
		// An empty name restores its own label.
		await RenameNotificationDestination.call({ id: destination.id, name })
		await this.destinations.run()
	}

	static override get styles() {
		return css`
			mitra-notification-destination-list {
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
		return html`${this.destinations.render({
			pending: () => html.nothing,
			error: () => html`<p class="note">${t('Could not load your devices.')}</p>`,
			complete: ({ destinations, endpoint }) => !destinations.length
				? html`<p class="note">${t('No device is registered for reminders yet.')}</p>`
				: html`<ul>${destinations.map(destination => this.getDestinationTemplate(destination, endpoint))}</ul>`,
		})}`
	}

	private getDestinationTemplate(destination: NotificationDestination, endpoint?: string) {
		const seen = !destination.lastSeenAt ? t('never') : new DateTime(destination.lastSeenAt).since().format()
		return html`
			<li>
				<mitra-icon icon=${destination.icon}></mitra-icon>
				<span class="text">
					${this.renamingId !== destination.id ? html`<span class="label" @dblclick=${() => this.startRename(destination)}>${this.name(destination)}</span>` : html`
						<mitra-text-field plain data-rename-id=${destination.id} maxlength="60"
							.value=${this.name(destination)} aria-label=${t('Rename this device')}
							@keydown=${(e: KeyboardEvent) => this.handleRenameKeydown(e)}
							@focusout=${(e: Event) => this.commitRename(destination, e.currentTarget as TextField)}
						></mitra-text-field>
					`}
					<span class="hint">
						${[destination.name ? destination.label : undefined, destination.timeZone || undefined, t('last seen ${when}', { when: seen })].filter(Boolean).join(' · ')}
					</span>
					${!destination.lastError ? html.nothing : html`<span class="hint" data-failed>${t('Last delivery failed: ${error}', { error: destination.lastError })}</span>`}
				</span>
				<span class="end">
					${destination.endpoint !== endpoint ? html.nothing : html`<span class="chip">${t('this device')}</span>`}
					<mitra-popover-container>
						<mitra-icon-button size="small" icon="more-horizontal" label=${t('Options')}></mitra-icon-button>
						<mitra-menu slot="popover">
							<mitra-menu-item icon="pencil" @click=${() => this.startRename(destination)}>${t('Rename this device')}</mitra-menu-item>
							<mitra-menu-item icon="x" variant="danger" @click=${() => this.stopNotifying(destination)}>${t('Stop notifying this device')}</mitra-menu-item>
						</mitra-menu>
					</mitra-popover-container>
				</span>
			</li>
		`
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-notification-destination-list': NotificationDestinationList
	}
}
