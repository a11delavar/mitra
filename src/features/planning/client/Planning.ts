import { Component, component, html, css, repeat, unsafeCSS, eventListener } from '@a11d/lit'
import { ReorderabilityController, ReorderabilityState } from '@3mo/reorderability'
import { reorderGlide } from '#design'
import { EntryType, Entry, EntryRank } from '#features/entries'
import { Calendars } from '#features/sources/client/Calendars.js'
import { EntryStore } from '#features/entries/client/EntryStore.js'
import { EntryEditorIntent } from '#features/entries/client/EntryEditorIntent.js'
import { EntrySegments } from '#features/entries/client/EntrySegments.js'
import { EntryGestureController } from '#features/entries/client/gestures/EntryGestureController.js'
import type { EntryOccurrence } from '#features/recurrence'
import type { EntrySegmentComponent } from '#features/entries/client/EventSegment.js'

/**
 * The lists of tasks awaiting a decision: the ones whose day has passed, and the open ones that never got a day,
 * split by whether they can be given one now or wait for a task before them to get its own. None is bounded by the window the calendar is showing.
 */
@component('mitra-planning')
export class Planning extends Component {
	readonly store = new EntryStore(this)
	/** One per list, each keeping its own order: a task moves between them only as a task before it gets or loses a date. */
	private readonly reorders = {
		ready: new ReorderabilityController(this, { handleReorder: (from, to) => Planning.commitReorder(Planning.ready, from, to) }),
		waiting: new ReorderabilityController(this, { handleReorder: (from, to) => Planning.commitReorder(Planning.waiting, from, to) }),
	}

	/** The unscheduled chip a reorder has hold of, so the gesture can carry on as a scheduling drag. */
	private held?: { occurrence: EntryOccurrence, list: keyof Planning['reorders'], bounds: DOMRect }

	/**
	 * Open tasks whose day has gone by, most overdue first. A drag's ghost belongs to the grid it is
	 * being dropped on: nothing is dropped into this list, so a preview that happens to be overdue
	 * too would only read as a second copy of the entry already here.
	 */
	static get overdue(): ReadonlyArray<EntryOccurrence> {
		return EntryStore.shown
			.filter(occurrence => occurrence.overdue && !EntryStore.pending.previewing(occurrence.entry))
			.sort((a, b) => a.lastDay!.valueOf() - b.lastDay!.valueOf())
	}

	/** Visible open unscheduled tasks matching current lens filters, in the manual order, with tasks not placed yet after the
	 * placed ones, the soonest due first, then by title. A finished one needs no planning. A task not saved yet comes last,
	 * beside the button that added it: ordered by what is typed into it, its row would move under the editor, which a move closes. */
	static get unscheduled(): ReadonlyArray<EntryOccurrence> {
		return EntryStore.shown
			.filter(occurrence => !occurrence.scheduled && occurrence.entry.open)
			.sort((a, b) => Number(!a.entry.persisted) - Number(!b.entry.persisted)
				|| EntryRank.compare(a.entry.rank, b.entry.rank)
				|| (a.due?.valueOf() ?? Infinity) - (b.due?.valueOf() ?? Infinity)
				|| (a.entry.heading || '').localeCompare(b.entry.heading || ''))
	}

	/** The unscheduled tasks ready to be planned: every task before them has a date, or needs none. */
	static get ready(): ReadonlyArray<EntryOccurrence> {
		return Planning.unscheduled.filter(occurrence => !Planning.isWaiting(occurrence))
	}

	/** The unscheduled tasks waiting for a task before them to be planned first, as each has to go after its end. */
	static get waiting(): ReadonlyArray<EntryOccurrence> {
		return Planning.unscheduled.filter(Planning.isWaiting)
	}

	/** A task not saved yet stays ready, so a predecessor added in its editor does not move its row out from under it. */
	private static isWaiting({ entry }: EntryOccurrence) {
		return entry.persisted && entry.hierarchy.unplannedPredecessors.length > 0
	}

	/** What the tab badge counts: everything the lists are asking the user to decide about. */
	static get pending() {
		return Planning.overdue.length + Planning.unscheduled.length
	}

