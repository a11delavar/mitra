import { afterEach, beforeEach, describe, it, mock } from 'node:test'
import assert from 'node:assert/strict'
import type { EntryStatusComponent } from './EntryStatus.js'
import { DialOrbitController } from './DialOrbitController.js'

const page = Object.assign(new EventTarget(), { hidden: false })
const motion = Object.assign(new EventTarget(), { matches: false })

/** Stands in for the browser's: reports what a test says is in sight. */
class Sight {
	static readonly of = new Map<unknown, Sight>()
	private readonly report: (entries: Array<{ isIntersecting: boolean }>) => void
	constructor(report: Sight['report']) { this.report = report }
	observe(target: unknown) { Sight.of.set(target, this) }
	disconnect() { Sight.of.forEach((sight, target) => sight === this && Sight.of.delete(target)) }
	see(isIntersecting: boolean) { this.report([{ isIntersecting }]) }
}

class Dial {
	readonly animation = { currentTime: 0 }
	readonly dataset = { status: 'doing' }
	readonly controller = new DialOrbitController(this as unknown as EntryStatusComponent)
	addController() { }
	querySelector() { return { getAnimations: () => [this.animation] } }
	/** How many steps it takes over ten of the timer's. */
	get steps() {
		const before = this.animation.currentTime
		mock.timers.tick(Math.ceil(DialOrbitController.step * 10))
		return Math.round((this.animation.currentTime - before) / DialOrbitController.step)
	}
	see(inSight: boolean) { Sight.of.get(this)?.see(inSight) }
}

describe('a Doing dial', () => {
	const dials = new Array<Dial>()
	const dial = () => {
		const dial = new Dial()
		dials.push(dial)
		dial.controller.hostUpdated()
		return dial
	}
	const announce = (target: EventTarget, type: string, state: object) => {
		Object.assign(target, state)
		target.dispatchEvent(new Event(type))
	}

	beforeEach(() => {
		Object.assign(globalThis, { document: page, matchMedia: () => motion, IntersectionObserver: Sight })
		mock.timers.enable({ apis: ['setInterval'] })
	})

	afterEach(() => {
		dials.splice(0).forEach(dial => dial.controller.hostDisconnected())
		mock.timers.reset()
	})

	it('turns only in sight, and goes on from where it stood', () => {
		const [first, second] = [dial(), dial()]
		assert.equal(first.steps, 0)
		first.see(true)
		assert.ok(first.steps >= 9)
		assert.equal(second.animation.currentTime, 0)
		first.see(false)
		const stood = first.animation.currentTime
		assert.equal(first.steps, 0)
		first.see(true)
		assert.ok(first.steps >= 9)
		assert.ok(first.animation.currentTime > stood)
	})

	it('stands still while the page is hidden or motion is unwelcome', () => {
		const shown = dial()
		shown.see(true)
		announce(page, 'visibilitychange', { hidden: true })
		assert.equal(shown.steps, 0)
		announce(page, 'visibilitychange', { hidden: false })
		assert.ok(shown.steps >= 9)
		announce(motion, 'change', { matches: true })
		assert.equal(shown.steps, 0)
		announce(motion, 'change', { matches: false })
		assert.ok(shown.steps >= 9)
	})

	it('is let go once done or taken away, and turns again when put back', () => {
		const shown = dial()
		shown.see(true)
		shown.dataset.status = 'done'
		shown.controller.hostUpdated()
		assert.equal(shown.steps, 0)
		assert.equal(Sight.of.size, 0)

		shown.dataset.status = 'doing'
		shown.controller.hostUpdated()
		shown.see(true)
		shown.controller.hostDisconnected()
		assert.equal(shown.steps, 0)
		shown.controller.hostConnected()
		shown.see(true)
		assert.ok(shown.steps >= 9)
	})
})
