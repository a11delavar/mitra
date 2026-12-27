import { localeOf } from './i18n'

export type EntryColor = 'red' | 'orange' | 'yellow' | 'lime' | 'green' | 'blue' | 'purple' | 'pink' | 'grey'

/**
 * The week the homepage's drawn cards stand in, the one its captures are frozen in: that of Thursday 1 October 2026. Its
 * dates and hours are written as the page's language has them.
 */
export class SampleWeek {
	/** Today's weekday, counted from Monday. */
	static readonly today = 3

	private readonly locale: string

	constructor(language: string) {
		this.locale = localeOf(language)
	}

	/** `09:00`, or `9:00 AM` in a language with a 12-hour clock. */
	timeOf(hour: number) {
		return this.format(SampleWeek.today, hour, { timeStyle: 'short' })
	}

	/** A date and hour, `day` counted from the Monday of the week, written with `options`. The wall clock is kept as UTC. */
	format(day: number, hour: number, options: Intl.DateTimeFormatOptions) {
		return new Intl.DateTimeFormat(this.locale, { timeZone: 'UTC', ...options })
			.format(new Date(Date.UTC(2026, 8, 28 + day, 0, Math.round(hour * 60))))
	}
}
