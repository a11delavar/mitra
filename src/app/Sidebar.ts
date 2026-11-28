import { Component, component, html, css, property, state, event, eventListener, ifDefined } from '@a11d/lit'
import { MediaQueryController } from '@3mo/media-query-observer'
import { ReorderabilityController } from '@3mo/reorderability'
import { focusRing, windowDragHandle, scrollbar, reorderGlide } from '#design'
import { DialogAbout } from '#features/about/client/DialogAbout.js'
import { EntryStore } from '#features/entries/client/EntryStore.js'
import type { Entry } from '#features/entries'
import { Planning } from '#features/planning/client/Planning.js'
import { RoutineStore } from '#features/routines/client/RoutineStore.js'
import '#features/routines/client/RoutinesTab.js'
import { deviceStorage } from '#features/settings/client/Setting.js'
import { CalendarGrouping } from '#features/sources/client/CalendarGrouping.js'
import { CalendarGroupingSetting } from '#features/sources/client/CalendarGroupingSetting.js'
// The groupings, in the order they are offered.
import '#integrations/client/IntegrationGrouping.js'
import '#features/sources/client/CustomGrouping.js'
import { DialogIntegration } from '#integrations/client/DialogIntegration.js'
import { session } from '#infrastructure/http/PageSession.js'
import { PageState } from '#infrastructure/http/PageState.js'
import { canInstall, promptInstall, onInstallAvailabilityChange } from './pwa.js'

type SidebarTab = 'calendars' | 'planning' | 'routines'

@component('mitra-sidebar')
export class Sidebar extends Component {
	@event() readonly openChange!: EventDispatcher<boolean>
	/** The calendar page owns opening it, so the URL can carry the page it lands on. */
	@event({ bubbles: true, composed: true }) readonly settingsClick!: EventDispatcher
	@property({ type: Boolean, reflect: true }) open = false

	private static readonly keptTab = deviceStorage<SidebarTab>('Mitra.SidebarTab')

	@state() private tab = Sidebar.keptTab.read() ?? 'calendars'

	readonly store = new EntryStore(this, { shows: () => this.planningCount })
	readonly routines = new RoutineStore(this)
	readonly pageState = new PageState(this)

	/** Drags the groups by their titles; each group drags its own calendars. */
	private readonly groupsReorder = new ReorderabilityController(this, {
		handleReorder: (from, to) => CalendarGroupingSetting.current.move(from, to),
	})

	/** Drags a calendar into another group where the grouping's groups take each other's: over every heading and calendar, the headings staying put. */
	private readonly regrouping = new ReorderabilityController(this, {
		handleReorder: (from, to) => CalendarGroupingSetting.current.drop(from, to),
	})

	private get planningCount() {
		return Planning.pending
	}

	private setTab(tab: SidebarTab) {
		this.tab = tab
		Sidebar.keptTab.write(tab)
	}

	// The routines' entries are fetched only while their tab is read.
	protected override willUpdate(changed: Map<PropertyKey, unknown>) {
		super.willUpdate?.(changed)
		if (changed.has('tab')) {
			RoutineStore.showing = this.tab === 'routines'
		}
	}

	/** Turns to the routines. */
	showRoutines() {
		this.setTab('routines')
	}

	/** Turns to the planning list and brings `entry`'s row into view there. */
	async showPlanning(entry: Entry) {
		this.setTab('planning')
		await this.updateComplete
		await this.querySelector('mitra-planning')?.reveal(entry)
	}

	private unsubscribeInstallAvailability?: () => void

	protected override connected() {
		super.connected()
		this.unsubscribeInstallAvailability = onInstallAvailabilityChange(() => this.requestUpdate())
	}

	protected override disconnected() {
		super.disconnected()
		this.unsubscribeInstallAvailability?.()
	}

	/** Re-check metadata on visibility change. */
	@eventListener({ target: document, type: 'visibilitychange' })
	protected async refreshMeta() {
		if (document.visibilityState === 'visible') {
			await session.refreshInstanceIfStale()
			this.requestUpdate()
		}
	}

