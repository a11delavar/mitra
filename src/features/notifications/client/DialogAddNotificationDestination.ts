import { component, html, css, state, bind } from '@a11d/lit'
import { DialogComponent } from '@a11d/lit-application'
import { AddNotificationDestination, SendTestNotification } from '#operations'
import { docsPage } from '#features/about/client/website.js'
import { TimeZone } from '#features/time/TimeZone.js'
import { type NotificationDestination } from '../NotificationDestination.js'
import { Ntfy } from '../Ntfy.js'

/**
 * Adds a service of the user's own that reminders go to, so far an ntfy topic: its address and what it needs. A test is
 * sent as it is added, so the list behind shows at once whether it arrived.
 */
@component('mitra-dialog-add-notification-destination')
export class DialogAddNotificationDestination extends DialogComponent<void, NotificationDestination> {
	@state() address = ''
	@state() credentials = ''
	@state() private error?: string

	protected override createRenderRoot() { return this }

	static override get styles() {
		return css`
			mitra-dialog-add-notification-destination {
				--mitra-dialog-width: min(30rem, 92vw);

				mitra-dialog > .form {
					display: grid;
					gap: 0.75rem;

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

	protected override get template() {
		return html`
			<mitra-dialog heading=${'ntfy'} primaryButtonText=${t('Add')} primaryOnEnter ?primaryButtonDisabled=${!this.address.trim()} .errorHandler=${this.showError}>
				${this.formTemplate}
			</mitra-dialog>
		`
	}

	private get formTemplate() {
		return html`
			<div class="form">
				${this.fieldsTemplate}
				<p>
					${t('Your entries\' titles, times and places go to this service.')}
					${t('On the public ntfy.sh, anyone who knows the topic can read them.')}
					<a href=${docsPage('notifications')} target="_blank" rel="noreferrer">${t('Learn more')}</a>
				</p>
				${!this.error ? html.nothing : html`<p class="error">${this.error}</p>`}
			</div>
		`
	}

	private get fieldsTemplate() {
		return html`
			<mitra-text-field autofocus type="url" label=${t('Topic address')} placeholder="https://ntfy.sh/your-topic" ${bind(this, 'address')}></mitra-text-field>
			<mitra-text-field type="password" label=${t('Access token')} hint=${t('Optional: a token (tk_…) or user:password')} ${bind(this, 'credentials')}></mitra-text-field>
		`
	}

	/** The service as typed, read in this browser's zone and locale. */
	private get destination() {
		return new Ntfy({
			// One that is no address at all goes as none, which the server refuses in its own words.
			endpoint: URL.parse(this.address.trim()) ?? undefined,
			keys: { token: this.credentials.trim() || undefined },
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
		const added = await AddNotificationDestination.call({ destination: this.destination })
		await SendTestNotification.call({ kind: 'event', id: added.id }).catch(() => void 0)
		return added
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-dialog-add-notification-destination': DialogAddNotificationDestination
	}
}
