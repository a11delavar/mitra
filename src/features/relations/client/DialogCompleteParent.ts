import { component, html, css } from '@a11d/lit'
import { DialogComponent } from '@a11d/lit-application'
import { type Entry, EntryStatus, EntryType } from '#features/entries'

/**
 * Prompts whether to mark completed parent tasks when their final subtasks finish, as two cards: done, or kept open,
 * which dismissing also answers. Multi-level chains are batched into a single prompt. `parents` is ordered deepest-first.
 */
@component('mitra-dialog-complete-parent')
export class DialogCompleteParent extends DialogComponent<{ readonly parents: ReadonlyArray<Entry> }, boolean | undefined> {
	protected override createRenderRoot() { return this }

	protected override cancellationAction() {
		return undefined
	}

	static override get styles() {
		return css`
			mitra-dialog-complete-parent {
				p {
					margin: 0;
					font-size: 0.875rem;
					color: var(--color-text);
					text-wrap: pretty;
				}
			}
		`
	}

	private get nearest() { return this.parameters.parents[0]! }
	private get above() { return this.parameters.parents.length - 1 }

	protected override get template() {
		const above = this.above
		return html`
			<mitra-dialog heading=${t('All subtasks done')}>
				<p>${above
					? t('Every subtask of "${heading}" is done, which completes ${count:pluralityNumber} more tasks above it. Mark them all as done?', { heading: this.nearest.heading, count: above })
					: t('Every subtask of "${heading}" is done. Mark it as done too?', { heading: this.nearest.heading })
					}</p>
				<mitra-choices>
					<mitra-choice autofocus icon=${EntryStatus.Done.iconFor(EntryType.Task)} @click=${() => this.close(true)}>${above ? t('Mark all as done') : t('Mark as done')}</mitra-choice>
					<mitra-choice icon=${EntryStatus.ToDo.iconFor(EntryType.Task)} @click=${() => this.close(false)}>${above ? t('Keep them open') : t('Keep it open')}</mitra-choice>
				</mitra-choices>
			</mitra-dialog>
		`
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-dialog-complete-parent': DialogCompleteParent
	}
}
