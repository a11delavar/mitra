import { html } from '@a11d/lit'
import type { Source } from '../Source.js'
import type { SourceGroup } from '../SourceGroup.js'
import { CalendarGroup } from './CalendarGroup.js'
import { CalendarGrouping, calendarGrouping } from './CalendarGrouping.js'
import { Calendars } from './Calendars.js'

/** A calendar's choice of the group it is in, which both kinds of group here offer. */
function groupChoice(source: Source) {
	return html`
		<mitra-menu-item icon="list-tree">
			${t('Move to group')}
			<mitra-menu slot="submenu">
				${Calendars.groups.map(group => html`
					<mitra-menu-item type="radio" ?selected=${source.groupId === group.id} @click=${() => Calendars.moveToGroup(source, group)}>${group.name}</mitra-menu-item>
				`)}
				<mitra-menu-item type="radio" ?selected=${!source.groupId} @click=${() => Calendars.moveToGroup(source, undefined)}>${t('No group')}</mitra-menu-item>
			</mitra-menu>
		</mitra-menu-item>
	`
}

/** A group of the person's own, with the calendars put in it. */
class CustomGroup extends CalendarGroup {
	constructor(private readonly group: SourceGroup) { super() }

	get id() { return this.group.id }
	get heading() { return this.group.name }
	get sources() { return Calendars.sourcesIn(this.group) }

	override rename(name: string) {
		void Calendars.renameGroup(this.group, name)
	}

	override accept(source: Source, ids: Array<string>) {
		void Calendars.moveToGroup(source, this.group, ids)
	}

	override get menu() {
		return html`
			<mitra-menu-item icon="trash-2" variant="danger" title=${t('Its calendars stay, in no group')} @click=${() => Calendars.deleteGroup(this.group)}>${t('Delete group')}</mitra-menu-item>
		`
	}

	override menuOf(source: Source) {
		return groupChoice(source)
	}
}

/** The calendars in no group, listed first and under no heading: a calendar dragged above the groups leaves its own. */
class Ungrouped extends CalendarGroup {
	get id() { return '' }
	get heading() { return undefined }
	get sources() { return Calendars.sourcesIn(undefined) }
	override get movable() { return false }

	override accept(source: Source, ids: Array<string>) {
		void Calendars.moveToGroup(source, undefined, ids)
	}

	override menuOf(source: Source) {
		return !Calendars.groups.length ? undefined : groupChoice(source)
	}
}

/** The person's own groups, in their order of them, whichever integrations the calendars come from. */
@calendarGrouping()
export class CustomGrouping extends CalendarGrouping {
	readonly key = 'custom'
	readonly label = t('Custom')
	readonly icon = 'list-tree'

	private readonly ungrouped = new Ungrouped()

	get groups() {
		return [this.ungrouped, ...Calendars.groups.map(group => this.groupOf(group, () => new CustomGroup(group)))]
	}

	reorder(ids: Array<string>) {
		void Calendars.reorderGroups(ids)
	}

	override create() {
		void Calendars.createGroup()
	}
}
