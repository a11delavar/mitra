import { unsafeCSS } from '@a11d/lit'
import { ReorderabilityState } from '@3mo/reorderability'

const carried = `[data-reorderability=${ReorderabilityState.Dragging}]`

/** Worn by what a drag carries: it lifts over its siblings on an opaque backing. */
export const reorderLift = unsafeCSS(`
	&${carried} {
		z-index: 5;
		background-color: var(--color-background);
		box-shadow: 0 0.25rem 1rem rgba(0, 0, 0, 0.25);
		cursor: grabbing;
	}
`)

/**
 * Worn by what reorders `items`: while one is carried the others glide aside. Transforms only, and scoped to the
 * drag, so the settled order paints once, without a transition.
 */
export const reorderGlide = (items: string) => unsafeCSS(`
	&[data-reordering] ${items}:not(${carried}) {
		transition: transform 0.15s ease;
	}
`)
