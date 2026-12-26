import { calendarViews, type CalendarView } from '#features/calendar/CalendarView.js'
import { Stylesheet } from '#features/customization/Stylesheet.js'

/**
 * Persisted contract for user preferences (`User.settings`).
 * Only deviations from code defaults are persisted (omitted = default, null = explicit none).
 */
export class UserSettings {
	/** Initial calendar view. */
	defaultView?: CalendarView
	/** Default duration in minutes for new timed entries. */
	defaultDurationMinutes?: number
	/** Grid snap granularity in minutes for time edits and gestures. */
	snapMinutes?: number
	/** How wide, in rem, the week view wants a day: each screen shows as many whole days as fit (at least one). */
	dayWidth?: number
	/** Whether the week view snaps to a week's first day, in view taking the first column. */
	snapToWeekStart?: boolean
	/** Lead time in minutes before an event's start for its default reminder (null = none). */
	defaultReminderMinutes?: number | null
	/** Lead time in minutes before a task's anchor for its default reminder (0 = at the time, null = none). */
	defaultTaskReminderMinutes?: number | null
	/** Whether done tasks are hidden from calendar views. */
	hideDoneTasks?: boolean
	/** Whether cancelled tasks and events are hidden from calendar views. */
	hideCancelled?: boolean
	/** Whether availability is hidden from the week view. */
	hideAvailability?: boolean
	/** The key of the grouping the sidebar lists the calendars by. Which keys there are is the browser's to say: the groupings are registered there (`CalendarGrouping.of`). */
	calendarGrouping?: string
	/** The language the app is shown in and the region it is written in (a BCP 47 tag: `fa`, `en-GB`), on every device. */
	locale?: string
	/** The account's own stylesheet over Mitra's, without `@import`. */
	customCss?: string
	/** Whether the account's stylesheet is worn, stored only when it is turned off. */
	customCssEnabled?: boolean

	/**
	 * Sanitizes user settings input, dropping unknown keys and out-of-range values.
	 * Returns undefined when empty to keep database column NULL.
	 */
	static sanitize(input: unknown): UserSettings | undefined {
		const incoming = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>
		const settings: UserSettings = {}
		const minutes = (value: unknown, max: number) =>
			typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= max

		if (calendarViews.includes(incoming.defaultView as CalendarView)) {
			settings.defaultView = incoming.defaultView as CalendarView
		}
		if (minutes(incoming.defaultDurationMinutes, 24 * 60)) {
			settings.defaultDurationMinutes = incoming.defaultDurationMinutes as number
		}
		if (minutes(incoming.snapMinutes, 60)) {
			settings.snapMinutes = incoming.snapMinutes as number
		}
		if (typeof incoming.dayWidth === 'number' && Number.isFinite(incoming.dayWidth) && incoming.dayWidth > 0) {
			settings.dayWidth = incoming.dayWidth
		}
		if (typeof incoming.snapToWeekStart === 'boolean') {
			settings.snapToWeekStart = incoming.snapToWeekStart
		}
		const reminderMinutes = (value: unknown) =>
			value === null || (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 28 * 24 * 60)
		if ('defaultReminderMinutes' in incoming && reminderMinutes(incoming.defaultReminderMinutes)) {
			settings.defaultReminderMinutes = incoming.defaultReminderMinutes as number | null
		}
		if ('defaultTaskReminderMinutes' in incoming && reminderMinutes(incoming.defaultTaskReminderMinutes)) {
			settings.defaultTaskReminderMinutes = incoming.defaultTaskReminderMinutes as number | null
		}
		if (typeof incoming.hideDoneTasks === 'boolean') {
			settings.hideDoneTasks = incoming.hideDoneTasks
		}
		if (typeof incoming.hideCancelled === 'boolean') {
			settings.hideCancelled = incoming.hideCancelled
		}
		if (typeof incoming.hideAvailability === 'boolean') {
			settings.hideAvailability = incoming.hideAvailability
		}
		if (typeof incoming.calendarGrouping === 'string' && incoming.calendarGrouping.length <= 64) {
			settings.calendarGrouping = incoming.calendarGrouping
		}
		if (typeof incoming.locale === 'string' && incoming.locale.length <= 64) {
			try {
				settings.locale = String(new Intl.Locale(incoming.locale))
			} catch {
				// Not a BCP 47 tag: left out like any other value out of range.
			}
		}
		const css = Stylesheet.sanitize(incoming.customCss)
		if (css) {
			settings.customCss = css
		}
		if (incoming.customCssEnabled === false) {
			settings.customCssEnabled = false
		}
		return Object.keys(settings).length ? settings : undefined
	}
}
