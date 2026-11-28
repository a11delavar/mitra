import { Component, component, css, event, html, ifDefined, property, type HTMLTemplateResult, type PropertyValues } from '@a11d/lit'
import { focusRing, reorderLift } from '#design'
import { DialogSourceMigration } from '#features/migration/client/DialogSourceMigration.js'
import { Color } from '../Color.js'
import type { Source } from '../Source.js'
import { PageState } from '#infrastructure/http/PageState.js'
import { Calendars } from './Calendars.js'
import { DialogSourceDeletion } from './DialogSourceDeletion.js'
import { sidebarActions } from './sidebarActions.css.js'

/** A calendar's row in the sidebar: its marker, its name and its actions. It knows only its calendar, and asks `Calendars` the rest. */
@component('mitra-sidebar-source')
export class SidebarSource extends Component {
	/** Move up (-1) or down (1) among the rows it sits with, which only whatever lists them can do. */
	@event() readonly move!: EventDispatcher<-1 | 1>

	@property({ type: Object }) source!: Source
	/** Menu items of whatever lists it, after its moves. */
	@property({ type: Object }) menu?: HTMLTemplateResult
	@property({ type: Boolean }) first = false
	@property({ type: Boolean }) last = false

	protected override createRenderRoot() { return this }

	readonly pageState = new PageState(this)

	protected override updated(changed: PropertyValues<this>) {
		super.updated(changed)
		this.toggleAttribute('data-hidden', this.source.hidden)
	}

	static override get styles() {
		return css`
			mitra-sidebar-source {
				grid-column: 1 / -1;
				display: grid;
				grid-template-columns: subgrid;
				align-items: center;
				min-height: 1.75rem;
				border-radius: calc(var(--border-radius) * 1.5);
				/* The whole row is its own drag handle: a mouse drag must never start a text selection, and the
				   grab cursor is the affordance; its own controls keep their pointer cursors, and the name
				   restores text behaviour while it is renamed. */
				cursor: grab;
				user-select: none;

				&:hover {
					background-color: color-mix(in srgb, var(--color-text) 6%, transparent);
				}

				${sidebarActions};

				/* A hidden calendar recedes and keeps its eye showing, so it can be brought back. The eye is the
				   LAST action for exactly that reason: the only one left on an unhovered row, anywhere else
				   would leave it floating short of the trailing edge. */
				&[data-hidden] {
					.marker { opacity: 0.4; }
					.name { color: var(--color-text-muted); }
				}

				/* The marker's look is the source icon's own. Clicking it makes the calendar the default for new entries. */
				.marker {
					/* all: unset resets grid-column too, so the placement comes after it. */
					all: unset;
					grid-column: 2;
					display: inline-flex;
					border-radius: calc(var(--border-radius) * 1.5);
					cursor: pointer;
					${focusRing};

					/* A calendar new entries cannot go to is no default to choose: its marker is only its look. */
					&:disabled {
						cursor: inherit;
					}
				}

				.name {
					grid-column: 3;
					font-size: 0.8125rem;
					color: var(--color-text);
				}

				/* Its menu opens past the whole cluster of actions rather than over the eye. */
				.actions {
					anchor-name: --source-actions;
					anchor-scope: --source-actions;

					mitra-menu:not([slot=submenu]) {
						position-anchor: --source-actions;
					}
				}

				.color-row {
					display: flex;
					align-items: center;
					gap: 0.5rem;
					padding: 0.25rem 0.625rem;

					> mitra-icon {
						font-size: 1rem;
					}
				}

				/* After the hover rule, so the backing wins over its hover chip while it is carried. */
				${reorderLift};
			}
		`
	}

	private get defaultHint() {
		if (this.source.importing) {
			return t('Importing entries…')
		}
		if (!this.source.writable) {
			return undefined
		}
		if (!Calendars.isDefault(this.source)) {
			return t('Set as the default for new entries')
		}
		return Calendars.isChosenDefault(this.source)
			? t('Default for new entries. Click to unset')
			: t('Default for new entries, as the first one shown')
	}

	private async recolor(color: Color | undefined, menu: HTMLElement) {
		if (color) {
			await Calendars.recolor(this.source, color)
		}
		menu.hidePopover()
	}

