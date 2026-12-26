import { setting, ToggleSetting, userStorage } from '#features/settings/client/Setting.js'

const stored = userStorage('snapToWeekStart')

/** Whether the week view snaps to a week's first day: in view, it takes the first column, so no week starts in the middle. */
@setting()
export class SnapToWeekStartSetting extends ToggleSetting {
	/** Read on every scroll event, so straight from storage. */
	static get current() { return stored.read() ?? false }

	readonly heading = t('Snap to week start')
	readonly icon = 'calendar-range'
	readonly keywords = t('SnapToWeekStartSetting.Keywords')
	readonly page = 'calendar'
	override readonly section = t('Week')
	readonly fallback = false
	override get hint() { return t('When the first day of a week is in view, it moves to the first column. With room for a whole week, the view moves week by week.') }

	protected readonly storage = stored
}
