import { unsafeCSS } from '@a11d/lit'

/** The glass's colour. */
export const surfaceColor = unsafeCSS('color-mix(in srgb, var(--color-surface-raised) 95%, transparent)')

/** The glass every floating surface wears. */
export const surface = unsafeCSS(`
	background: ${surfaceColor};
	backdrop-filter: blur(10px);
	border: 1px solid var(--color-border-strong);
	border-radius: calc(var(--border-radius) * 2);
	box-shadow: 0 24px 48px -8px rgb(0 0 0 / 0.48), 0 4px 12px -1px rgb(0 0 0 / 0.24);
	color: var(--color-text);
`)