	static override get styles() {
		return css`
			@property --sidebar-fade {
				syntax: '<length>';
				inherits: false;
				initial-value: 0px;
			}

			/* How far the list's bottom edge dissolves while there's more below it. Idle (and so absent)
			   whenever the list fits: a scroll() timeline on a non-scrollable box is inactive, which
			   leaves --sidebar-fade at its 0px initial value. */
			@keyframes sidebar-scroll-fade {
				from { --sidebar-fade: 1.25rem; }
				to { --sidebar-fade: 0px; }
			}

			mitra-sidebar {
				/* Only the three lengths that two distant rules must agree on live here. The source list's
				   columns are laid out by ONE grid the rows subscribe to (see .groups), not by an
				   arithmetic of per-element paddings. */
				--sidebar-width: 16rem;
				--sidebar-inset: 0.5rem;
				/* Source list column gap and row content inset, aligning headings across tabs. */
				--sidebar-gap: 0.5rem;
				/* The gaps of the source list: between its groups, and between any two rows of it, headings included. */
				--sidebar-group-gap: 0.625rem;
				--sidebar-row-gap: 0.125rem;

				--mitra-modal-sheet-size: var(--sidebar-width);

				display: flex;
				flex-direction: column;
				transition: margin-inline-start 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease;
				z-index: 1000;

				&:not([open]) {
					margin-inline-start: calc(-1 * var(--sidebar-width));
					opacity: 0;
					pointer-events: none;
				}

				/* A narrow screen has no column to spare: the nav is a sheet over the calendar (see the template). */
				@media (max-width: 800px) {
					display: contents;
				}

				/* Three regions: the brand row and the footer never move; only the integrations between
				   them scroll. The nav itself must not scroll, or the brand would ride away with it. */
				nav {
					display: flex;
					flex-direction: column;
					width: var(--sidebar-width);
					height: 100%;
					/* Mixed from the text colour, not --color-surface: surface is LIGHTER than the background
					   in light mode, so that border read as a bevel, or as nothing at all. */
					border-inline-end: 1px solid color-mix(in srgb, var(--color-text) 9%, transparent);
					padding: 1.5rem var(--sidebar-inset) var(--sidebar-inset);
					gap: 1rem;
					overflow: hidden;
					box-sizing: border-box;
					font-family: var(--font-family);
					background-color: transparent;

					@media (max-width: 800px) {
						flex: 1;
						min-block-size: 0;
						inline-size: auto;
						border-inline-end: none;
					}

					/* Window Controls Overlay (see PageCalendar's header): with the OS title bar gone, the
					   sidebar's dead space becomes the window-drag handle. On macOS the window buttons overlay
					   its top-leading corner, so the first row also drops below the button band. The clamp is
					   the band height where the buttons are actually on the leading side (titlebar-area-x ≈
					   their width) and collapses to 0 on Windows/Linux (x = 0), wasting no space there. */
					@media (display-mode: window-controls-overlay) {
						padding-top: calc(1.5rem + min(env(titlebar-area-x, 0px), env(titlebar-area-height, 0px)));

						/* The column carries the window; everything in it stays the app's (windowDrag.css.ts).
						   This is what keeps the tabs clickable and swipeable and the whole planning list live
						   and what keeps the NEXT thing added here live without anyone remembering to. */
						${windowDragHandle};

						/* The one part of the column that is inert on purpose: the brand mark carries the
						   window, so the logo moves it. Its version whisper does not: it stays live (see
						   .version), which is what keeps About reachable from a row that drags. */
						.brand, .brand :is(.mark, img, .name) {
							-webkit-app-region: drag;
						}
					}
				}

				/* The footer's one row: the person, then the icon buttons, which keep to the trailing end when nobody
				   signs in. Inset like the list above it, so the avatar and the last glyph keep its edges. */
				.account {
					display: flex;
					align-items: center;
					gap: 0.5rem;
					padding-inline: var(--sidebar-gap);

					mitra-avatar {
						--mitra-avatar-size: 2rem;
					}

					> mitra-icon-button:first-of-type {
						margin-inline-start: auto;
					}

					mitra-icon-button {
						color: var(--color-text-muted);
					}

					/* The menu holding the rare action keeps to itself until the card is reached for, the
					   same bargain a source row's ⋯ strikes with its eye. Focus and an open menu pin it, so
					   it never fades out from under itself. */
					.actions mitra-icon-button {
						opacity: 0;
						transition: opacity 0.15s ease;
					}

					&:hover .actions mitra-icon-button,
					&:focus-within .actions mitra-icon-button,
					&:has(mitra-menu:popover-open) .actions mitra-icon-button {
						opacity: 1;
					}

					.who {
						flex: 1;
						min-width: 0;

						.name {
							font-size: 0.8125rem;
							font-weight: 600;
							color: var(--color-text);
							white-space: nowrap;
							overflow: hidden;
							text-overflow: ellipsis;
						}

						.email {
							font-size: 0.75rem;
							color: color-mix(in srgb, var(--color-text) 65%, transparent);
							white-space: nowrap;
							overflow: hidden;
							text-overflow: ellipsis;
						}
					}
				}

				/* The brand row: the one place the app names itself (MITRA_NAME can rename it). The mark is
				   the favicons-generated PNG, so replacing assets/mitra.svg rebrands this too. The version
				   whisper rides at its end, ellipsized when it's a long git-describe string; clicking the
				   row opens the About dialog. Sized to the main header's row (0.75rem padding + content =
				   3.5rem) and pulled up against the nav's own padding, so logo and page title share a line. */
				.brand {
					all: unset;
					box-sizing: border-box;
					display: flex;
					align-items: center;
					gap: 0.625rem;
					height: 3.5rem;
					flex-shrink: 0;
					margin-top: -1.5rem;
					padding-inline: 0.5rem;
					cursor: pointer;
					border-radius: calc(var(--border-radius) * 1.5);

					/* The global button skin's hover/active box is far too loud for a brand mark. The only
					   affordance is the version whisper waking up. */
					&:not(:disabled) {
						&:hover, &:active {
							background: none;
							box-shadow: none;
						}

						&:hover .version .label {
							opacity: 1;
						}
					}

					img {
						width: 1.375rem;
						height: 1.375rem;
					}

					/* The update badge: a quiet accent dot on the mark's corner, with no text, no animation;
					   the row's title whispers what it means, the About dialog carries the detail. */
					.mark {
						position: relative;
						display: inline-flex;
						flex-shrink: 0;

						.dot {
							position: absolute;
							top: -2px;
							right: -3px;
							width: 6px;
							height: 6px;
							border-radius: 50%;
							background: var(--color-accent);
							/* ringed with the sidebar's background so it reads on the mark's own pixels */
							box-shadow: 0 0 0 2px var(--color-background);
						}
					}

					.name {
						font-size: 0.9375rem;
						font-weight: 600;
						color: var(--color-text);
						white-space: nowrap;
						overflow: hidden;
						text-overflow: ellipsis;
					}

					.version {
						margin-inline-start: auto;
						min-width: 0;
						flex-shrink: 10; /* the long describe strings give way before the name does */
						display: inline-flex;
						align-items: center;
						gap: 0.25rem;
						font-size: 0.625rem;
						letter-spacing: 0.02em;
						color: var(--color-text-muted);

						/* Dimmed on the text only, since the news dot inside must keep its full accent. */
						.label {
							overflow: hidden;
							white-space: nowrap;
							text-overflow: ellipsis;
							opacity: 0.7;
						}

						/* The news dot: the instance moved since this user last opened What's New. Quiet by
						   design: no toast, no auto-opened dialog; it goes out when What's New is opened
						   (About → What's New, or the palette command). */
						.news-dot {
							flex-shrink: 0;
							width: 6px;
							height: 6px;
							border-radius: 50%;
							background: var(--color-accent);
						}

						/* Under Window Controls Overlay the brand row drags the window, making this whisper
						   the row's only click-through to About. It is already live (the handle hands every
						   element back), so all it needs here is a real hit area and a hover affordance. */
						@media (display-mode: window-controls-overlay) {
							cursor: pointer;
							padding: 0.125rem 0.375rem;
							margin-inline-end: -0.375rem;
							border-radius: var(--border-radius);

							&:hover {
								background: color-mix(in srgb, var(--color-text) 8%, transparent);

								.label {
									opacity: 1;
								}
							}
						}
					}

					${focusRing};
				}

				/* The scrolling middle: takes whatever height the brand row and footer leave over.

				   It is also THE grid. One set of columns (marker | name | actions, between two zero-width
				   edge tracks) is declared here, and every account heading and every source row subscribes
				   to it through subgrid. A heading's ⋯ and a row's ⋯ then sit in the same track instead of
				   being talked into the same place by matching paddings. The edge tracks are what inset a
				   row's content from its own hover chip: padding cannot do that job here, because padding on
				   a subgrid item shifts its tracks off the parent's, the very misalignment this prevents.

				   The thumb rides the nav's own inline padding, clear of the content: the negative margin
				   lets the box reach the divider, scrollbar-gutter: stable reserves the thumb's lane whether
				   or not it is showing, and the padding left over is the exact complement of it. Without the
				   reserved gutter a classic scrollbar eats into the CONTENT box, so the whole list used to
				   jump inward by the thumb's width the moment one more source made it overflow. The lane is
				   sized here rather than left to scrollbar-width: thin, whose width is the UA's to pick (and
				   which draws stepper arrows on Windows). */
				/* The tabs take the column between the brand and the footer; each panel then gives its
				   list the height and pins its action to the foot. Without this the panels are only as
				   tall as their content and both buttons end up floating mid-column. */
				mitra-tabs {
					flex: 1;
					min-height: 0;
				}

				/* Every panel reaches the sidebar's edge and is padded back by its inset, so a list's thumb can ride that
				   edge inside its own panel. A list reaching past its panel instead widens the last one, and with it the
				   strip the tabs' position is read from. */
				mitra-tabs::part(panels) {
					margin-inline-end: calc(-1 * var(--sidebar-inset));
				}

				mitra-tab-panel {
					box-sizing: border-box;
					padding-inline-end: var(--sidebar-inset);
				}

				mitra-tab-panel > .groups,
				mitra-tab-panel > mitra-planning,
				mitra-tab-panel > mitra-routines {
					flex: 1;
					min-height: 0;
				}

				/* Planning's and the routines' headings, counts and cards share one edge on each side, the account
				   headings' gap in from the content. Their lists scroll as the source list does: the thumb rides the
				   sidebar's edge in a lane reserved whether or not it shows, so the cards never move by its width. */
				mitra-tab-panel > mitra-planning > section > header {
					padding-inline: var(--sidebar-gap);
				}

				mitra-tab-panel > mitra-planning > section > .entries,
				mitra-tab-panel > mitra-routines {
					margin-inline-end: calc(-1 * var(--sidebar-inset));
					${scrollbar};
					padding-inline: var(--sidebar-gap) calc(var(--sidebar-inset) - var(--scrollbar-width) + var(--sidebar-gap));
					scrollbar-gutter: stable;
				}

				mitra-tab-panel > .action {
					flex-shrink: 0;
					margin-block-start: 0.5rem;
				}

				.groups {
					flex: 1;
					min-height: 0;
					overflow-y: auto;
					display: grid;
					grid-template-columns: 0 auto 1fr auto 0;
					align-content: start;
					column-gap: var(--sidebar-gap);
					row-gap: var(--sidebar-group-gap);
					margin-inline-end: calc(-1 * var(--sidebar-inset));
					${scrollbar};
					padding-inline-end: calc(var(--sidebar-inset) - var(--scrollbar-width));
					scrollbar-gutter: stable;
					/* Dissolves the bottom edge while there's more list below, so a row is never sliced flat
					   against the footer. */
					mask-image: linear-gradient(to bottom, #000 calc(100% - var(--sidebar-fade)), transparent);
					animation: sidebar-scroll-fade linear both;
					animation-timeline: scroll(self);
					animation-range: calc(100% - 1.25rem) 100%;
				}

				/* What the whole list offers, in one row after it: where the person makes groups, a new one after the last, and in
				   the column every row keeps its actions in, the choice of a grouping. Both wait until the list is reached for, as
				   a row's actions do, or hold focus or an open menu; on touch they always show. */
				.list-options {
					grid-column: 1 / -1;
					display: grid;
					grid-template-columns: subgrid;
					align-items: center;
					min-block-size: 1.75rem;
					/* Where it always shows (touch), it keeps clear of the tab's action below it. */
					margin-block-end: 0.75rem;

					.new-group {
						all: unset;
						grid-column: 2 / 4;
						display: flex;
						align-items: center;
						gap: 0.25rem;
						justify-self: start;
						font-size: 0.75rem;
						font-weight: 600;
						color: var(--color-text-muted);
						cursor: pointer;
						border-radius: var(--border-radius);
						${focusRing};

						&:hover {
							color: var(--color-text);
						}
					}

					/* The container lays out as its contents, so the button itself takes the actions column. */
					mitra-icon-button {
						grid-column: 4;
						justify-self: end;
						color: var(--color-text-muted);
						margin-inline-end: calc(-1 * var(--mitra-glyph-inset));
					}

					:is(.new-group, mitra-icon-button) {
						transition: opacity 0.15s ease, color 0.15s ease;

						@media (hover: hover) {
							opacity: 0;

							.groups:is(:hover, :focus-within, :has(mitra-menu:popover-open)) & {
								opacity: 1;
							}
						}
					}
				}

				${reorderGlide('.groups > mitra-sidebar-group')};
				/* Between groups, the headings give way as the rows do. */
				${reorderGlide('.groups :is(mitra-sidebar-source, mitra-sidebar-group > header)')};

				/* The trailing icon buttons bleed their glyph inset back out, so it is the GLYPHS that land on the
				   trailing edge. Aligning the boxes instead leaves every icon a few pixels short of the text above. */
				.account .actions > mitra-icon-button:last-child, .account > mitra-icon-button:last-child {
					margin-inline-end: calc(-1 * var(--mitra-glyph-inset));
				}

				/* Pinned below the scroll region, always visible, however long the source list grows. One quiet row:
				   the person and their buttons under a line the column's full width, or, where nobody signs in, the
				   buttons alone, with nothing to set apart from the list above. */
				.footer {
					flex-shrink: 0;
					display: grid;
					align-items: center;
					margin-inline: calc(-1 * var(--sidebar-inset));
					/* 0.75rem below the row, the nav's own inset included. */
					padding: 0 var(--sidebar-inset) calc(0.75rem - var(--sidebar-inset));

					&:has(mitra-avatar) {
						min-block-size: 2.25rem;
						padding-block-start: 0.75rem;
						border-block-start: 1px solid color-mix(in srgb, var(--color-text) 9%, transparent);
					}
				}

				/* A tab's own action, worn like the toolbar's buttons: the one thing in the column asking to be pressed. */
				.action {
					color: var(--color-text);
				}

				/* A 280px column has no room to drop a menu below its trigger, so they open off its inline end; a menu
				   inside one opens beside its item as anywhere. Only the sidebar's own: an entry editor opened from the Planning tab carries its menu in here. */
				:is(.groups, .account) mitra-menu:not([slot=submenu]) {
					margin: 0;
					/* The menu sits inside its row in the DOM, so the row's grab cursor reached its gaps. */
					cursor: auto;
					position-area: inline-end span-block-end;
					position-try-fallbacks: flip-block;
				}
			}

		`
	}

