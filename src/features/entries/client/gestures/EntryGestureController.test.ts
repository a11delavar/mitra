import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import type { Component } from '@a11d/lit'
import { DateTime } from '@3mo/date-time'
import { Entry } from '../../Entry.js'

// The controller listens on a grid element, which Node lacks; stubs stand in for the grid, a day and a chip.
globalThis.HTMLElement ??= class {} as typeof HTMLElement
globalThis.customElements ??= { define() { }, get() { } } as unknown as CustomElementRegistry
globalThis.matchMedia ??= (() => ({ matches: false })) as unknown as typeof matchMedia
const { host: owner } = await import('@a11d/lit')
const { EntryGestureController } = await import('./EntryGestureController.js')
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [] } as unknown as Document
globalThis.window ??= Object.assign(new EventTarget(), { location: new URL('http://localhost/') }) as unknown as Window & typeof globalThis
globalThis.requestAnimationFrame ??= (callback => setTimeout(callback, 0)) as typeof requestAnimationFrame
globalThis.cancelAnimationFrame ??= (handle => clearTimeout(handle)) as typeof cancelAnimationFrame

/** A one-day week grid, a minute a pixel tall, holding a chip of a timed entry its provider lets Mitra edit. */
function grid() {
	const captured = new Set<number>()
	const box = { left: 0, right: 100, top: 0, bottom: 1440, width: 100, height: 1440 }
	const day = { dataset: { date: '2026-10-12T00:00:00' }, getBoundingClientRect: () => box, querySelector: () => null }
	const entry = Object.defineProperty(new Entry({ id: 'm', heading: 'Planning', start: new DateTime('2026-10-12T10:00:00'), end: new DateTime('2026-10-12T11:00:00') }), 'editable', { value: true })
	const segment = { open: false, segment: { occurrence: { recurring: false, entry } } }
	const chip = { closest: (selector: string) => selector === 'mitra-entry-segment' ? segment : null }
	const controllers = new Array<{ hostConnected?(): void }>()
	const host = Object.assign(new EventTarget(), {
		addController: (controller: { hostConnected?(): void }) => controllers.push(controller),
		querySelectorAll: (selector: string) => selector === 'mitra-day' ? [day] : [],
		querySelector: () => null,
		getBoundingClientRect: () => box,
		getRootNode: () => ({}),
		parentElement: null,
		setPointerCapture: (id: number) => captured.add(id),
		hasPointerCapture: (id: number) => captured.has(id),
		releasePointerCapture: (id: number) => captured.delete(id),
		[owner]: undefined as unknown,
	})
	host[owner] = host
	new EntryGestureController(host as unknown as Component)
	controllers.forEach(controller => controller.hostConnected?.())

	const pointer = (type: string, pointerType: string, x: number, y: number) => {
		const event = Object.assign(new Event(type), { button: 0, pointerId: 1, pointerType, clientX: x, clientY: y })
		Object.defineProperty(event, 'target', { value: chip })
		host.dispatchEvent(event)
	}
	return { pointer, captured: () => captured.has(1), opened: () => segment.open }
}

const frame = () => new Promise(resolve => setTimeout(resolve, 5))

describe('EntryGestureController', () => {
	// The tap's click is what opens a chip: a capture would send it to the grid, and on a touch the editor opened
	// before that click, a frame or more after the pointer went up, was light-dismissed by the same tap.
	for (const pointerType of ['mouse', 'touch']) {
		it(`leaves a ${pointerType} tap on a chip to the chip, so its click opens it`, async () => {
			const { pointer, captured, opened } = grid()
			pointer('pointerdown', pointerType, 50, 600)
			pointer('pointermove', pointerType, 52, 601)
			await frame()
			assert.equal(captured(), false)
			pointer('pointerup', pointerType, 52, 601)
			assert.equal(opened(), false)
		})
	}

	it('captures a mouse drag once it moves past a tap', async () => {
		const { pointer, captured } = grid()
		pointer('pointerdown', 'mouse', 50, 600)
		pointer('pointermove', 'mouse', 50, 640)
		await frame()
		assert.equal(captured(), true)
		pointer('pointercancel', 'mouse', 50, 640)
	})

	it('captures a touch once it is held', t => {
		t.mock.timers.enable({ apis: ['setTimeout'] })
		const { pointer, captured } = grid()
		pointer('pointerdown', 'touch', 50, 600)
		t.mock.timers.tick(499)
		assert.equal(captured(), false)
		t.mock.timers.tick(1)
		assert.equal(captured(), true)
		pointer('pointercancel', 'touch', 50, 600)
	})
})
