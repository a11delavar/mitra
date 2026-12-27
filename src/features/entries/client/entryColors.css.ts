import { css, unsafeCSS } from '@a11d/lit'
import { contrastColorOf, ladder } from '#design'

/** An entry's accent: its own color, `--mitra-entry-segment-color`, for whatever stands for it. */
export const entryColors = css`
	--color-accent: var(--mitra-entry-segment-color);
	${contrastColorOf('--color-accent-text', 'var(--color-accent)')};
`

/** What floats for an entry (its editor, wherever that opens, a menu of its chip): the app's greys in its color, a little more openly than the app wears its accent. */
export const entrySurfaces = ladder(1.7)

/** A chip's ground, its lightness pinned in each scheme, so every calendar's color weighs the same. */
export const entryGround = unsafeCSS(`light-dark(
	oklch(from var(--mitra-entry-segment-color) 0.925 calc(c * 0.36) h),
	oklch(from var(--mitra-entry-segment-color) calc(var(--color-depth) + 0.2) calc(c * 0.42) h)
)`)

/** The words on that ground, pinned too, so every calendar's color reads the same. */
export const entryInk = unsafeCSS(`light-dark(
	oklch(from var(--mitra-entry-segment-color) 0.36 min(c, 0.12) h),
	oklch(from var(--mitra-entry-segment-color) 0.91 min(c, 0.09) h)
)`)