	protected override createRenderRoot() { return this }

	/** Formatted build version label. */
	private get versionLabel() {
		return mitra.version === 'dev' || /^v\d.*-\d+-g[0-9a-f]+$/.test(mitra.version) ? 'dev' : mitra.version
	}

	/** Update availability tooltip text. */
	private get updateHint() {
		if (session.instance.stale) {
			return t('Reload to finish updating')
		}
		const update = session.instance.update
		return !update ? undefined : t('Update available: ${version}', { version: update.version })
	}

	private get calendarsTemplate() {
		const grouping = CalendarGroupingSetting.current
		const movable = grouping.groups.filter(group => group.movable)
		const rows = grouping.rows
		return html`
			<div class="groups">
				${grouping.groups.map(group => html`
					<mitra-sidebar-group .group=${group} ?first=${group === movable[0]} ?last=${group === movable.at(-1)}
						.regrouping=${this.regrouping} .rows=${rows}
						@move=${(e: CustomEvent<-1 | 1>) => grouping.move(movable.indexOf(group), movable.indexOf(group) + e.detail)}
						${!group.movable ? html.nothing : this.groupsReorder.item({ index: movable.indexOf(group), handle: '.title', excluded: '[contenteditable]' })}
					></mitra-sidebar-group>
				`)}
				<div class="list-options">
					${!grouping.create ? html.nothing : html`
						<button class="new-group" @click=${() => grouping.create!()}>
							<mitra-icon icon="plus"></mitra-icon>
							${t('New group')}
						</button>
					`}
					${this.groupingTemplate}
				</div>
			</div>
			${session.instance.demo ? html.nothing : html`
				<mitra-button class="action" @click=${() => new DialogIntegration({}).confirm()}>
					<mitra-icon icon="plus"></mitra-icon>
					${t('Add Integration')}
				</mitra-button>
			`}
		`
	}

