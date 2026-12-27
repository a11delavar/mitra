import { unsafeCSS } from '@a11d/lit'

/** Shared background surface for active and hovered interactive elements. */
export const activated = unsafeCSS`
	background: var(--color-fill);
`

/** What is being pressed: a wash over the hover's, since no hover is this deep. */
export const pressed = unsafeCSS`
	background: linear-gradient(var(--color-fill), var(--color-fill)) var(--color-fill-strong);
`
