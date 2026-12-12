import { component, html, css, state, bind } from '@a11d/lit'
import { DialogComponent } from '@a11d/lit-application'
import { AddNotificationDestination, SendTestNotification } from '#operations'
import { docsPage } from '#features/about/client/website.js'
import { TimeZone } from '#features/time/TimeZone.js'
import { type NotificationDestination } from '../NotificationDestination.js'
import { Ntfy } from '../Ntfy.js'
import { Apprise } from '../Apprise.js'

export type ServiceType = 'ntfy' | 'apprise'

/**
 * Adds a service of the user's own that reminders go to, of the kind picked from the setting's menu: its address and
 * what it needs. A test is sent as it is added, so the list behind shows at once whether it arrived.
 */
@component('mitra-dialog-add-notification-destination')
export class DialogAddNotificationDestination extends DialogComponent<{ readonly type: ServiceType }, NotificationDestination> {
	@state() address = ''
	@state() credentials = ''
	@state() key = ''
	@state() urls = ''
	@state() tag = ''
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
		switch (this.parameters.type) {
			case 'ntfy': return this.ntfyTemplate
			case 'apprise': return this.appriseTemplate
		}
	}

	/** The service as typed, read in this browser's zone and locale. */
	private get destination() {
		switch (this.parameters.type) {
			case 'ntfy': return this.ntfy
			case 'apprise': return this.apprise
		}
	}

	private get ntfyTemplate() {
		return this.formTemplate('ntfy', html`
			<mitra-text-field autofocus type="url" label=${t('Topic address')} placeholder="https://ntfy.sh/your-topic" ${bind(this, 'address')}></mitra-text-field>
			<mitra-text-field type="password" label=${t('Access token')} hint=${t('Optional: a token (tk_…) or user:password')} ${bind(this, 'credentials')}></mitra-text-field>
			<p>
				${t('Your entries\' titles, times and places go to this service.')}
				${t('On the public ntfy.sh, anyone who knows the topic can read them.')}
				${this.learnMoreTemplate}
			</p>
		`)
	}

	private get ntfy() {
		return new Ntfy({ ...this.reader, endpoint: this.endpoint, keys: { token: this.credentials.trim() || undefined } })
	}

	private get appriseTemplate() {
		return this.formTemplate('Apprise', html`
			<mitra-text-field autofocus type="url" label=${t('Apprise API address')} placeholder="http://apprise:8000" ${bind(this, 'address')}></mitra-text-field>
			<mitra-text-field label=${t('Configuration key')} hint=${t('A configuration saved on the API, or leave empty and give Apprise URLs')} ${bind(this, 'key')}></mitra-text-field>
			${this.key.trim() ? html`
				<mitra-text-field label=${t('Tag')} hint=${t('Optional: only the services with this tag')} ${bind(this, 'tag')}></mitra-text-field>
			` : html`
				<mitra-text-field type="password" label=${t('Apprise URLs')} placeholder="ntfys://… tgram://…" ${bind(this, 'urls')}></mitra-text-field>
			`}
			<mitra-text-field type="password" label=${t('Credentials')} hint=${t('Optional: user:password, if the API asks for them')} ${bind(this, 'credentials')}></mitra-text-field>
			<p>
				${t('Your entries\' titles, times and places go to this service.')}
				${this.learnMoreTemplate}
			</p>
		`)
	}

	private get apprise() {
		const key = this.key.trim() || undefined
		const endpoint = this.endpoint
		return new Apprise({
			...this.reader,
			endpoint: endpoint && Apprise.endpointOf(endpoint, key),
			tag: key ? this.tag.trim() || undefined : undefined,
			keys: { urls: key ? undefined : this.urls.trim() || undefined, credentials: this.credentials.trim() || undefined },
		})
	}

	private formTemplate(heading: string, fields: unknown) {
		return html`
			<mitra-dialog heading=${heading} primaryButtonText=${t('Add')} primaryOnEnter ?primaryButtonDisabled=${!this.address.trim()} .errorHandler=${this.showError}>
				<div class="form">
					${fields}
					${!this.error ? html.nothing : html`<p class="error">${this.error}</p>`}
				</div>
			</mitra-dialog>
		`
	}

	private get learnMoreTemplate() {
		return html`<a href=${docsPage('notifications')} target="_blank" rel="noreferrer">${t('Learn more')}</a>`
	}

	private get reader() {
		return { timeZone: TimeZone.parse(TimeZone.deviceId), locale: String(Localizer.locales.current) }
	}

	/** One that is no address at all goes as none, which the server refuses in its own words. */
	private get endpoint() {
		return URL.parse(this.address.trim()) ?? undefined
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