	/** The choice of a grouping. */
	private get groupingTemplate() {
		const setting = new CalendarGroupingSetting()
		return html`
			<mitra-popover-container>
				<mitra-icon-button size="small" icon=${setting.icon} label=${setting.heading}></mitra-icon-button>
				<mitra-menu slot="popover" label=${t('Group by')}>
					${CalendarGrouping.all.map(grouping => html`
						<mitra-menu-item type="radio" icon=${grouping.icon} ?selected=${grouping === setting.value} @click=${() => setting.set(grouping)}>${grouping.label}</mitra-menu-item>
					`)}
				</mitra-menu>
			</mitra-popover-container>
		`
	}

	private get planningTemplate() {
		return html`
			<mitra-planning></mitra-planning>
			${!Planning.canAdd ? html.nothing : html`
				<mitra-button class="action" @click=${() => Planning.add()}>
					<mitra-icon icon="plus"></mitra-icon>
					${t('Add Task')}
				</mitra-button>
			`}
		`
	}

	private readonly narrow = new MediaQueryController(this, '(max-width: 800px)')

	protected override get template() {
		return !this.narrow.matches ? this.navTemplate : html`
			<mitra-modal-sheet placement="inline-start" label=${session.instance.displayName} ?open=${this.open}
				@openChange=${(e: CustomEvent<boolean>) => e.detail !== this.open && this.openChange.dispatch(e.detail)}
			>${this.navTemplate}</mitra-modal-sheet>
		`
	}

