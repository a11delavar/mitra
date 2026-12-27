import { unsafeCSS } from '@a11d/lit'

/**
 * Whatever is selected among its kind (an option, a menu's radio row, a time slot, a weekday, a day in a month): the
 * accent's tint, and its words in the accent's hue at a lightness that reads on any accent.
 */
export const selectedColor = unsafeCSS('light-dark(oklch(from var(--color-accent) min(l, 0.42) c h), oklch(from var(--color-accent) max(l, 0.86) min(c, 0.12) h))')

export const selectedBackground = unsafeCSS('color-mix(in oklab, var(--color-accent) 15%, transparent)')

export const selected = unsafeCSS(`
	background: ${selectedBackground};
	color: ${selectedColor};
	font-weight: 600;
`)
