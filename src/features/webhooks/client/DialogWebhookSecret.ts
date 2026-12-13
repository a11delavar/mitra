import { component, html, css, state } from '@a11d/lit'
import { DialogComponent } from '@a11d/lit-application'
import { docsPage } from '#features/about/client/website.js'

/** Shows a webhook's signing secret just made, the one time it is ever shown. */
@component('mitra-dialog-webhook-secret')
export class DialogWebhookSecret extends DialogComponent<{ readonly secret: string }, void> {
	@state() private copied = false

	protected override createRenderRoot() { return this }

	private async copy() {
		await navigator.clipboard.writeText(this.parameters.secret)
		this.copied = true
	}

	static override get styles() {
		return css`
			mitra-dialog-webhook-secret {
				--mitra-dialog-width: min(32rem, 92vw);

				mitra-dialog {
					p {
						margin: 0 0 0.75rem;
						font-size: 0.875rem;
						text-wrap: pretty;
					}

					a {
						font-size: 0.8125rem;
						color: var(--color-text);
						text-decoration: underline;
						text-underline-offset: 3px;
					}

					.secret {
						display: grid;
						grid-template-columns: minmax(0, 1fr) auto;
						align-items: center;
						gap: 0.5rem;
						margin-block-end: 0.875rem;
						padding-block: 0.625rem;
						padding-inline: 0.75rem 0.375rem;
						border: 1px solid color-mix(in srgb, var(--color-text) 8%, transparent);
						border-radius: 6px;
						background: color-mix(in srgb, var(--color-text) 5%, transparent);

						> code {
							font-family: ui-monospace, 'Cascadia Code', monospace;
							font-size: 0.8125rem;
							overflow-wrap: anywhere;
							user-select: all;
							-webkit-user-select: all;
						}
					}
				}
			}
		`
	}

	protected override get template() {
		return html`
			<mitra-dialog heading=${t('Signing secret')} primaryButtonText=${t('Done')} primaryOnEnter>
				<p>${t('Your webhook can check each request against this secret. Copy it now: it is shown only once.')}</p>
				<div class="secret">
					<code>${this.parameters.secret}</code>
					<mitra-icon-button size="small" icon=${this.copied ? 'check' : 'copy'} label=${t('Copy the secret')} @click=${() => this.copy()}></mitra-icon-button>
				</div>
				<a href=${docsPage('webhooks')} target="_blank" rel="noreferrer">${t('How to check a signature')}</a>
			</mitra-dialog>
		`
	}

	protected override primaryAction() {
		return undefined
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-dialog-webhook-secret': DialogWebhookSecret
	}
}