	private get navTemplate() {
		return html`
			<nav>
				<button class="brand" title=${[`Mitra ${mitra.version}`, this.updateHint].filter(Boolean).join('\n')} @click=${() => new DialogAbout().confirm()}>
					<span class="mark">
						<img src="/android-chrome-192x192.png" alt="">
						${!this.updateHint ? '' : html`<span class="dot"></span>`}
					</span>
					<span class="name">${session.instance.displayName}</span>
					<span class="version">
						<span class="label">${this.versionLabel}</span>
						${this.updateHint || !DialogAbout.hasNews ? html.nothing : html`<span class="news-dot" title=${t('What\'s New')}></span>`}
					</span>
				</button>
				<mitra-tabs compact .selected=${this.tab} @selectedChange=${(e: CustomEvent<string>) => this.setTab(e.detail as SidebarTab)}>
					<mitra-tab name="calendars" icon="calendar-days">${t('Calendars')}</mitra-tab>
					<mitra-tab-panel name="calendars">${this.calendarsTemplate}</mitra-tab-panel>

					<mitra-tab name="planning" icon="goal" .badge=${this.planningCount}>${t('Planning')}</mitra-tab>
					<mitra-tab-panel name="planning">${this.planningTemplate}</mitra-tab-panel>

					<mitra-tab name="routines" icon="activity" .badge=${RoutineStore.dueToday}>${t('Routines')}</mitra-tab>
					<mitra-tab-panel name="routines">
						<mitra-routines></mitra-routines>
					</mitra-tab-panel>
				</mitra-tabs>
				<div class="footer">
					${this.footerTemplate}
				</div>
			</nav>
		`
	}

