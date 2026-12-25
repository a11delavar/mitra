import { Controller } from '@a11d/lit'
import type { EntryStatusComponent } from './EntryStatus.js'

/**
 * Turns a Doing dial a few steps a second. A running CSS animation has the browser restyle and draw at the screen's full
 * rate, even with `steps()`, so the stylesheet keeps it paused and one timer moves every dial in sight on.
 */
export class DialOrbitController extends Controller {
	/** Milliseconds between two steps: under half a pixel of a chip's dial, which still reads as a glide. */
	static readonly step = 1000 / 12

	private static readonly turning = new Set<DialOrbitController>()
	private static timer?: ReturnType<typeof setInterval>
	private static reducedMotion?: MediaQueryList

	/** Runs the timer only while a dial is in sight, the page is visible and motion is welcome. */
	private static readonly update = () => {
		if (!DialOrbitController.reducedMotion) {
			DialOrbitController.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
			DialOrbitController.reducedMotion.addEventListener('change', DialOrbitController.update)
			document.addEventListener('visibilitychange', DialOrbitController.update)
		}
		clearInterval(DialOrbitController.timer)
		DialOrbitController.timer = !DialOrbitController.turning.size || document.hidden || DialOrbitController.reducedMotion.matches
			? undefined
			: setInterval(() => DialOrbitController.turning.forEach(dial => dial.advance()), DialOrbitController.step)
	}

	private observer?: IntersectionObserver

	constructor(protected override readonly host: EntryStatusComponent) {
		super(host)
	}

	override hostConnected() {
		this.follow()
	}

	override hostUpdated() {
		this.follow()
	}

	override hostDisconnected() {
		this.release()
	}

	private follow() {
		if (this.host.dataset.status !== 'doing') {
			this.release()
		} else if (!this.observer) {
			this.observer = new IntersectionObserver(entries => this.turn(entries.at(-1)!.isIntersecting))
			this.observer.observe(this.host)
		}
	}

	private release() {
		this.observer?.disconnect()
		this.observer = undefined
		this.turn(false)
	}

	private turn(turning: boolean) {
		const { turning: dials } = DialOrbitController
		if (turning === dials.has(this)) {
			return
		}
		turning ? dials.add(this) : dials.delete(this)
		// The timer keeps its beat while others turn: only the first dial starts it, and the last stops it.
		if (dials.size === (turning ? 1 : 0)) {
			DialOrbitController.update()
		}
	}

	private advance() {
		for (const animation of this.host.querySelector('.progress-stroke')?.getAnimations() ?? []) {
			animation.currentTime = Number(animation.currentTime) + DialOrbitController.step
		}
	}
}
