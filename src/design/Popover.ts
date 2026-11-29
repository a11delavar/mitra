import { Component, component, css, event, eventListener, html, property, type PropertyValues } from '@a11d/lit'
import { MediaQueryController } from '@3mo/media-query-observer'
import { Button } from './Button.js'
import { surface, surfaceColor } from './surface.css.js'
import { fieldChromeRestored } from './fieldChrome.css.js'
import './ModalSheet.js'

/**
 * The last rung of a panel (an entry's editor) with no room around its anchor: the middle of the viewport, anchored to
 * nothing, as a dialog would be. Never a picker's, which it would put over its field. A tree-scoped name, so every
 * stylesheet naming it declares it.
 */
export const centered = css`
	@position-try --centered {
		position-anchor: none;
		position-area: none;
		inset: 0.75rem;
		margin: 0;
		place-self: center;
	}
`

/**
 * A floating panel, and its own popover. In a `mitra-popover-container` its trigger opens it; elsewhere
 * `show(anchor)` opens it at any element. Being the popover itself, a context places it with plain CSS on the
 * element. Under its anchor, else over it, never on it: a context only says where it starts (`position-area`, beside
 * the editor for an entry's rows) and what it hangs from, and falls back on the same rungs. A panel ends on
 * `--centered` instead, and with `sheet` is a modal sheet on a narrow screen: its content is slotted, so it moves
 * between the two without being rebuilt.
 */
@component('mitra-popover')
export class Popover extends Component {
	@event() readonly openChange!: EventDispatcher<boolean>

	@property({ type: Boolean, reflect: true }) open = false
	/** The control that opens it, as its container pairs them: where it anchors, and where focus returns. */
	@property({ type: Object }) trigger?: HTMLElement
	/** Presents it as a modal sheet on the block-end edge where the screen is narrow. */
	@property({ type: Boolean }) sheet = false

	private readonly narrow = new MediaQueryController(this, '(width < 40rem)', () => this.present())
	private anchor?: HTMLElement

	/** Whether it shows as a sheet: opted in, on a narrow screen. */
	get sheeted() {
		return this.sheet && this.narrow.matches
	}

	/** Its `popover` attribute: light-dismissed by default; `null` for one that lies in flow. */
	protected get popoverType(): 'auto' | 'manual' | null {
		return 'auto'
	}

	protected override connected() {
		this.present()
		// A view that moves the popover in the document (a month view re-parenting a segment) closes it without a
		// toggle event; it is still meant to be open.
		requestAnimationFrame(() => this.reshow())
	}

	private reshow() {
		if (this.isConnected && this.open && this.popover && !this.matches(':popover-open')) {
			this.showPopover({ source: this.anchor ?? this.trigger })
		}
	}

	// The popover role is given up while it is a sheet, whose dialog carries the content instead; switching while
	// open carries the openness over.
	private present() {
		const type = this.sheeted ? null : this.popoverType
		this.toggleAttribute('data-sheet', this.sheeted)
		if (this.popover !== type) {
			if (this.popover && this.matches(':popover-open')) {
				this.hidePopover()
			}
			this.popover = type
			requestAnimationFrame(() => this.reshow())
		}
		this.requestUpdate()
	}

	// A press on the trigger of an open popover can close it before its click toggles it: focus leaving a menu
	// closes it, and the invoker's click then opened it again. That click's reopening is cancelled.
	private pressedOpen = false

	private readonly handleTriggerPointerDown = () => {
		this.pressedOpen = this.matches(':popover-open')
		addEventListener('click', () => setTimeout(() => this.pressedOpen = false), { capture: true, once: true })
	}

	protected override updated(changed: PropertyValues<this>) {
		if (changed.has('trigger')) {
			(changed.get('trigger') as HTMLElement | undefined)?.removeEventListener('pointerdown', this.handleTriggerPointerDown)
			this.trigger?.addEventListener('pointerdown', this.handleTriggerPointerDown)
		}
	}

	@eventListener('beforetoggle')
	protected handleBeforeToggle(e: ToggleEvent) {
		if (e.newState === 'open' && this.pressedOpen) {
			this.pressedOpen = false
			e.preventDefault()
		}
	}

	show(anchor?: HTMLElement) {
		this.anchor = anchor ?? this.anchor
		if (this.sheeted) {
			this.setOpen(true)
		} else if (!this.matches(':popover-open')) {
			this.showPopover({ source: anchor ?? this.trigger })
		}
	}

	hide() {
		if (this.sheeted) {
			this.setOpen(false)
		} else if (this.matches(':popover-open')) {
			this.hidePopover()
		}
	}

	toggle(anchor?: HTMLElement) {
		if (this.open) {
			this.hide()
		} else {
			this.show(anchor)
		}
	}

	private setOpen(open: boolean) {
		if (open !== this.open) {
			this.open = open
			if (open) {
				this.opened(this.anchor)
			}
			this.openChange.dispatch(open)
		}
	}

	/** Resolves once it has finished coming or going. */
	async settle() {
		await Promise.allSettled(this.getAnimations().map(animation => animation.finished))
	}

	/** The element that opened it: its invoker, or the anchor it was shown at. */
	protected opened(_source?: HTMLElement) { }