	private static get installHint() {
		return t('Install mitra as an app. It gets its own window, and notifications appear under its own name and icon')
	}

	/** The footer's row: the signed-in account, else only its buttons, Settings last either way. */
	private get footerTemplate() {
		const identity = session.user?.identity
		return !identity ? html`
			<div class="account">
				${!canInstall() ? html.nothing : html`
					<mitra-icon-button icon="monitor-down" label=${t('Install as an App')} title=${Sidebar.installHint} @click=${() => promptInstall()}></mitra-icon-button>
				`}
				<mitra-icon-button icon="settings" label=${t('Settings')} @click=${() => this.settingsClick.dispatch()}></mitra-icon-button>
			</div>
		` : html`
			<div class="account">
				<mitra-avatar src=${ifDefined(identity.picture ?? undefined)}></mitra-avatar>
				<div class="who">
					<div class="name">${identity.name || identity.email || t('Account')}</div>
					${!identity.email || identity.email === identity.name ? html.nothing : html`<div class="email">${identity.email}</div>`}
				</div>
				<span class="actions">
					<mitra-popover-container>
						<mitra-icon-button icon="more-horizontal" label=${t('Account options')}></mitra-icon-button>
						<mitra-menu slot="popover">
							${!canInstall() ? html.nothing : html`
								<mitra-menu-item icon="monitor-down" title=${Sidebar.installHint} @click=${() => promptInstall()}>${t('Install as an App')}</mitra-menu-item>
							`}
							<mitra-menu-item icon="log-out" @click=${() => location.assign('/auth/logout')}>${t('Sign out')}</mitra-menu-item>
						</mitra-menu>
					</mitra-popover-container>
				</span>
				<mitra-icon-button icon="settings" label=${t('Settings')} @click=${() => this.settingsClick.dispatch()}></mitra-icon-button>
			</div>
		`
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-sidebar': Sidebar
	}
}
