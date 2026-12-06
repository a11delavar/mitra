import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { DateTime } from '@3mo/date-time'
import type { Component } from '@a11d/lit'
import type { CalendarDatesController } from './CalendarDatesController.js'

// The controller scrolls an element, which Node lacks; a stub records what it is told.
globalThis.HTMLElement ??= class {} as typeof HTMLElement
globalThis.customElements ??= { define() { }, get() { } } as unknown as CustomElementRegistry
globalThis.ResizeObserver ??= class { observe() { } unobserve() { } disconnect() { } } as unknown as typeof ResizeObserver
globalThis.matchMedia ??= (() => ({ matches: false })) as unknown as typeof matchMedia
const { host: owner } = await import('@a11d/lit')
const { CalendarScrollController } = await import('./CalendarScrollController.js')

/** A week grid scrolled inline by date, whose day's time lies at `time` on the block axis. */
function grid() {
	const writes = new Array<ScrollToOptions>()
	const scroller = Object.assign(new EventTarget(), {
		scrollLeft: 0, scrollTop: 0, scrollWidth: 10_000, clientWidth: 1000, scrollHeight: 3000, clientHeight: 1000,
		matches: () => false,
		scrollTo(options: ScrollToOptions) { writes.push(options) },
	})
	const controllers = new Array<{ hostConnected?(): void }>()
	const host = Object.assign(new EventTarget(), {
		updateComplete: Promise.resolve(true),
		addController: (controller: { hostConnected?(): void }) => controllers.push(controller),
		[owner]: undefined as unknown,
	})
	host[owner] = host
	const dates = { days: [], navigatingDate: new DateTime() }
	const layout = { time: 1500 }
	const scrolling = new CalendarScrollController(host as unknown as Component, dates as unknown as CalendarDatesController, {
		axis: 'inline',
		scroller: () => scroller as unknown as HTMLElement,
		ready: () => true,
		offsetOf: () => 0,
		dateAt: () => undefined,
		equivalent: () => true,
		arrival: () => layout.time,
	})
	controllers.forEach(controller => controller.hostConnected?.())
	const settled = () => new Promise(resolve => setTimeout(resolve))
	return { scrolling, host, scroller, layout, writes, settled, lastTop: () => writes.at(-1)?.top }
}

describe('CalendarScrollController', () => {
	it('arrives at the day\'s time on a navigation', async () => {
		const { scrolling, settled, lastTop } = grid()
		scrolling.navigate(new DateTime())
		await settled()
		assert.equal(lastTop(), 1500)
	})

	it('arrives again where the time lies once what lays out after the arrival moved it', async () => {
		const { scrolling, layout, settled, lastTop } = grid()
		scrolling.navigate(new DateTime())
		await settled()
		layout.time = 1800
		scrolling.relayout()
		await settled()
		assert.equal(lastTop(), 1800)
		layout.time = 1900
		void scrolling.anchor()
		await settled()
		assert.equal(lastTop(), 1900)
	})

	it('glides to the time it is now with today\'s column already in view', async () => {
		const { scrolling, writes, settled } = grid()
		scrolling.navigate(new DateTime())
		await settled()
		scrolling.navigate(new DateTime())
		await settled()
		assert.deepEqual(writes.map(write => write.behavior), ['instant', 'smooth'])
	})

	it('does not glide toward a time past the end it already rests on', async () => {
		const { scrolling, scroller, layout, writes, settled } = grid()
		scrolling.navigate(new DateTime())
		await settled()
		scroller.scrollTop = 2000
		layout.time = 2500
		scrolling.navigate(new DateTime())
		await settled()
		assert.equal(writes.at(-1)?.behavior, 'instant')
		assert.equal(scrolling.gliding, false)
	})

	it('arrives again after a glide rather than cutting it short', async () => {
		const { scrolling, scroller, layout, writes, settled, lastTop } = grid()
		scrolling.navigate(new DateTime())
		await settled()
		scrolling.navigate(new DateTime())
		await settled()
		layout.time = 1800
		scrolling.relayout()
		scrolling.relayout()
		await settled()
		assert.equal(writes.length, 2)
		scroller.dispatchEvent(new Event('scrollend'))
		await settled()
		assert.equal(writes.length, 3)
		assert.equal(lastTop(), 1800)
	})

	it('keeps the time in view on a step', async () => {
		const { scrolling, writes, settled } = grid()
		scrolling.navigate(new DateTime())
		await settled()
		scrolling.navigate(new DateTime().add({ days: 7 }), { arrive: false })
		await settled()
		assert.equal(writes.at(-1)?.top, undefined)
		scrolling.relayout()
		await settled()
		assert.equal(writes.length, 2)
	})

	for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
		it(`lets go of the arrival once the person scrolls or zooms (${type})`, async () => {
			const { scrolling, host, layout, writes, settled } = grid()
			scrolling.navigate(new DateTime())
			await settled()
			host.dispatchEvent(new Event(type))
			layout.time = 1800
			scrolling.relayout()
			void scrolling.anchor()
			await settled()
			assert.equal(writes.length, 2)
			assert.equal(writes.at(-1)?.top, undefined)
		})
	}
})