	@eventListener('toggle')
	protected handleToggle(e: ToggleEvent) {
		// A popover turning into a sheet hides itself; the sheet, not that toggle, now says whether it is open.
		if (!this.popover) {
			return
		}
		const open = e.newState === 'open'
		if (open) {
			this.opened(e.source instanceof HTMLElement ? e.source : undefined)
		}
		if (open !== this.open) {
			this.open = open
			this.openChange.dispatch(open)
		}
	}

	static override get styles() {
		return css`
			${centered}

			/* Flush under the anchor and at least as wide as it, or over it flipped, wherever a context starts it. */
			@position-try --mitra-popover-below {
				position-area: block-end span-inline-end;
				margin: 0;
				min-inline-size: max(10rem, anchor-size(inline));
			}

			/* Shrunk to the room there, where the whole fits on neither side but a few rows still do. */
			@position-try --mitra-popover-below-shrunk {
				position-area: block-end span-inline-end;
				margin: 0;
				min-inline-size: max(10rem, anchor-size(inline));
				min-block-size: 10rem;
				max-block-size: 100%;
			}

			:host {
				${surface};
				${fieldChromeRestored};
				box-sizing: border-box;
				margin: 0.25rem 0;
				padding: 0.5rem;
				inset: auto;
				overflow-y: auto;
				position-area: block-end span-inline-end;
				/* Chrome tries six at most and ignores the rest. */
				position-try-fallbacks: flip-inline, flip-block,
					--mitra-popover-below, --mitra-popover-below flip-block,
					--mitra-popover-below-shrunk, --mitra-popover-below-shrunk flip-block;
				outline: none;
			}

			/* It slides out of its anchor across the gap its margin leaves, as 3MO's popover does: a position area
			   counts only the margin facing the anchor, so a flipped one comes from the other side by itself and a
			   centered one only fades. Contexts set the margin from outside, which only !important here outranks. */
			@media (prefers-reduced-motion: no-preference) {
				:host([popover]) {
					transition: opacity 0.1s ease-in, margin 0.1s ease-in, display 0.1s allow-discrete, overlay 0.1s allow-discrete;
				}

				:host(:popover-open) {
					transition-duration: 0.15s;
					transition-timing-function: cubic-bezier(0.2, 0, 0, 1);

					@starting-style {
						opacity: 0;
						margin: 0 !important;
					}
				}

				:host([popover]:not(:popover-open)) {
					opacity: 0;
					margin: 0 !important;
				}
			}

			/* A sheet's dialog carries the content; the host adds nothing where it stands. */
			:host([data-sheet]) {
				display: contents;
			}

			/* The sheet wears the popover's glass over the page's ground, its handle included. */
			mitra-modal-sheet::part(panel) {
				background: linear-gradient(${surfaceColor}, ${surfaceColor}) var(--color-background);
			}
		`
	}

	protected override get template() {
		return !this.sheeted ? html`<slot></slot>` : html`
			<mitra-modal-sheet placement="block-end" ?open=${this.open}
				@openChange=${(e: CustomEvent<boolean>) => this.setOpen(e.detail)}
			>
				<slot></slot>
			</mitra-modal-sheet>
		`
	}
}

/**
 * A trigger and the popover it opens: the first element in it, and the popover (a `mitra-popover`, a
 * `mitra-menu`) slotted as `popover`. It makes the trigger the popover's invoker, so the popover anchors to it
 * and a press while open closes it, and it adds nothing to the layout: the trigger stays where it was.
 */
@component('mitra-popover-container')
export class PopoverContainer extends Component {
	private get trigger() {
		return [...this.children].find(child => !child.slot) as HTMLElement | undefined
	}

	private get panel() {
		return [...this.children].find(child => child.slot === 'popover' && child instanceof Popover) as Popover | undefined
	}

	private readonly pair = async () => {
		const { trigger, panel: popover } = this
		if (!trigger || !popover) {
			return
		}
		if (trigger instanceof Button) {
			trigger.popoverTarget = popover
			await trigger.updateComplete
			popover.trigger = trigger.control
		} else {
			if (trigger instanceof HTMLButtonElement) {
				trigger.popoverTargetElement = popover
			}
			popover.trigger = trigger
		}
	}

	// The popover hangs from a named anchor: the one its invoker gives it is taken away as it hides, while it still
	// fades out. A shadow root's names are its own, so every container's trigger is its own popover's. The name is
	// important, since any page rule beats `::slotted`, and a trigger styled with `all: unset` would lose it; the
	// popover's anchor is not, so that a context may hang it elsewhere, as the entry editor hangs a row's from the row.
	static override get styles() {
		return css`
			:host {
				display: contents;
			}

			::slotted(:not([slot])) {
				anchor-name: --mitra-popover-trigger !important;
			}

			::slotted([slot=popover]) {
				position-anchor: --mitra-popover-trigger;
			}
		`
	}

	protected override get template() {
		return html`
			<slot @slotchange=${this.pair}></slot>
			<slot name="popover" @slotchange=${this.pair}></slot>
		`
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-popover': Popover
		'mitra-popover-container': PopoverContainer
	}
}
