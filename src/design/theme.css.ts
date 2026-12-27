import { css, unsafeCSS } from '@a11d/lit'
import { contrastColorOf } from './contrastColor.js'

/** A step of the ladder: the accent's hue at a lightness of its own, with a share of the accent's chroma. */
function step(lightness: number | string, share: number, alpha?: number) {
	return `oklch(from var(--color-accent) ${lightness} calc(min(c, 0.16) * ${share} * var(--color-tint)) h${alpha === undefined ? '' : ` / ${alpha}`})`
}

/** A dark step, as far above the ground as told. */
function above(offset: number) {
	return `calc(var(--color-depth) + ${offset})`
}

/**
 * The greys, every one of them the accent's hue at a pinned lightness, so an accent tints them all alike and black or
 * white leaves them pure. Custom properties are inherited resolved: what sets an accent of its own (an entry's editor)
 * declares the ladder again for its surfaces to follow, `strength` times as tinted as the app's.
 */
export function ladder(strength = 1) {
	const dark = 0.08 * strength
	// A light ground shows a tint sooner than a dark one, and a see-through ink later than either.
	const light = 0.05 * strength
	const ink = 0.2
	// No hue shows at full lightness. What floats is paper in the app, whatever its accent; under an accent of its own
	// (an entry's editor, the dialogs it opens) it steps off white, far enough for that colour to show.
	const paper = strength > 1 ? step(0.97, light * 1.4) : undefined
	return unsafeCSS(`
		--color-background: light-dark(${step(0.965, light)}, ${step('var(--color-depth)', dark)});
		--color-surface: light-dark(${step(0.995, light / 2)}, ${step(above(0.0525), dark)});
		--color-surface-raised: light-dark(${paper ?? step(1, light / 2.5)}, ${step(above(0.105), dark)});
		--color-page: light-dark(${paper ?? step(1, 0)}, ${step(above(0.0375), dark)});
		--color-rail: light-dark(${step(0.965, light)}, ${step(above(0.0675), dark)});
		--color-card: light-dark(${step(0.98, light * 0.6)}, ${step(above(0.09), dark)});
		--color-text: light-dark(${step(0.2, dark)}, ${step(0.965, dark)});
		--color-text-muted: light-dark(${step(0.5, dark)}, ${step(0.7, dark)});
		--color-border: light-dark(${step(0.3, ink, 0.1)}, ${step(0.92, ink, 0.09)});
		--color-border-strong: light-dark(${step(0.3, ink, 0.18)}, ${step(0.92, ink, 0.16)});
		--color-fill: light-dark(${step(0.3, ink, 0.045)}, ${step(0.92, ink, 0.055)});
		--color-fill-strong: light-dark(${step(0.3, ink, 0.08)}, ${step(0.92, ink, 0.1)});
		--border: 1px solid var(--color-border);
	`)
}

/** The palette every surface derives from. The website emits this block verbatim, so it holds no app behaviour. */
export const themeStyles = css`
	:root {
		color-scheme: light dark;
		--color-accent: light-dark(black, white);
		${contrastColorOf('--color-accent-text', 'var(--color-accent)')};
		/* How much of the accent the greys carry, and the lightness of the dark ground. */
		--color-tint: 1;
		--color-depth: 0.155;
		${ladder()}
		--color-error: light-dark(#d1453b, #e5675e);
		--color-success: light-dark(#2e8540, #5cbf75);
		--border-radius: 4px;
		--font-family: 'Inter Variable', 'Vazirmatn Variable', sans-serif;

		&[data-theme=light] {
			color-scheme: light;
		}

		&[data-theme=dark] {
			color-scheme: dark;
		}
	}

	/* Han characters read in Noto Sans SC only while the app speaks Chinese: a Japanese heading elsewhere keeps its own glyphs. */
	body:lang(zh) {
		--font-family: 'Inter Variable', 'Noto Sans SC Variable', sans-serif;
	}
	body:lang(ja) {
		--font-family: 'Inter Variable', 'Noto Sans JP Variable', sans-serif;
	}
	body:lang(ko) {
		--font-family: 'Inter Variable', 'Noto Sans KR Variable', sans-serif;
	}
`
