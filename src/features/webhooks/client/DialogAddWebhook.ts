import { component, html, css, state, bind } from '@a11d/lit'
import { DialogComponent } from '@a11d/lit-application'
import { AddWebhook } from '#operations'
import { docsPage } from '#features/about/client/website.js'
import { EntryCreated, EntryDeleted, EntryUpdated, TaskCompleted } from '#features/entries'
import { ReminderDue } from '#features/reminders/Reminders.js'
import { TimeZone } from '#features/time/TimeZone.js'
import { type DomainEventKind } from '#infrastructure/model'
import { Webhook } from '../Webhook.js'

/**
 * Adds a webhook: its address and the events it hears of, all of them to begin with. Its signing secret is made here,
 * to be shown once the webhook is added, as the server never answers it.
 */
@component('mitra-dialog-add-webhook')
export class DialogAddWebhook extends DialogComponent<void, { readonly webhook: Webhook, readonly secret: string }> {
	/** What a webhook can hear of, grouped as the user reads it. */
	private static get groups() {
		return [
			{ heading: t('Reminders'), events: [[ReminderDue, t('A reminder comes due')]] },
			{ heading: t('Entries'), events: [[EntryCreated, t('An entry is created')], [EntryUpdated, t('An entry is changed')], [EntryDeleted, t('An entry is deleted')], [TaskCompleted, t('A task is completed')]] },
		] as const satisfies ReadonlyArray<{ heading: unknown, events: ReadonlyArray<readonly [DomainEventKind, unknown]> }>
	}

	/** Made once for this dialog, so adding again after a refusal keeps the same one. */
	private readonly secret = Webhook.secret()
	@state() address = ''
	@state() private events = new Set(DialogAddWebhook.groups.flatMap(group => group.events.map(([kind]) => kind.names[0]!)))
	@state() private error?: string

	protected override createRenderRoot() { return this }

	static override get styles() {
		return css`
			mitra-dialog-add-webhook {
				--mitra-dialog-width: min(30rem, 92vw);

				mitra-dialog > .form {
					display: grid;
					gap: 0.75rem;

					> fieldset {
						display: grid;
						gap: 0.25rem;
						margin: 0;
						padding: 0;
						border: none;

						> legend {
							margin-block-end: 0.25rem;
							padding: 0;
							font-size: 0.8125rem;
							font-weight: 500;
						}

						> mitra-checkbox {
							font-size: 0.8125rem;
						}
					}

					> p {
						margin: 0;
						font-size: 0.8125rem;
						color: var(--color-text-muted);
						text-wrap: pretty;

						&.error {
							color: var(--color-error);
						}

						a {
							color: inherit;
							text-decoration: underline;
							text-underline-offset: 3px;
						}
					}
				}
			}
		`
	}

	private toggle(name: string, on: boolean) {
		const events = new Set(this.events)
		if (on) {
			events.add(name)
		} else {
			events.delete(name)
		}
		this.events = events
	}

	protected override get template() {
		return html`
			<mitra-dialog heading=${t('Webhook')} primaryButtonText=${t('Add')} primaryOnEnter
				?primaryButtonDisabled=${!this.address.trim() || !this.events.size} .errorHandler=${this.showError}>
				<div class="form">
					<mitra-text-field autofocus type="url" label=${t('Address')} placeholder="https://example.com/hooks/mitra" ${bind(this, 'address')}></mitra-text-field>
					${DialogAddWebhook.groups.map(group => html`
						<fieldset>
							<legend>${group.heading}</legend>
							${group.events.map(([kind, label]) => html`
								<mitra-checkbox .checked=${this.events.has(kind.names[0]!)} @change=${(event: CustomEvent<boolean>) => this.toggle(kind.names[0]!, event.detail)}>${label}</mitra-checkbox>
							`)}
						</fieldset>
					`)}
					<p>
						${t('Your entries\' titles, times and places go to this address.')}
						<a href=${docsPage('webhooks')} target="_blank" rel="noreferrer">${t('Learn more')}</a>
					</p>
					${!this.error ? html.nothing : html`<p class="error">${this.error}</p>`}
				</div>
			</mitra-dialog>
		`
	}

	/** One that is no address at all goes as none, which the server refuses in its own words. */
	private get webhook() {
		return new Webhook({
			endpoint: URL.parse(this.address.trim()) ?? undefined,
			secret: this.secret,
			events: [...this.events],
			timeZone: TimeZone.parse(TimeZone.deviceId),
			locale: String(Localizer.locales.current),
		})
	}

	/** A refusal shows under the form, where the address can be fixed, instead of as a notification. */
	private readonly showError = (error: Error) => {
		this.error = error.message
	}

	protected override async primaryAction() {
		this.error = undefined
		const webhook = await AddWebhook.call({ webhook: this.webhook })
		// Its secret was made here, never answered: the user is shown it from what was sent.
		return { webhook, secret: this.secret }
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-dialog-add-webhook': DialogAddWebhook
	}
}
