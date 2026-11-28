import { ChoiceSetting, setting, userStorage, type SettingStorage } from '#features/settings/client/Setting.js'
import { CalendarGrouping } from './CalendarGrouping.js'

/** Which grouping the sidebar lists the calendars by (stored per user, as the grouping's key). */
@setting()
export class CalendarGroupingSetting extends ChoiceSetting<CalendarGrouping> {
	static get current() {
		return new CalendarGroupingSetting().value
	}

	private static readonly key = userStorage('calendarGrouping')

	readonly heading = t('Group Calendars By')
	readonly icon = 'list-tree'
	readonly keywords = t('CalendarGroupingSetting.Keywords')
	readonly page = 'calendar'
	override get hint() { return t('The headings the sidebar lists your calendars under') }

	/** The first one registered. */
	get fallback() { return CalendarGrouping.all[0]! }

	/** Kept by key and read back through the groupings registered, so a key none of them answers to is no choice. */
	protected readonly storage: SettingStorage<CalendarGrouping> = {
		read: () => CalendarGrouping.of(CalendarGroupingSetting.key.read()),
		write: grouping => CalendarGroupingSetting.key.write(grouping?.key),
	}

	override get options() {
		return CalendarGrouping.all.map(grouping => ({ value: grouping, label: grouping.label }))
	}
}
