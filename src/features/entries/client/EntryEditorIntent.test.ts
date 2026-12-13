import { afterEach, beforeEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { DateTime, DateTimeRange } from '@3mo/date-time'
import { Recurrence, RecurrenceFrequency, EntryOccurrenceChangeScope } from '#features/recurrence'
import { Entry } from '../Entry.js'
import { EntryType } from '../EntryType.js'
import { EntryEditorIntent } from './EntryEditorIntent.js'
import { EntryStore } from './EntryStore.js'

describe('EntryEditorIntent', () => {
	const day = new DateTime().dayStart
	const entry = (init?: Partial<Entry>) => new Entry({
		id: 'a', sourceId: 's', type: EntryType.Event, heading: 'Standup', start: day.add({ hours: 9 }), end: day.add({ hours: 10 }), ...init,
	})

	const shown = (entry: Entry) => entry.occurrences.single
	const shownAll = (entries: ReadonlyArray<Entry>) => entries.map(shown)

	beforeEach(() => {
		EntryEditorIntent.reset()
		EntryStore.reset()
	})

	it('opens nothing until something is requested', () => {
		assert.equal(EntryEditorIntent.shouldOpen(shown(entry())), false)
	})

	describe('a draft', () => {
		it('matches the very instance that was dropped, not another draft', () => {
			const draft = entry({ id: undefined })
			EntryEditorIntent.openDraft(draft)
			assert.equal(EntryEditorIntent.shouldOpen(shown(draft)), true)
			assert.equal(EntryEditorIntent.shouldOpen(shown(entry({ id: undefined }))), false)
		})

		it('opens once: the second segment of a multi-day draft finds nothing pending', () => {
			const draft = entry({ id: undefined })
			EntryEditorIntent.openDraft(draft)
			EntryEditorIntent.consume()
			assert.equal(EntryEditorIntent.shouldOpen(shown(draft)), false)
		})

		it('is left alone by a fetch, since a draft is never among the server entries', () => {
			const draft = entry({ id: undefined })
			EntryEditorIntent.openDraft(draft)
			EntryEditorIntent.settle(shownAll([entry()]))
			assert.equal(EntryEditorIntent.shouldOpen(shown(draft)), true)
		})
	})

	describe('a picked entry', () => {
		it('matches by id, so it survives the refetch the navigation triggers', () => {
			EntryEditorIntent.requestOpen('a')
			assert.equal(EntryEditorIntent.shouldOpen(shown(entry())), true)
			assert.equal(EntryEditorIntent.shouldOpen(shown(entry({ id: 'b' }))), false)
		})

		const weekly = () => entry({ id: 'master', recurrence: new Recurrence({ freq: RecurrenceFrequency.Weekly }) })

		it('matches a rendered occurrence of the picked recurring entry', () => {
			EntryEditorIntent.requestOpen('master')
			assert.equal(EntryEditorIntent.shouldOpen(weekly().occurrences.at(day.add({ days: 7, hours: 9 }))), true)
		})

		it('opens a picked occurrence and none of its siblings, which may render first in the view being left', () => {
			const recurring = weekly()
			const [first, second] = [recurring.occurrences.at(day.add({ hours: 9 })), recurring.occurrences.at(day.add({ days: 7, hours: 9 }))]
			EntryEditorIntent.requestOpen(second.key!)
			assert.equal(EntryEditorIntent.shouldOpen(first), false)
			assert.equal(EntryEditorIntent.shouldOpen(second), true)
		})

		it('matches an override standing in for the picked occurrence', () => {
			const second = weekly().occurrences.at(day.add({ days: 7, hours: 9 }))
			EntryEditorIntent.requestOpen(second.key!)
			assert.equal(EntryEditorIntent.shouldOpen(second.override().occurrences.single), true)
		})

		it('is consumed by the segment that opened it', () => {
			EntryEditorIntent.requestOpen('a')
			EntryEditorIntent.consume()
			assert.equal(EntryEditorIntent.shouldOpen(shown(entry())), false)
		})

		it('is kept by a fetch that carries the entry', () => {
			EntryEditorIntent.requestOpen('a')
			EntryEditorIntent.settle(shownAll([entry({ id: 'b' }), entry()]))
			assert.equal(EntryEditorIntent.shouldOpen(shown(entry())), true)
		})

		it('is dropped by a fetch without it, so it can never auto-open a later window', () => {
			EntryEditorIntent.requestOpen('a')
			EntryEditorIntent.settle(shownAll([entry({ id: 'b' })]))
			assert.equal(EntryEditorIntent.shouldOpen(shown(entry())), false)
		})
	})

	describe('an open editor', () => {
		it('holds its entry, and lets go when it closes', () => {
			const open = entry()
			assert.equal(EntryEditorIntent.holds(shown(open)), false)
			EntryEditorIntent.setEditing(open, true)
			assert.equal(EntryEditorIntent.holds(shown(open)), true)
			EntryEditorIntent.setEditing(open, false)
			assert.equal(EntryEditorIntent.holds(shown(open)), false)
		})

		it('holds the same persisted entry under another instance, since a refetch may swap it', () => {
			EntryEditorIntent.setEditing(entry(), true)
			assert.equal(EntryEditorIntent.holds(shown(entry())), true)
			assert.equal(EntryEditorIntent.holds(shown(entry({ id: 'b' }))), false)
		})

		it('is not let go by another entry closing its own editor', () => {
			const open = entry()
			EntryEditorIntent.setEditing(open, true)
			EntryEditorIntent.setEditing(entry({ id: 'b' }), false)
			assert.equal(EntryEditorIntent.holds(shown(open)), true)
		})

		it('takes the claim over from the request without a gap, so a render between the two never drops it', () => {
			const target = entry()
			EntryEditorIntent.requestOpen('a')
			EntryEditorIntent.setEditing(target, true)
			EntryEditorIntent.consume()
			assert.equal(EntryEditorIntent.holds(shown(target)), true)
		})

		it('holds one entry at a time, the last one opened', () => {
			const first = entry()
			const second = entry({ id: 'b' })
			EntryEditorIntent.setEditing(first, true)
			EntryEditorIntent.setEditing(second, true)
			assert.equal(EntryEditorIntent.holds(shown(first)), false)
			assert.equal(EntryEditorIntent.holds(shown(second)), true)
		})
	})

	describe('the target the URL carries', () => {
		it('is nothing until an editor is asked for', () => {
			assert.equal(EntryEditorIntent.target, undefined)
		})

		it('names the requested entry before it renders, and the open one after', () => {
			EntryEditorIntent.requestOpen('a')
			assert.equal(EntryEditorIntent.target, 'a')
			EntryEditorIntent.setEditing(entry(), true)
			EntryEditorIntent.consume()
			assert.equal(EntryEditorIntent.target, 'a')
		})

		it('lets go when the editor closes, so the URL stops naming it', () => {
			EntryEditorIntent.setEditing(entry(), true)
			EntryEditorIntent.setEditing(entry(), false)
			assert.equal(EntryEditorIntent.target, undefined)
		})

		it('drops a request no fetch could match, so a dead link heals itself', () => {
			EntryEditorIntent.requestOpen('a')
			EntryEditorIntent.settle(shownAll([entry({ id: 'b' })]))
			assert.equal(EntryEditorIntent.target, undefined)
		})

		it('names no draft, since an unsaved entry is nothing to link back to', () => {
			const draft = entry({ id: undefined })
			EntryEditorIntent.openDraft(draft)
			EntryEditorIntent.setEditing(draft, true)
			assert.equal(EntryEditorIntent.holds(shown(draft)), true)
			assert.equal(EntryEditorIntent.target, undefined)
		})
	})

	describe('saving what the editor changed', () => {
		const persistence = EntryStore.persistence
		const resolveScope = EntryStore.resolveScope
		let saves: Array<string>

		beforeEach(() => {
			saves = []
			const saved = (kind: string) => (entry: Entry) => (saves.push(`${kind} ${entry.heading}`), Promise.resolve(Object.assign(entry.clone(), { id: entry.id ?? 'new' })))
			EntryStore.persistence = { ...persistence, create: saved('create'), update: saved('update'), editOccurrence: occurrence => saved('occurrence')(occurrence.entry) }
			EntryStore.resolveScope = resolveScope
		})

		afterEach(() => {
			EntryStore.persistence = persistence
			EntryStore.resolveScope = resolveScope
		})

		const settled = () => new Promise<void>(resolve => setTimeout(resolve))

		/** An entry the store holds with its editor open on it. */
		const editing = (init?: Partial<Entry>) => {
			EntryStore.applyServerEntries([entry(init)])
			const held = EntryStore.entries.find(each => each.id === (init?.id ?? 'a'))!
			EntryEditorIntent.setEditing(held, true)
			return held
		}

		it('saves nothing while the editor is open, however many fields change', () => {
			const held = editing()
			held.heading = 'Daily'
			held.location = 'Room 1'
			held.location = 'Room 12'
			assert.deepEqual(saves, [])
		})

		it('saves once as the editor closes, and nothing where nothing changed', () => {
			const held = editing()
			held.heading = 'Daily'
			held.location = 'Room 12'
			EntryEditorIntent.setEditing(held, false)
			assert.deepEqual(saves, ['update Daily'])

			const untouched = editing({ id: 'b' })
			EntryEditorIntent.setEditing(untouched, false)
			assert.deepEqual(saves, ['update Daily'])
		})

		it('saves as another entry takes the editor, before the first has closed', () => {
			const held = editing()
			held.heading = 'Daily'
			editing({ id: 'b', heading: 'Lunch' })
			assert.deepEqual(saves, ['update Daily'])
		})

		it('keeps the edit open while the editor follows the entry to where it renders next', async () => {
			const held = editing()
			held.start = day.add({ days: 1, hours: 9 })
			EntryEditorIntent.reopen(held)
			// The chip of the old day goes, and its editor with it.
			EntryEditorIntent.setEditing(held, false)
			await settled()
			assert.deepEqual(saves, [])
			assert.equal(EntryEditorIntent.shouldOpen(shown(held)), true)

			EntryEditorIntent.setEditing(held, true)
			EntryEditorIntent.consume()
			held.heading = 'Daily'
			assert.deepEqual(saves, [])
			EntryEditorIntent.setEditing(held, false)
			assert.deepEqual(saves, ['update Daily'])
		})

		it('saves an entry that was to open again and renders nowhere', async () => {
			const held = editing()
			held.heading = 'Daily'
			EntryEditorIntent.reopen(held)
			EntryEditorIntent.setEditing(held, false)
			await settled()
			EntryEditorIntent.settle([])
			assert.deepEqual(saves, ['update Daily'])
		})

		it('creates a draft once it closes, and never a blank one', () => {
			const draft = entry({ id: undefined, heading: '' })
			EntryStore.pending.upsertDraft(draft)
			EntryEditorIntent.openDraft(draft)
			EntryEditorIntent.setEditing(draft, true)
			EntryEditorIntent.consume()
			draft.heading = 'Dentist'
			assert.deepEqual(saves, [])
			EntryEditorIntent.setEditing(draft, false)
			assert.deepEqual(saves, ['create Dentist'])

			const blank = entry({ id: undefined, heading: '' })
			EntryStore.pending.upsertDraft(blank)
			EntryEditorIntent.setEditing(blank, true)
			EntryEditorIntent.setEditing(blank, false)
			assert.deepEqual(saves, ['create Dentist'])
		})

		it('saves a draft something was typed into as another draft takes its place', async () => {
			const draft = entry({ id: undefined, heading: 'Dentist' })
			EntryStore.pending.upsertDraft(draft)
			EntryEditorIntent.setEditing(draft, true)
			EntryStore.pending.upsertDraft(entry({ id: undefined, heading: '' }))
			assert.deepEqual(saves, ['create Dentist'])
			await settled()
			assert.equal(EntryStore.entries.filter(each => each === draft).length, 1)
			// Its editor closing afterwards finds nothing left to save.
			EntryEditorIntent.setEditing(draft, false)
			assert.deepEqual(saves, ['create Dentist'])
		})

		it('saves what was changed so far as the page goes out of sight, and the rest on closing', async () => {
			const held = editing()
			held.heading = 'Daily'
			EntryEditorIntent.flush()
			assert.deepEqual(saves, ['update Daily'])
			await settled()
			EntryEditorIntent.setEditing(held, false)
			assert.deepEqual(saves, ['update Daily'])
		})

		it('asks how far an occurrence\'s change reaches on closing, never of a page out of sight', async () => {
			const asked = new Array<string>()
			EntryStore.resolveScope = (_entry, intent) => (asked.push(intent), Promise.resolve(EntryOccurrenceChangeScope.All))
			const recurring = entry({ recurrence: new Recurrence({ freq: RecurrenceFrequency.Daily }) })
			EntryStore.applyServerEntries([recurring], new DateTimeRange(day, day.add({ days: 3 })))
			const held = EntryStore.editable(EntryStore.occurrences[1]!)
			EntryEditorIntent.setEditing(held, true)
			held.heading = 'Daily'

			EntryEditorIntent.flush()
			await settled()
			assert.deepEqual([asked, saves], [[], []])

			EntryEditorIntent.setEditing(held, false)
			await settled()
			assert.deepEqual([asked, saves], [['edit'], ['occurrence Daily']])
		})
	})
})
