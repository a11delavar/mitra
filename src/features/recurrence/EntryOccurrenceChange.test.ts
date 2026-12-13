import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { EntryType, Entry, EntryPatch, EntryStatus, type EntryEvent } from '#features/entries'
import { Integration } from '#integrations'
import { Recurrence } from './Recurrence.js'
import { RecurrenceFrequency } from './RecurrenceFrequency.js'
import { EntryOccurrenceChangeScope as Scope } from './EntryOccurrenceChange.js'

describe('EntryOccurrenceChange', () => {
	type DateTime = import('@3mo/date-time').DateTime
	const D = (iso: string) => new Date(iso) as unknown as DateTime

	/** A calendar writing in place, as a local one does. */
	const integration = {
		updateEntry: (_em: never, existing: Entry, incoming: Entry) => (existing.equate(incoming), Promise.resolve()),
		createEntry: (_em: never, entry: Entry) => Promise.resolve(entry),
		deleteEntry: () => Promise.resolve(),
		excludeOccurrence: () => Promise.resolve(),
		recreate: Integration.prototype.recreate,
	} as unknown as Integration
	const em = { flush: () => Promise.resolve() } as never

	const recurrenceId = new Date('2026-06-08T09:00:00Z')
	const series = (type = EntryType.Task) => new Entry({
		id: 'series', sourceId: 's', type, heading: 'Water the plants', uid: 'u1',
		start: D('2026-06-01T09:00:00Z'), end: D('2026-06-01T10:00:00Z'),
		recurrence: new Recurrence({ freq: RecurrenceFrequency.Daily }),
	})
	/** The occurrence on `recurrenceId` as the edit leaves it. */
	const edited = (series: Entry, init: Partial<Entry> = {}) => new Entry({
		sourceId: series.sourceId, type: series.type, heading: 'Water the herbs',
		start: D('2026-06-08T10:00:00Z'), end: D('2026-06-08T11:00:00Z'), ...init,
	})
	const edit = (series: Entry, scope: Scope, init?: Partial<Entry>) =>
		series.occurrences.at(recurrenceId).edit(EntryPatch.of(edited(series, init), EntryPatch.occurrence), scope).save(em, integration)
	const remove = (series: Entry, scope: Scope) => series.occurrences.at(recurrenceId).delete(scope).save(em, integration)

	/** The names of the events `entry` dispatched, each about `entry` itself. */
	const dispatchedBy = (entry: Entry) => (entry.pullEvents() as Array<EntryEvent>).map(event => (assert.equal(event.entry, entry), event.name))

	describe('editing', () => {
		it('this one: the series loses its date, which becomes an entry of its own', async () => {
			const recurring = series()
			const detached = await edit(recurring, Scope.This)
			assert.notEqual(detached, recurring)
			assert.deepEqual(dispatchedBy(recurring), ['entry.updated'])
			assert.deepEqual(dispatchedBy(detached), ['entry.created'])
		})

		it('this one and those after: the series ends before it, and a new series goes on from it', async () => {
			const recurring = series()
			const continuation = await edit(recurring, Scope.Following)
			assert.notEqual(continuation, recurring)
			assert.deepEqual(dispatchedBy(recurring), ['entry.updated'])
			assert.deepEqual(dispatchedBy(continuation), ['entry.created'])
		})

		it('all of them: the series alone changes', async () => {
			const recurring = series()
			assert.equal(await edit(recurring, Scope.All), recurring)
			assert.deepEqual(dispatchedBy(recurring), ['entry.updated'])
		})

		it('all of them into another calendar: the series is updated as the entry made there', async () => {
			const recurring = series()
			const moved = await edit(recurring, Scope.All, { sourceId: 't' })
			assert.notEqual(moved, recurring)
			assert.deepEqual(dispatchedBy(recurring), [])
			assert.deepEqual(dispatchedBy(moved), ['entry.updated'])
		})
	})

	describe('deleting', () => {
		it('this one: the series is updated, excluding its date', async () => {
			const recurring = series()
			await remove(recurring, Scope.This)
			assert.deepEqual(dispatchedBy(recurring), ['entry.updated'])
		})

		it('this one and those after: the series is updated, ending before it', async () => {
			const recurring = series()
			await remove(recurring, Scope.Following)
			assert.deepEqual(dispatchedBy(recurring), ['entry.updated'])
		})

		it('all of them: the series is deleted', async () => {
			const recurring = series()
			await remove(recurring, Scope.All)
			assert.deepEqual(dispatchedBy(recurring), ['entry.deleted'])
		})
	})

	describe('completing', () => {
		it('this one: the entry its date became is done, and the series goes on open', async () => {
			const recurring = series()
			const detached = await edit(recurring, Scope.This, { status: EntryStatus.Done })
			assert.deepEqual(dispatchedBy(recurring), ['entry.updated'])
			assert.deepEqual(dispatchedBy(detached), ['entry.created', 'task.completed'])
		})

		it('all of them: the series itself is done', async () => {
			const recurring = series()
			await edit(recurring, Scope.All, { status: EntryStatus.Done })
			assert.deepEqual(dispatchedBy(recurring), ['entry.updated', 'task.completed'])
		})

		it('an event marked done completes no task', async () => {
			const recurring = series(EntryType.Event)
			const detached = await edit(recurring, Scope.This, { status: EntryStatus.Done })
			assert.deepEqual(dispatchedBy(detached), ['entry.created'])
		})
	})
})