	private static reorderable({ entry }: EntryOccurrence) {
		return entry.persisted
	}

	static get canAdd() {
		return !!Calendars.taskTarget
	}

	static add() {
		const source = Calendars.taskTarget
		if (!source) {
			return
		}
		const draft = source.draft({ type: EntryType.Task })
		EntryStore.pending.upsertDraft(draft)
		EntryEditorIntent.openDraft(draft)
	}

	private readonly handlePointerDown = (e: PointerEvent) => {
		if (e.button !== 0) {
			return
		}
		const target = e.target as HTMLElement
		if (target.closest('mitra-entry-details') || target.closest('mitra-entry-status')) {
			return
		}
		const segment = target.closest('mitra-entry-segment') as EntrySegmentComponent | null
		const occurrence = segment?.segment?.occurrence
		this.held = undefined
		if (!segment || !occurrence?.entry.persisted) {
			return
		}
		// Overdue tasks, and a list too short to reorder, go straight to scheduling.
		const section = (e.currentTarget as HTMLElement).closest('section')!
		const list = section.classList.contains('ready') ? 'ready' : section.classList.contains('waiting') ? 'waiting' : undefined
		if (list && Planning.reorderable(occurrence) && Planning[list].filter(Planning.reorderable).length >= 2) {
			this.held = { occurrence, list, bounds: section.getBoundingClientRect() }
			return
		}
		EntryGestureController.beginExternal(EntryStore.editable(occurrence), this, e)
	}

	/** `from` and `to` index into `occurrences`, the list reordered. */
	private static commitReorder(occurrences: ReadonlyArray<EntryOccurrence>, from: number, to: number) {
		const moved = occurrences[from]
		if (!moved || from === to) {
			return
		}
		const rest = occurrences.filter(occurrence => occurrence !== moved)
		const anchor = (occurrence: EntryOccurrence | undefined) => occurrence && Planning.reorderable(occurrence) ? occurrence.entry : undefined
		void EntryStore.reorder(occurrences.filter(Planning.reorderable).map(occurrence => occurrence.entry), moved.entry, anchor(rest[to - 1]), anchor(rest[to]))
	}

	/** How far (px) a reorder may stray outside the list before it becomes a scheduling drag. */
	private static readonly handOffSlack = 16

	@eventListener('pointermove')
	protected handlePointerMove(e: PointerEvent) {
		const held = this.held
		if (!held || !this.hasAttribute('data-reordering') || Planning.near(held.bounds, e)) {
			return
		}
		this.held = undefined
		this.reorders[held.list].abandon()
		EntryGestureController.beginExternal(EntryStore.editable(held.occurrence), this, e, { held: true })
	}

	private static near(bounds: DOMRect, e: PointerEvent) {
		const slack = Planning.handOffSlack
		return e.clientX >= bounds.left - slack && e.clientX <= bounds.right + slack
			&& e.clientY >= bounds.top - slack && e.clientY <= bounds.bottom + slack
	}

	/** Brings `entry`'s row into view once the list has it, so its editor has somewhere to open from. */
	async reveal(entry: Entry) {
		await this.updateComplete
		const row = [...this.querySelectorAll('mitra-entry-segment')].find(segment => segment.segment?.entry === entry || (entry.id !== undefined && segment.segment?.occurrence.key === entry.id))
		row?.scrollIntoView({ block: 'nearest' })
	}

