import { LocalizedRegistry } from '#infrastructure/i18n/LocalizedRegistry.js'
import type { Source } from '../Source.js'
import { CalendarGroup } from './CalendarGroup.js'
import { Calendars } from './Calendars.js'

const registry = new LocalizedRegistry<CalendarGrouping>()

/** Registers a {@link CalendarGrouping} class, in the order the sidebar offers them. */
export const calendarGrouping = () => (constructor: new () => CalendarGrouping) => registry.add(constructor)

/** A way the sidebar groups the calendars: which groups there are, in what order. The person chooses one (`CalendarGroupingSetting`). */
export abstract class CalendarGrouping {
	/** Every grouping on offer, the first being the one in force until another is chosen. */
	static get all() {
		return registry.all
	}

	/** The grouping kept as `key`, where one is registered by it: a key nothing answers to (another build's, a typo's) is none. */
	static of(key: string | undefined) {
		return registry.all.find(grouping => grouping.key === key)
	}

	/** What the choice of it is kept as. */
	abstract readonly key: string
	abstract readonly label: string
	abstract readonly icon: string

	abstract get groups(): Array<CalendarGroup>

	/** Orders the groups that move as `ids` names them. */
	abstract reorder(ids: Array<string>): void

	/** Adds a group, where the person makes them: the sidebar then offers a new one after the last. */
	create?(): void

	private readonly made = new WeakMap<object, CalendarGroup>()

	/** The group standing for `of`, the same one on every read for as long as `of` is, so a group is told by identity. */
	protected groupOf<T extends CalendarGroup>(of: object, make: () => T) {
		const made = this.made.get(of) ?? make()
		this.made.set(of, made)
		return made as T
	}

	/** Every heading and calendar in a row, as a drag between groups counts them. */
	get rows(): Array<CalendarGroup | Source> {
		return this.groups.flatMap(group => [...group.heading === undefined ? [] : [group], ...group.sources])
	}

	/** Moves the group at `from` among those that move to `to`. */
	move(from: number, to: number) {
		const ids = this.groups.filter(group => group.movable).map(group => group.id)
		this.reorder(ids.toSpliced(from, 1).toSpliced(to, 0, ids[from]!))
	}

	/**
	 * Where the calendar at `from` of the rows lands at `to`: among the calendars between the headings around it, in the
	 * group of the one above, or the first group above every heading. `ids` are that group's calendars then, in order.
	 */
	landing(from: number, to: number) {
		const source = this.rows[from] as Source
		const rows = this.rows.toSpliced(from, 1).toSpliced(to, 0, source)
		const start = rows.findLastIndex((row, index) => index < to && row instanceof CalendarGroup) + 1
		const end = rows.findIndex((row, index) => index > to && row instanceof CalendarGroup)
		const group = rows[start - 1] as CalendarGroup | undefined ?? this.groups[0]!
		const ids = (rows.slice(start, end === -1 ? undefined : end) as Array<Source>).map(each => each.id)
		return { source, group, ids }
	}

	/** Drops the calendar at `from` at `to`: in its place among its group's, or into another group that takes it. */
	drop(from: number, to: number) {
		const { source, group, ids } = this.landing(from, to)
		void (group.sources.includes(source) ? Calendars.reorderSources(ids) : group.accept?.(source, ids))
	}
}
