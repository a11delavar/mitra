import { describe, it, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { Entry, EntryType, EntryStatus } from '#features/entries'
import { RelationGraph } from './RelationGraph.js'
import { EntryRelations } from './EntryRelations.js'
import { RelationType } from './RelationType.js'
import { EntryHierarchy } from './EntryHierarchy.js'

describe('EntryHierarchy', () => {
	const task = (uid: string, init?: Partial<Entry>) => new Entry({ id: uid, uid, type: EntryType.Task, heading: uid, ...init })
	const parent = task('parent')
	const finished = task('finished', { status: EntryStatus.Done, relations: EntryRelations.of([{ type: RelationType.Parent, targetUid: 'parent' }]) })
	const pending = task('pending', { relations: EntryRelations.of([{ type: RelationType.Parent, targetUid: 'parent' }]) })

	afterEach(() => EntryHierarchy.from(() => RelationGraph.empty))

	it('stands alone where no graph is registered, as on the server', () => {
		assert.deepEqual(parent.hierarchy.children, [])
		assert.equal(parent.hierarchy.progress, undefined)
	})

	it('reads its subtasks, its parents and their progress off the registered graph', () => {
		EntryHierarchy.from(() => RelationGraph.of([parent, finished, pending]))
		assert.deepEqual(parent.hierarchy.children.map(child => child.uid), ['finished', 'pending'])
		assert.deepEqual(pending.hierarchy.parents.map(entry => entry.uid), ['parent'])
		assert.equal(parent.hierarchy.progress, 0.5)
		assert.equal(pending.hierarchy.progress, undefined, 'a task without subtasks has only its own progress')
	})

	it('states the progress its status leaves unsaid: part of a task, and whatever an event\'s steps come to', () => {
		const trip = new Entry({ id: 'trip', uid: 'trip', type: EntryType.Event, heading: 'trip' })
		const step = (uid: string, status?: EntryStatus) => task(uid, { status, relations: EntryRelations.of([{ type: RelationType.Parent, targetUid: 'trip' }]) })
		const stated = (...entries: Array<Entry>) => {
			EntryHierarchy.from(() => RelationGraph.of(entries))
			return entries[0]!.hierarchy.statedProgress
		}
		assert.equal(stated(parent, finished, pending), 0.5)
		assert.equal(stated(parent, pending), undefined, 'a task to do says none of it is done')
		assert.equal(stated(task('parent', { status: EntryStatus.Done }), finished, pending), undefined, 'a done task says all of it is')
		assert.equal(stated(trip), undefined, 'an event without steps has no progress')
		assert.equal(stated(trip, step('booked'), step('packed')), 0)
		assert.equal(stated(trip, step('booked', EntryStatus.Done), step('packed', EntryStatus.Done)), 1)
		assert.equal(stated(new Entry({ id: 'trip', uid: 'trip', type: EntryType.Event, heading: 'trip', status: EntryStatus.Cancelled }), step('booked')), undefined, 'a cancelled event is closed')
	})

	it('plans completing what holds it up, the earliest first', () => {
		const first = task('first')
		const second = task('second', { relations: EntryRelations.of([{ type: RelationType.FinishToStart, targetUid: 'first' }]) })
		const last = task('last', { relations: EntryRelations.of([{ type: RelationType.FinishToStart, targetUid: 'second' }]) })
		EntryHierarchy.from(() => RelationGraph.of([first, second, last]))
		assert.deepEqual(last.hierarchy.blockers.map(entry => entry.uid), ['second', 'first'])
		assert.deepEqual(last.hierarchy.planCompletingBlockers().writes.map(write => write.entry.uid), ['first', 'second'])
	})

	it('waits for its open predecessors without a date, not for the planned, the done or the events', () => {
		const after = (...uids: Array<string>) => EntryRelations.of(uids.map(targetUid => ({ type: RelationType.FinishToStart, targetUid })))
		const unplanned = task('unplanned')
		const planned = task('planned', { start: new Date('2026-12-15T09:00:00Z') as never, end: new Date('2026-12-15T10:00:00Z') as never })
		const done = task('done', { status: EntryStatus.Done })
		const talk = new Entry({ id: 'talk', uid: 'talk', type: EntryType.Event, heading: 'talk' })
		const waiting = task('waiting', { relations: after('unplanned', 'planned', 'done', 'talk') })
		const ready = task('ready', { relations: after('planned', 'done', 'talk') })
		const behind = task('behind', { relations: after('waiting') })
		EntryHierarchy.from(() => RelationGraph.of([unplanned, planned, done, talk, waiting, ready, behind]))
		assert.deepEqual(waiting.hierarchy.unplannedPredecessors.map(entry => entry.uid), ['unplanned'])
		assert.deepEqual(ready.hierarchy.unplannedPredecessors, [])
		assert.deepEqual(behind.hierarchy.unplannedPredecessors.map(entry => entry.uid), ['waiting'], 'only the step right before it counts')
	})
})