	static override get styles() {
		return css`
			mitra-planning {
				display: flex;
				flex-direction: column;
				min-block-size: 0;
				gap: 1.25rem;

				/* Each list takes its rows, the last the rest of the column. The backlog never takes the whole
				   column: the lists below it are also the unschedule drop target, which has to stay worth aiming at. */
				> section:last-child {
					flex-grow: 1;
				}

				> .overdue {
					max-block-size: 50%;
				}

				> section {
					flex: 0 1 auto;
					display: flex;
					flex-direction: column;
					min-block-size: 0;
					gap: 0.5rem;
				}

				/* Child combinators throughout: an entry's editor opens inside these lists, with a header and rows of its own. */
				> section > header {
					display: flex;
					align-items: center;
					gap: 0.5rem;
					flex-shrink: 0;
					font-size: 0.75rem;
					font-weight: 600;
					color: var(--color-text-muted);

					> h2 {
						margin: 0;
						padding: 0;
						flex: 1;
						min-width: 0;
						font: inherit;
						white-space: nowrap;
						overflow: hidden;
						text-overflow: ellipsis;
					}

					> .count {
						font-variant-numeric: tabular-nums;
					}
				}

				> section > .entries {
					display: flex;
					flex-direction: column;
					gap: 0.25rem;
					overflow-y: auto;
					flex: 1;
					min-block-size: 0;

					> ul {
						list-style: none;
						margin: 0;
						padding: 0;
						display: flex;
						flex-direction: column;
						gap: 0.25rem;
					}

					> ul > li {
						flex-shrink: 0;
						display: flex;
					}

					> ul > li > mitra-entry-segment {
						inline-size: 100%;
						cursor: grab;
						padding-block: 0.25rem;
						container-type: inline-size;
					}

					> ul > li[data-reorderability=${unsafeCSS(ReorderabilityState.Dragging)}] {
						z-index: 5;

						> mitra-entry-segment {
							cursor: grabbing;
							box-shadow: 0 0.25rem 1rem rgba(0, 0, 0, 0.25);
						}
					}
				}

				${reorderGlide('> .unscheduled > .entries > ul > li')};

				> section > .empty {
					flex: 1;
					display: flex;
					flex-direction: column;
					align-items: center;
					justify-content: center;
					gap: 0.5rem;
					padding: 1.5rem 1rem;
					text-align: center;
					color: var(--color-text-muted);
					font-size: 0.8rem;
					line-height: 1.4;

					> mitra-icon {
						font-size: 1.5rem;
						opacity: 0.5;
					}
				}
			}
		`
	}

	protected override createRenderRoot() { return this }

	protected override get template() {
		const overdue = Planning.overdue
		const ready = Planning.ready
		const waiting = Planning.waiting
		return html`
			${!overdue.length ? html.nothing : html`
				<section class="overdue">
					${this.headerTemplate(t('Overdue'), overdue.length)}
					<div class="entries" @pointerdown=${this.handlePointerDown}>
						<ul>
							${repeat(overdue, occurrence => EntryStore.identityOf(occurrence), occurrence => html`
								<li>
									<mitra-entry-segment dated .segment=${EntrySegments.for(occurrence)[0]}></mitra-entry-segment>
								</li>
							`)}
						</ul>
					</div>
				</section>
			`}
			${ready.length || !waiting.length ? html`
				<section class="unscheduled ready">
					${this.headerTemplate(t('Ready'), ready.length)}
					${!ready.length ? html`
						<div class="empty">
							<mitra-icon icon="goal"></mitra-icon>
							<span>${t('Tasks without a date land here. Drag one onto the calendar to schedule it')}</span>
						</div>
					` : this.reorderableTemplate(ready, this.reorders.ready)}
				</section>
			` : html.nothing}
			${!waiting.length ? html.nothing : html`
				<section class="unscheduled waiting">
					${this.headerTemplate(t('Waiting'), waiting.length)}
					${this.reorderableTemplate(waiting, this.reorders.waiting)}
				</section>
			`}
		`
	}

	private reorderableTemplate(occurrences: ReadonlyArray<EntryOccurrence>, reorder: ReorderabilityController) {
		return html`
			<div class="entries" @pointerdown=${this.handlePointerDown}>
				<ul>
					${repeat(occurrences, occurrence => EntrySegments.for(occurrence)[0]!.id, (occurrence, index) => html`
						<li ${reorder.item({ index, disabled: !Planning.reorderable(occurrence) })}>
							<mitra-entry-segment dated .segment=${EntrySegments.for(occurrence)[0]}></mitra-entry-segment>
						</li>
					`)}
				</ul>
			</div>
		`
	}

	private headerTemplate(heading: string, count: number) {
		return html`
			<header @pointerdown=${(e: Event) => e.stopPropagation()}>
				<h2>${heading}</h2>
				${!count ? html.nothing : html`<span class="count">${count.format()}</span>`}
			</header>
		`
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-planning': Planning
	}
}
