import { component, html, css, state, query, repeat, type PropertyValues, ifDefined, bind } from '@a11d/lit'
import { DialogComponent } from '@a11d/lit-application'
import { activated, selected, focusRing } from '#design'
import { PageState } from '#infrastructure/http/PageState.js'
import { deviceStorage, settings, settingsPage, settingsPages, type Setting, type SettingsPageId } from './Setting.js'
import { type SettingRow } from './SettingRow.js'

export interface SettingsParameters {
	/** Open on a specific setting row. */
	readonly focus?: Setting<unknown>
	readonly page?: string
	readonly pageChange?: (page: SettingsPageId) => void
}

@component('mitra-dialog-settings')
export class DialogSettings extends DialogComponent<SettingsParameters> {
	/**
	 * Morphs a change a setting makes to its own size: a view transition scoped to the page's rows, so the row grows or
	 * shrinks and those below slide along, while an item its list adds or removes fades in or out. Where the browser has
	 * no scoped transitions, or motion is reduced, the change just happens.
	 */
	static transition(from: Element, update: () => Promise<void>) {
		const scope = from.closest<HTMLElement>('mitra-dialog-settings .rows')
		if (!scope?.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
			return update()
		}
		const transition = scope.startViewTransition({ types: ['settings-change'], update })
		transition.ready.catch(() => void 0)
		transition.finished.catch(() => void 0)
		return transition.updateCallbackDone
	}

	@state() private page: SettingsPageId = DialogSettings.lastPage
	@state() query = ''
	/** Single-pane drilldown state for narrow viewports. */
	@state() private drilled = false

	readonly store = new PageState(this)

	@query('mitra-setting-row[focused]') private readonly focusedRow?: SettingRow

	private static readonly keptPage = deviceStorage<SettingsPageId>('Mitra.Settings.Page')

	static get lastPage(): SettingsPageId {
		return DialogSettings.pageOf(DialogSettings.keptPage.read()) ?? 'general'
	}

	static pageOf(value: string | undefined) {
		return settingsPages.find(page => page === value)
	}

	protected override createRenderRoot() { return this }

	protected override connected() {
		const page = this.parameters.focus?.page ?? DialogSettings.pageOf(this.parameters.page)
		if (page) {
			this.page = page
			this.drilled = true
		}
		this.parameters.pageChange?.(this.page)
	}

	protected override firstUpdated(props: PropertyValues) {
		super.firstUpdated(props)
		this.focusedRow?.scrollIntoView({ block: 'center' })
	}

	private setPage(page: SettingsPageId) {
		this.page = page
		this.drilled = true
		DialogSettings.keptPage.write(page)
		this.parameters.pageChange?.(page)
	}

	private get available() {
		return settings().filter(setting => setting.applies)
	}

	private settingsOf(page: SettingsPageId) {
		return this.available.filter(setting => setting.page === page)
	}

	private get pages() {
		return settingsPages.filter(page => this.settingsOf(page).length)
	}

	private get searching() {
		return !!this.query.trim()
	}

	private get results() {
		return this.pages
			.map(page => ({ page, settings: this.settingsOf(page).filter(setting => setting.matches(this.query)) }))
			.filter(group => group.settings.length)
	}

	private handleSearchKeyDown(e: KeyboardEvent) {
		if (e.key === 'Escape' && this.searching) {
			e.preventDefault()
			e.stopPropagation()
			this.query = ''
		}
	}

