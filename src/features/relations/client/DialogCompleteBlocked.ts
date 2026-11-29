import { component, html, css } from '@a11d/lit'
import { DialogComponent } from '@a11d/lit-application'
import { type Entry, EntryStatus, EntryType } from '#features/entries'

/** How to complete what is still blocked: with its blockers, regardless, or, of several, only those not blocked. */
export type BlockedCompletion = 'withBlockers' | 'anyway' | 'unblocked'

export type CompleteBlockedParameters =
	/** One task, named with the open tasks before it. */
	| { readonly entry: Entry, readonly blockers: ReadonlyArray<Entry> }
	/** Several, named by those of them that are blocked. */
	| { readonly blocked: ReadonlyArray<Entry> }

/**
 * Warns that a task being completed still waits for open ones, as Mitra lets plans go out of order but not by accident.
 * Dismissing it is the answer that completes nothing blocked.
 */
@component('mitra-dialog-complete-blocked')
export class DialogCompleteBlocked extends DialogComponent<CompleteBlockedParameters, BlockedCompletion | undefined> {
	protected override createRenderRoot() { return this }

	protected override cancellationAction() {
		return undefined
	}

	static override get styles() {
		return css`
			mitra-dialog-complete-blocked {
				p {
					margin: 0;
					font-size: 0.875rem;
					color: var(--color-text);
					text-wrap: pretty;
				}

				ul {
					list-style: none;
					margin: -0.5rem 0 0;
					padding: 0;
					display: flex;
					flex-direction: column;
					gap: 0.375rem;
					font-size: 0.875rem;

					li {
						display: flex;
						align-items: center;
						gap: 0.375rem;
						min-inline-size: 0;

						mitra-icon {
							font-size: 0.85rem;
						}

						span {
							flex: 1;
							min-inline-size: 0;
							white-space: nowrap;
							overflow: hidden;
							text-overflow: ellipsis;
						}
					}
				}
			}
		`
	}

	private entriesTemplate(entries: ReadonlyArray<Entry>) {
		return html`
			<ul>
				${entries.map(entry => html`
					<li>
						<mitra-icon icon=${entry.effectiveStatus.iconFor(EntryType.Task)} style=${entry.effectiveColor ? `color: ${entry.effectiveColor}` : ''}></mitra-icon>
						<span>${entry.heading || t('Untitled')}</span>
					</li>
				`)}
			</ul>
		`
	}

	private choice(answer: BlockedCompletion, icon: string, label: string, autofocus = false) {
		return html`<mitra-choice ?autofocus=${autofocus} icon=${icon} @click=${() => this.close(answer)}>${label}</mitra-choice>`
	}

	protected override get template() {
		const parameters = this.parameters
		const done = EntryStatus.Done.iconFor(EntryType.Task)
		return 'entry' in parameters ? html`
			<mitra-dialog heading=${t('Still blocked')}>
				<p>${t('"${heading}" waits for tasks that are still open:', { heading: parameters.entry.heading })}</p>
				${this.entriesTemplate(parameters.blockers)}
				<mitra-choices>
					${this.choice('withBlockers', 'list-checks', t('Mark all as done'), true)}
					${this.choice('anyway', done, t('Only this one'))}
				</mitra-choices>
			</mitra-dialog>
		` : html`
			<mitra-dialog heading=${t('Some are still blocked')}>
				<p>${t('${count:pluralityNumber} of the selected tasks wait for tasks that are still open:', { count: parameters.blocked.length })}</p>
				${this.entriesTemplate(parameters.blocked)}
				<mitra-choices>
					${this.choice('anyway', 'list-checks', t('Mark them all as done'), true)}
					${this.choice('unblocked', done, t('Skip the blocked ones'))}
				</mitra-choices>
			</mitra-dialog>
		`
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-dialog-complete-blocked': DialogCompleteBlocked
	}
}
