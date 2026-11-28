import type { HTMLTemplateResult } from '@a11d/lit'
import type { Source } from '../Source.js'

/** The calendars the sidebar lists together, under a heading or under none, and what that heading and their rows can do there. */
export abstract class CalendarGroup {
	abstract get id(): string
	/** What it is called. Without, its calendars are listed as they are, before the groups that have one. */
	abstract get heading(): string | undefined
	abstract get sources(): ReadonlyArray<Source>

	/** Whether it has a place of its own among the groups, which a drag or its menu changes. */
	get movable() { return true }

	/** Takes the name typed into its heading. A group without one has a heading nobody types into. */
	rename?(name: string): void

	/** Takes a calendar dragged in from another group, its calendars then being those `ids` names, in that order. Without, its calendars stay its own. */
	accept?(source: Source, ids: Array<string>): void

	/** What its heading's menu is called. */
	get menuLabel() { return t('Group options') }

	/** Its heading's menu items of its own, after Rename and the moves. */
	get menu(): HTMLTemplateResult | undefined { return undefined }

	/** A calendar's menu items of this group's making, among the calendar's own. */
	menuOf(_source: Source): HTMLTemplateResult | undefined { return undefined }
}