	protected override get template() {
		const { source } = this
		return html`
			<button class="marker" title=${ifDefined(this.defaultHint)} ?disabled=${!source.writable} @click=${() => Calendars.toggleDefault(source)}>
				<mitra-source-icon .source=${source} ?selected=${Calendars.isDefault(source)}></mitra-source-icon>
			</button>
			<mitra-sidebar-name class="name" .value=${source.name} ?editing=${Calendars.isRenaming(source)}
				@editingChange=${(e: CustomEvent<boolean>) => e.detail ? Calendars.startRenaming(source) : Calendars.stopRenaming(source)}
				@change=${(e: CustomEvent<string>) => e.detail && Calendars.rename(source, e.detail)}
			></mitra-sidebar-name>
			<div class="actions">
				<mitra-popover-container>
					<mitra-icon-button size="small" icon="more-horizontal" label=${t('Calendar options')}></mitra-icon-button>
					<mitra-menu slot="popover">
						<mitra-menu-item icon="text-cursor-input" @click=${() => Calendars.startRenaming(source)}>${t('Rename')}</mitra-menu-item>
						<div class="color-row">
							<mitra-icon icon="palette"></mitra-icon>
							<mitra-color-picker .palette=${Color.palette.map(String)} .value=${source.color?.value}
								@change=${(e: CustomEvent<string | undefined>) => this.recolor(Color.parse(e.detail), (e.currentTarget as HTMLElement).closest('mitra-menu')!)}
							></mitra-color-picker>
						</div>
						${Calendars.canRestoreVisibility ? html`
							<mitra-menu-item icon="eye" @click=${() => Calendars.toggleSolo(source)}>${t('Show previously visible calendars')}</mitra-menu-item>
						` : html`
							<mitra-menu-item icon="scan-eye" ?disabled=${Calendars.showsOnly(source)} @click=${() => Calendars.toggleSolo(source)}>${t('Only show this calendar')}</mitra-menu-item>
						`}
						<mitra-menu-item icon="activity" @click=${() => Calendars.setRoutinesDisabled(source, !source.routinesDisabled)}>${source.routinesDisabled ? t('Show its routines') : t('Hide its routines')}</mitra-menu-item>
						<mitra-menu-item icon="arrow-up" ?disabled=${this.first} @click=${() => this.move.dispatch(-1)}>${t('Move up')}</mitra-menu-item>
						<mitra-menu-item icon="arrow-down" ?disabled=${this.last} @click=${() => this.move.dispatch(1)}>${t('Move down')}</mitra-menu-item>
						${this.menu ?? html.nothing}
						${!Calendars.canCopyEntriesOut(source) ? html.nothing : html`
							<mitra-menu-item icon="folder-input"
								title=${Calendars.canMoveEntriesOut(source) ? t('Move or copy every entry into another calendar') : t('Copy every entry into another calendar')}
								@click=${() => new DialogSourceMigration({ source }).confirm()}
							>${Calendars.canMoveEntriesOut(source) ? t('Move entries to…') : t('Copy entries to…')}</mitra-menu-item>
						`}
						${!source.capabilities.sources.delete ? html.nothing : html`
							<mitra-menu-item icon="trash-2" variant="danger" title=${t('Delete this calendar and every entry in it')}
								@click=${() => DialogSourceDeletion.confirmAndDelete(source)}>${t('Delete calendar')}</mitra-menu-item>
						`}
					</mitra-menu>
				</mitra-popover-container>
				<mitra-icon-button size="small"
					class="eye-icon"
					icon=${source.hidden ? 'eye-off' : 'eye'}
					label=${`${source.hidden ? t('Show calendar') : t('Hide calendar')}\n${Calendars.canRestoreVisibility ? t('Alt+click to show the previously visible ones') : t('Alt+click to show only this one')}`}
					@click=${(e: MouseEvent) => e.altKey ? Calendars.toggleSolo(source) : Calendars.setHidden(source, !source.hidden)}
				></mitra-icon-button>
			</div>
		`
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-sidebar-source': SidebarSource
	}
}
