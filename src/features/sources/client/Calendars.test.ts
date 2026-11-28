import { describe, it, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { EntryType } from '#features/entries'
import { MitraCalendar } from '#integrations/mitra/MitraCalendar.js'
import { IcsSubscription } from '#integrations/ics/IcsSubscription.js'
import { SourceGroup } from '../SourceGroup.js'
import { Calendars } from './Calendars.js'
import type { CalendarGroup } from './CalendarGroup.js'
import { CustomGrouping } from './CustomGrouping.js'
import { Source } from '../Source.js'

const source = (id: string, init: Partial<Source> = {}) =>
	new Source({ id, uri: `calendar/${id}`, name: id, entryTypes: [EntryType.Event, EntryType.Task], enabled: true, hidden: false, ...init })

describe('Calendars', () => {
	let local: MitraCalendar
	let feed: IcsSubscription

	beforeEach(() => {
		local = new MitraCalendar({ id: 'local', order: 1, uri: 'mitra://local' })
		local.sources = [source('work', { integrationId: 'local', order: 2 }), source('home', { integrationId: 'local', order: 1 }), source('archive', { integrationId: 'local', enabled: false, order: 3 }), source('hidden', { integrationId: 'local', hidden: true, order: 4 })] as never
		feed = new IcsSubscription({ id: 'feed', order: 0, uri: 'https://example.com/holidays.ics' })
		feed.sources = [source('holidays', { integrationId: 'feed', readOnly: true, entryTypes: [EntryType.Event] })] as never
		Calendars.adopt([local, feed])
	})

	it('keeps the integrations and their sources in the user\'s order', () => {
		assert.deepEqual(Calendars.integrations.map(integration => integration.id), ['feed', 'local'])
		assert.deepEqual(Calendars.sources.map(source => source.id), ['holidays', 'home', 'work', 'archive', 'hidden'])
	})

	it('tells where entries can live from what is shown, hidden calendars holding entries too', () => {
		assert.deepEqual(Calendars.enabled.map(source => source.id), ['holidays', 'home', 'work', 'hidden'])
		assert.deepEqual(local.enabledSources.map(source => source.id), ['home', 'work', 'hidden'])
		assert.deepEqual(Calendars.visible.map(source => source.id), ['holidays', 'home', 'work'])
	})

	it('finds a source and the integration it belongs to', () => {
		assert.equal(Calendars.getSource('work')?.name, 'work')
		assert.equal(Calendars.getSource('work')?.integration, local)
		assert.equal(Calendars.getSource('gone'), undefined)
	})

	it('puts a new entry in the first visible calendar that can take and hold it, absent a default, never a read-only one', () => {
		assert.equal(Calendars.getPrimary()?.id, 'home')
		assert.equal(Calendars.getPrimary(EntryType.Task)?.id, 'home')
	})

	it('turns writes off for a read-only source', () => {
		assert.equal(Calendars.getSource('holidays')?.capabilities.entries.create, false)
		assert.equal(Calendars.getSource('work')?.capabilities.entries.create, true)
	})

	it('copies entries out where another calendar takes them, and moves them only where they can also be deleted', () => {
		assert.equal(Calendars.canCopyEntriesOut(Calendars.getSource('holidays')!), true)
		assert.equal(Calendars.canMoveEntriesOut(Calendars.getSource('holidays')!), false)
		assert.equal(Calendars.canMoveEntriesOut(Calendars.getSource('work')!), true)
	})

	it('lists a group\'s calendars, and those in none, in the one order of all calendars', async () => {
		const family = new SourceGroup({ id: 'family', name: 'Family' })
		Calendars.adopt([local, feed], [family])
		for (const id of ['holidays', 'work']) {
			await Calendars.moveToGroup(Calendars.getSource(id)!, family).catch(() => void 0)
		}
		assert.deepEqual(Calendars.sourcesIn(family).map(source => source.id), ['work', 'holidays'])
		await Calendars.reorderSources(['holidays', 'work']).catch(() => void 0)
		assert.deepEqual(Calendars.sourcesIn(family).map(source => source.id), ['holidays', 'work'])
		assert.deepEqual(Calendars.sourcesIn(undefined).map(source => source.id), ['home', 'hidden'])
		assert.deepEqual(local.enabledSources.map(source => source.id), ['home', 'hidden', 'work'])
	})

	it('lands a dropped calendar in the group of the heading above it, the calendars above every heading in the first', () => {
		const family = new SourceGroup({ id: 'family', name: 'Family', order: 0 })
		const work = new SourceGroup({ id: 'work-group', name: 'Work', order: 1 })
		for (const [id, groupId] of [['home', 'family'], ['work', 'work-group'], ['hidden', 'work-group']] as const) {
			Calendars.getSource(id)!.groupId = groupId
		}
		Calendars.adopt([local, feed], [family, work])
		const grouping = new CustomGrouping()
		const names = (rows: ReadonlyArray<unknown>) => rows.map(row => row instanceof Source ? row.id : (row as CalendarGroup).heading)
		assert.deepEqual(names(grouping.rows), ['holidays', 'Family', 'home', 'Work', 'work', 'hidden'])

		const landing = (from: number, to: number) => {
			const { source, group, ids } = grouping.landing(from, to)
			return [source.id, group.heading ?? '(none)', ids.join()]
		}
		assert.deepEqual(landing(0, 2), ['holidays', 'Family', 'home,holidays'], 'down past a heading into its group')
		assert.deepEqual(landing(5, 4), ['hidden', 'Work', 'hidden,work'], 'up within its group')
		assert.deepEqual(landing(2, 0), ['home', '(none)', 'home,holidays'], 'above every heading, into the first')
		assert.deepEqual(landing(4, 3), ['work', 'Family', 'home,work'], 'up past a heading into the group above')
		assert.strictEqual(grouping.groups[1], grouping.groups[1], 'the same group on every read')
	})

	it('reorders sources and integrations in place', async () => {
		await Calendars.reorderIntegrations(['local', 'feed']).catch(() => void 0)
		assert.deepEqual(Calendars.integrations.map(integration => integration.id), ['local', 'feed'])
		await Calendars.reorderSources(['work', 'home', 'archive', 'hidden']).catch(() => void 0)
		assert.deepEqual([...local.sources].map(source => source.id), ['work', 'home', 'archive', 'hidden'])
	})
})
