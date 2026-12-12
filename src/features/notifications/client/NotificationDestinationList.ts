import { Component, component, html, css, state, repeat } from '@a11d/lit'
import { Task, TaskStatus } from '@lit/task'
import { ListNotificationDestinations, RenameNotificationDestination, SendTestNotification } from '#operations'
import { type TextField } from '#design/TextField.js'
import { ClockController } from '#features/time/client/ClockController.js'
import { PageState } from '#infrastructure/http/PageState.js'
import { DialogSettings } from '#features/settings/client/DialogSettings.js'
import { type NotificationDestination } from '../NotificationDestination.js'
import { currentEndpoint, pushSubscribed, removeDestination } from './webPush.js'

/**
 * Where the user's notifications arrive, devices and services alike, each renamed, tested or removed from its menu; laid
 * out as its setting's list. Each row says how its destination is doing, as people wiring a pipeline need to see it fail.
 */
@component('mitra-notification-destination-list')
export class NotificationDestinationList extends Component {
	@state() private renamingId?: string

	protected readonly clock = new ClockController(this)
	protected readonly pageState = new PageState(this)

	/** What the list shows: the last load, kept until the next one is in, so a reload never empties it in between. */
	@state() private loaded?: { readonly endpoint?: string, readonly destinations: ReadonlyArray<NotificationDestination> }

	// Loaded again once this browser is turned on or removed, wherever that happened.
	private readonly destinations = new Task(this, {
		args: () => [pushSubscribed()] as const,
		task: async () => ({
			endpoint: await currentEndpoint(),
			destinations: await ListNotificationDestinations.call(),
		}),
		onComplete: loaded => void this.show(loaded),
	})

	/** The first load shows as it is, as does one with the same destinations; one that added or removed some morphs into it. */
	private show(loaded: NonNullable<typeof this.loaded>) {
		const ids = (list?: typeof this.loaded) => list?.destinations.map(destination => destination.id).join()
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

	/** Loads the destinations again, as one was added or tested elsewhere. */
	refresh() {
		return this.destinations.run()
	}

	private async test(destination: NotificationDestination) {
		await SendTestNotification.call({ kind: 'event', id: destination.id })
		await this.destinations.run()
	}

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
		if (!this.loaded) {
			return this.destinations.status !== TaskStatus.ERROR ? html.nothing : html`<p class="note">${t('Could not load your devices.')}</p>`
		}
		const { destinations, endpoint } = this.loaded
		// Keyed, so a destination keeps its row: the transition moves rows by what they are, not where they were.
		return !destinations.length
			? html`<p class="note">${t('No device or service receives your reminders yet.')}</p>`
			: html`<ul>${repeat(destinations, destination => destination.id, destination => this.getDestinationTemplate(destination, endpoint))}</ul>`
	}

	private getDestinationTemplate(destination: NotificationDestination, endpoint?: string) {
		return html`
			<li>
				<mitra-icon icon=${destination.icon}></mitra-icon>
				<span class="text">
					${this.renamingId !== destination.id ? html`<span class="label" @dblclick=${() => this.startRename(destination)}>${this.name(destination)}</span>` : html`
						<mitra-text-field plain data-rename-id=${destination.id} maxlength="60"
							.value=${this.name(destination)} aria-label=${t('Rename')}
							@keydown=${(e: KeyboardEvent) => this.handleRenameKeydown(e)}
							@focusout=${(e: Event) => this.commitRename(destination, e.currentTarget as TextField)}
						></mitra-text-field>
					`}
					<span class="hint">
						${[destination.name ? destination.label : undefined, destination.timeZone || undefined, destination.status].filter(Boolean).join(' · ')}
					</span>
					${!destination.lastError ? html.nothing : html`<span class="hint" data-failed>${t('Last delivery failed: ${error}', { error: destination.lastError })}</span>`}
				</span>
				<span class="end">
					${destination.endpoint.href !== endpoint ? html.nothing : html`<span class="chip">${t('this device')}</span>`}
					<mitra-popover-container>
						<mitra-icon-button size="small" icon="more-horizontal" label=${t('Options')}></mitra-icon-button>
						<mitra-menu slot="popover">
							<mitra-menu-item icon="pencil" @click=${() => this.startRename(destination)}>${t('Rename')}</mitra-menu-item>
							<mitra-menu-item icon="send" @click=${() => this.test(destination)}>${t('Send a test')}</mitra-menu-item>
							<mitra-menu-item icon="x" variant="danger" @click=${() => this.stopNotifying(destination)}>${t('Stop sending reminders here')}</mitra-menu-item>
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
