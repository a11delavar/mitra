import { component, css, event, html, ifDefined, property } from '@a11d/lit'
import { focusRing } from './focusRing.css.js'
import { Control } from './Control.js'
import { disabled } from './disabled.css.js'

/** An on/off switch named by `label`. `--switch-block-size` scales it. */
@component('mitra-switch')
export class Switch extends Control {
	@event() readonly change!: EventDispatcher<boolean>

	@property({ type: Boolean, reflect: true, bindingDefault: true, event: 'change' }) checked = false
	@property({ type: Boolean, reflect: true }) disabled = false
	@property() label?: string

	private toggle() {
		this.checked = !this.checked
		this.change.dispatch(this.checked)
	}

	static override get styles() {
		return css`
			:host {
				--switch-block-size: 1rem;
				display: inline-flex;
				flex-shrink: 0;
				vertical-align: middle;
			}

			:host([hidden]) {
				display: none;
			}

			button {
				all: unset;
				box-sizing: border-box;
				flex-shrink: 0;
				position: relative;
				inline-size: calc(var(--switch-block-size) * 1.75);
				block-size: var(--switch-block-size);
				border: 1px solid transparent;
				border-radius: 1rem;
				/* The thumb is a layer of the track's own background, not a box of its own: at a half-pixel position the two
				   boxes rounded apart, and the thumb sat off-centre. */
				--_thumb: currentColor;
				background:
					radial-gradient(closest-side, var(--_thumb) calc(100% - 0.75px), transparent 100%) no-repeat
					left 1px center / calc(var(--switch-block-size) - 4px) calc(var(--switch-block-size) - 4px),
					color-mix(in srgb, currentColor 20%, transparent);
				cursor: pointer;
				transition: background-position 0.15s ease, background-color 0.15s ease;

				&:dir(rtl) {
					background-position: right 1px center;
				}

				&[aria-checked=true] {
					--_thumb: var(--color-accent-text);
					background-color: var(--color-accent);
					background-position: right 1px center;
				}

				&:dir(rtl)[aria-checked=true] {
					background-position: left 1px center;
				}

				&:disabled {
					${disabled};
				}

				${focusRing};
			}
		`
	}

	protected override get template() {
		return html`
			<button part="switch" role="switch" aria-checked=${this.checked} aria-label=${ifDefined(this.label)} ?disabled=${this.disabled}
				@click=${() => this.toggle()}
			></button>
		`
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-switch': Switch
	}
}
