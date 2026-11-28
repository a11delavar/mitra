import { unsafeCSS } from '@a11d/lit'

/**
 * Worn by a heading or a row of the sidebar that ends in `.actions`: its icon buttons wait to be reached for, kept while
 * anything in it holds focus or its menu is open, so neither a focus ring nor a menu is left on something invisible.
 * The eye, last, stays while what it stands for is hidden (`data-hidden`), to bring that back.
 */
export const sidebarActions = unsafeCSS(`
	.actions {
		grid-column: 4;
		display: flex;
		align-items: center;
		gap: 0.125rem;

		mitra-icon-button {
			color: var(--color-text-muted);
			transition: opacity 0.15s ease;

			@media (hover: hover) {
				opacity: 0;
			}
		}

		/* The trailing button bleeds its glyph inset back out, so the GLYPH lands on the trailing edge. */
		> mitra-popover-container:last-child > mitra-icon-button, > mitra-icon-button:last-child {
			margin-inline-end: calc(-1 * var(--mitra-glyph-inset));
		}
	}

	&:hover, &:focus-within, &:has(mitra-menu:popover-open) {
		.actions mitra-icon-button { opacity: 1; }
	}

	&[data-hidden] .actions .eye-icon { opacity: 1; }
`)