	static override get styles() {
		return css`
			mitra-dialog-settings {
				--mitra-dialog-width: min(58rem, 92vw);
				--settings-padding: 1.25rem;
				--mitra-dialog-header-inset: 0.5rem;
				--settings-height: min(40rem, 85dvh);

				mitra-dialog::part(dialog) {
					padding: 0;
					overflow: clip;
				}

				.panels {
					container: settings / inline-size;
					display: grid;
					grid-template-columns: 14rem minmax(0, 1fr);
					block-size: var(--settings-height);
				}

				.pages {
					display: flex;
					flex-direction: column;
					min-block-size: 0;
					/* Unfilled: the setting cards carry the contrast, so the rail and the page are one ground. */
					background: var(--mitra-dialog-page);
					border-inline-end: 1px solid color-mix(in srgb, var(--color-text) 10%, transparent);
					padding: 0.625rem 0.375rem;

					/* As far from the rail's edges as the pages' rows, which their list's inline padding sets in. */
					> .search {
						margin-inline: 0.25rem;
						margin-block-end: 0.625rem;
					}

					> nav {
						display: flex;
						flex-direction: column;
						gap: 1px;
						overflow-y: auto;
						padding-inline: 0.25rem;
						scrollbar-width: thin;
						scrollbar-color: color-mix(in srgb, var(--color-text) 15%, transparent) transparent;

						> .page[data-instance] {
							margin-block-start: auto;
							padding-block-start: 0.5rem;
							border-block-start: var(--border);
							border-radius: 0;
						}
					}

					.page {
						all: unset;
						box-sizing: border-box;
						display: flex;
						align-items: center;
						gap: 0.625rem;
						padding: 0.5rem 0.625rem;
						border-radius: calc(var(--border-radius) * 1.5);
						font-size: 0.875rem;
						color: color-mix(in srgb, var(--color-text) 80%, transparent);
						cursor: pointer;

						&[hidden] {
							display: none;
						}

						mitra-icon {
							font-size: 1.0625rem;
							color: var(--color-text-muted);
						}

						&:hover {
							${activated};
							color: var(--color-text);
						}

						&[aria-current] {
							${selected};

							mitra-icon {
								color: inherit;
							}
						}

						${focusRing};
					}
				}

				.content {
					display: flex;
					flex-direction: column;
					min-block-size: 0;
					overflow-y: auto;
					overscroll-behavior: contain;
					background: var(--mitra-dialog-page);
					padding-inline: var(--settings-padding);
					padding-block-end: var(--settings-padding);
					scrollbar-width: thin;
					scrollbar-color: color-mix(in srgb, var(--color-text) 15%, transparent) transparent;

					> header {
						display: flex;
						align-items: center;
						gap: 0.5rem;
						position: sticky;
						inset-block-start: 0;
						/* Positioned header sits over rows without explicit z-index to avoid clashing with close button */
						background: var(--mitra-dialog-page);
						padding-block: 1rem 0.875rem;
						padding-inline-end: 2rem;

						h3 {
							margin: 0;
							font-size: 1rem;
							font-weight: 650;
							letter-spacing: -0.01em;
						}

						.back {
							display: none;
						}
					}

					.group {
						padding-block: 0.75rem 0.25rem;
						font-size: 0.75rem;
						font-weight: 600;
						color: var(--color-text-muted);

						&:first-of-type {
							padding-block-start: 0;
						}
					}

					.empty {
						padding-block: 2rem;
						text-align: center;
						font-size: 0.8125rem;
						color: var(--color-text-muted);
					}
				}

				.rows {
					display: flex;
					flex-direction: column;
					gap: 0.625rem;

					/* Named only while a setting changes its size (DialogSettings.transition), each row and each item a row lists by itself. */
					&:active-view-transition-type(settings-change) {
						> mitra-setting-row {
							view-transition-name: match-element;
							view-transition-class: setting-row;
						}

						ul > li {
							view-transition-name: match-element;
							view-transition-class: setting-item;
							view-transition-group: nearest;
						}
					}

					/* A row growing reveals what it gained from its top down, rather than painting past its own edge. */
					&::view-transition-group(*.setting-row) {
						overflow: clip;
					}

					/* An item leaving is gone before the others slide over its place, and one arriving shows once they have made room. */
					&::view-transition-old(*.setting-item):only-child {
						animation-duration: 0.1s;
					}

					&::view-transition-new(*.setting-item):only-child {
						animation-delay: 0.15s;
						animation-duration: 0.1s;
						animation-fill-mode: both;
					}
				}

				@container settings (max-width: 40rem) {
					.pages, .content {
						grid-column: 1 / -1;
					}

					.pages {
						border-inline-end: none;

						> .search {
							margin-inline-end: 2.25rem;
						}
					}

					.panels:not([data-drilled]) .content,
					.panels[data-drilled] .pages {
						display: none;
					}

					.content > header .back {
						display: inline-flex;
					}
				}
			}
		`
	}

	protected override get template() {
		return html`
			<mitra-dialog heading=''>
				<div class="panels" ?data-drilled=${this.drilled || this.searching}>
					${this.railTemplate}
					<div class="content">${this.searching ? this.resultsTemplate : this.pageTemplate}</div>
				</div>
			</mitra-dialog>
		`
	}

	private get railTemplate() {
		return html`
			<div class="pages">
				<mitra-search-field class="search" autofocus placeholder=${t('Search settings…')}
					${bind(this, 'query')}
					@keydown=${(e: KeyboardEvent) => this.handleSearchKeyDown(e)}
				></mitra-search-field>
				<nav>
					${this.pages.map(page => {
						const { title, icon } = settingsPage(page)
						return html`
							<button class="page" ?data-instance=${page === 'administration'}
								aria-current=${ifDefined(!this.searching && page === this.page ? 'page' : undefined)}
								@click=${() => this.setPage(page)}
							>
								<mitra-icon icon=${icon}></mitra-icon>
								${title}
							</button>
						`
					})}
				</nav>
			</div>
		`
	}

	private get pageTemplate() {
		return html`
			<header>
				<mitra-icon-button class="back" icon="arrow-left" label=${t('Back')}
					@click=${() => this.drilled = false}></mitra-icon-button>
				<h3>${settingsPage(this.page).title}</h3>
			</header>
			${this.sectionsOf(this.settingsOf(this.page)).map(({ section, settings }) => html`
				${!section ? html.nothing : html`<div class="group">${section}</div>`}
				${this.rowsTemplate(settings)}
			`)}
		`
	}

	/** The page's own rows first, then each subsection in the order its first setting registered. */
	private sectionsOf(settings: ReadonlyArray<Setting<unknown>>) {
		const sections = [undefined, ...new Set(settings.map(setting => setting.section).filter(Boolean))]
		return sections
			.map(section => ({ section, settings: settings.filter(setting => setting.section === section) }))
			.filter(group => group.settings.length)
	}

	private get resultsTemplate() {
		const results = this.results
		return html`
			<header>
				<mitra-icon-button class="back" icon="arrow-left" label=${t('Back')}
					@click=${() => this.query = ''}></mitra-icon-button>
				<h3>${t('Settings')}</h3>
			</header>
			${!results.length ? html`<div class="empty">${t('No matches')}</div>` : results.map(group => html`
				${this.sectionsOf(group.settings).map(({ section, settings }) => html`
					<div class="group">${!section ? settingsPage(group.page).title : `${settingsPage(group.page).title} · ${section}`}</div>
					${this.rowsTemplate(settings)}
				`)}
			`)}
		`
	}

	private rowsTemplate(settings: ReadonlyArray<Setting<unknown>>) {
		return html`
			<div class="rows">
				${repeat(settings, setting => setting.constructor.name, setting => html`
					<mitra-setting-row .setting=${setting} ?focused=${setting === this.parameters.focus}></mitra-setting-row>
				`)}
			</div>
		`
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-dialog-settings': DialogSettings
	}
}
