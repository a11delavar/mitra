import { Component, component, css, event, html, property, type PropertyValues } from '@a11d/lit'
import { ReorderabilityController } from '@3mo/reorderability'
import { reorderGlide, reorderLift } from '#design'
import { PageState } from '#infrastructure/http/PageState.js'
import type { Source } from '../Source.js'
import type { CalendarGroup } from './CalendarGroup.js'
import { Calendars } from './Calendars.js'
import { sidebarActions } from './sidebarActions.css.js'

/** A heading, where its group has one, and the calendars under it: one of the groups a `CalendarGrouping` makes, which says what its heading is called and can do. */
@component('mitra-sidebar-group')
export class SidebarGroup extends Component {
	/** Move up (-1) or down (1) among the groups, which only whatever lists them can do. */
	@event() readonly move!: EventDispatcher<-1 | 1>

	@property({ type: Object }) group!: CalendarGroup
	@property({ type: Boolean }) first = false
	@property({ type: Boolean }) last = false
	/**
	 * Drags calendars between the groups where its group takes others' (`accept`), counting every heading and calendar of
	 * the list in `rows`, so a drop tells the group by the heading above. Otherwise it drags its own among each other.
	 */
	@property({ type: Object }) regrouping?: ReorderabilityController
	@property({ type: Array }) rows: ReadonlyArray<CalendarGroup | Source> = []

	private get regroups() {
		return this.group.accept ? this.regrouping : undefined
	}

	private readonly sourcesReorder = new ReorderabilityController(this, {
		handleReorder: (from, to) => this.moveSource(from, to),
	})

	protected override createRenderRoot() { return this }

	// A group without a heading and without calendars (no calendar left ungrouped) takes no row.
	protected override updated(changed: PropertyValues<this>) {
		super.updated(changed)
		this.hidden = this.group.heading === undefined && !this.group.sources.length
	}

	readonly pageState = new PageState(this)

	static override get styles() {
		return css`
			/* Hands the sidebar's columns on to its heading and its rows, unchanged. */
			mitra-sidebar-group {
				grid-column: 1 / -1;
				display: grid;
				grid-template-columns: subgrid;
				align-items: center;
				row-gap: var(--sidebar-row-gap);
				/* Seen only while a drag carries it on its backing. */
				border-radius: calc(var(--border-radius) * 1.5);

				&[hidden] {
					display: none;
				}

				> header, > .sources {
					grid-column: 1 / -1;
					display: grid;
					grid-template-columns: subgrid;
					align-items: center;
				}

				> .sources {
					row-gap: var(--sidebar-row-gap);
				}

				/* A drag between groups moves headings and rows aside alike, and counts on one gap between them all. So a heading
				   wears the space around it as padding: above it the gap between the groups, reaching into it without its group
				   growing by it, and below it the gap to its own calendars, kept at 0.4 of that so the two change together. */
				> header {
					margin-block-start: calc(var(--sidebar-row-gap) - var(--sidebar-group-gap));
					padding-block: calc(var(--sidebar-group-gap) - var(--sidebar-row-gap)) calc(var(--sidebar-group-gap) * 0.4 - var(--sidebar-row-gap));
				}

				${reorderGlide('> .sources > mitra-sidebar-source')};

				/* Its title is the drag handle of a group that moves, hence the grab cursor and no text selection there. */
				> header {
					font-size: 0.75rem;
					font-weight: 600;
					color: var(--color-text-muted);

					.title {
						grid-column: 2 / 4;
						user-select: none;
					}

					&[data-movable] .title {
						cursor: grab;
					}

					${sidebarActions};
				}

				${reorderLift};
			}
		`
	}

	/** Whether every calendar under it is hidden, which turns its eye into the way back. */
	private get hidesEvery() {
		const { sources } = this.group
		return sources.length > 0 && sources.every(source => source.hidden)
	}

	private moveSource(from: number, to: number) {
		const ids = this.group.sources.map(source => source.id)
		void Calendars.reorderSources(ids.toSpliced(from, 1).toSpliced(to, 0, ids[from]!))
	}

	protected override get template() {
		return html`
			${this.headingTemplate}
			${!this.group.sources.length ? html.nothing : html`
				<div class="sources">
					${this.group.sources.map((source, index, sources) => html`
						<mitra-sidebar-source .source=${source} .menu=${this.group.menuOf(source)}
							?first=${index === 0} ?last=${index === sources.length - 1}
							@move=${(e: CustomEvent<-1 | 1>) => this.moveSource(index, index + e.detail)}
							${this.regroups?.item({ index: this.rows.indexOf(source) }) ?? this.sourcesReorder.item({ index })}
						></mitra-sidebar-source>
					`)}
				</div>
			`}
		`
	}

	private get headingTemplate() {
		const { group } = this
		return group.heading === undefined ? html.nothing : html`
			<header ?data-hidden=${this.hidesEvery} ?data-movable=${group.movable} ${this.regroups?.item({ index: this.rows.indexOf(group), handle: ':not(*)' }) ?? html.nothing}>
				${!group.rename ? html`<span class="title">${group.heading}</span>` : html`
					<mitra-sidebar-name class="title" .value=${group.heading} ?editing=${Calendars.isRenaming(group)}
						@editingChange=${(e: CustomEvent<boolean>) => e.detail ? Calendars.startRenaming(group) : Calendars.stopRenaming(group)}
						@change=${(e: CustomEvent<string>) => group.rename!(e.detail)}
					></mitra-sidebar-name>
				`}
				<span class="actions">
					${this.menuTemplate}
					${!group.sources.length ? html.nothing : html`
						<mitra-icon-button size="small"
							class="eye-icon"
							icon=${this.hidesEvery ? 'eye-off' : 'eye'}
							label=${this.hidesEvery ? t('Show all calendars') : t('Hide all calendars')}
							@click=${() => Calendars.setAllHidden(group.sources, !this.hidesEvery)}
						></mitra-icon-button>
					`}
				</span>
			</header>
		`
	}

	/** Its heading's menu: Rename where it takes a name, the moves where it has a place of its own, then what is the group's alone. */
	private get menuTemplate() {
		const { group } = this
		return !group.rename && !group.movable && !group.menu ? html.nothing : html`
			<mitra-popover-container>
				<mitra-icon-button size="small" icon="more-horizontal" label=${group.menuLabel}></mitra-icon-button>
				<mitra-menu slot="popover">
					${!group.rename ? html.nothing : html`
						<mitra-menu-item icon="text-cursor-input" @click=${() => Calendars.startRenaming(group)}>${t('Rename')}</mitra-menu-item>
					`}
					${!group.movable ? html.nothing : html`
						<mitra-menu-item icon="arrow-up" ?disabled=${this.first} @click=${() => this.move.dispatch(-1)}>${t('Move up')}</mitra-menu-item>
						<mitra-menu-item icon="arrow-down" ?disabled=${this.last} @click=${() => this.move.dispatch(1)}>${t('Move down')}</mitra-menu-item>
					`}
					${group.menu ?? html.nothing}
				</mitra-menu>
			</mitra-popover-container>
		`
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-sidebar-group': SidebarGroup
	}
}
