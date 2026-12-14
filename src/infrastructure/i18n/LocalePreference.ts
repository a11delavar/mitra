/**
 * One way a locale reads that its region decides unless the tag says otherwise: a Unicode extension keyword (`-u-fw-sun`),
 * set apart from the language and region, so English read as in Germany can still start its week on Sunday.
 */
export abstract class LocalePreference {
	/** The keyword in the tag, two letters after `-u-`. */
	abstract readonly key: string

	abstract readonly heading: string

	/** The values offered, in order. */
	abstract values(locale: Intl.Locale): ReadonlyArray<string>

	/** A value as the reader sees it, in `locale`. */
	abstract label(value: string, locale: Intl.Locale): string

	/** The value `locale` takes where its tag names none. */
	abstract automatic(locale: Intl.Locale): string

	/** The keywords of `tag`'s `-u-` extension, each key with its type. */
	static keywordsOf(tag: string) {
		const locale = new Intl.Locale(tag)
		const extension = String(locale).slice(locale.baseName.length).match(/-u((?:-[a-z\d]{2,8})*)/i)?.[1] ?? ''
		const keywords = new Map<string, string>()
		let key: string | undefined
		for (const part of extension.split('-').filter(Boolean)) {
			if (part.length === 2) {
				key = part
				keywords.set(key, '')
			} else if (key) {
				keywords.set(key, keywords.get(key) ? `${keywords.get(key)}-${part}` : part)
			}
		}
		return keywords
	}

	/** The value `tag` names for this keyword, if any. */
	of(tag: string) {
		return LocalePreference.keywordsOf(tag).get(this.key) || undefined
	}

	/** `tag` naming `value` for this keyword, or none, keeping its other keywords. */
	in(tag: string, value: string | undefined) {
		const keywords = LocalePreference.keywordsOf(tag)
		if (value) {
			keywords.set(this.key, value)
		} else {
			keywords.delete(this.key)
		}
		const extension = [...keywords].map(([key, type]) => type ? `${key}-${type}` : key).join('-')
		const { baseName } = new Intl.Locale(tag)
		return String(new Intl.Locale(extension ? `${baseName}-u-${extension}` : baseName))
	}

	/** `locale` as its language and region read it, without this keyword. */
	protected regional(locale: Intl.Locale) {
		return new Intl.Locale(this.in(String(locale), undefined))
	}

	/** Every preference a tag can name. */
	static get all() {
		return [new CalendarSystem(), new WeekStart(), new Clock(), new Digits()] as const
	}
}

/** The calendar (`ca`) every date is read in, as Persian reads in the Solar Hijri one; a second calendar beside it is another matter. */
class CalendarSystem extends LocalePreference {
	readonly key = 'ca'
	readonly heading = t('Calendar')

	// ISO 8601 is the Gregorian calendar with Monday weeks, which the first day of the week already chooses.
	values(locale: Intl.Locale) {
		return Intl.supportedValuesOf('calendar')
			.filter(calendar => calendar !== 'iso8601')
			.sort((a, b) => this.label(a, locale).localeCompare(this.label(b, locale), locale.baseName))
	}

	label(value: string, locale: Intl.Locale) {
		return new Intl.DisplayNames([locale.baseName], { type: 'calendar' }).of(value) ?? value
	}

	automatic(locale: Intl.Locale) {
		return new Intl.DateTimeFormat(this.regional(locale)).resolvedOptions().calendar
	}
}

/** The first day of the week (`fw`): where every grid starts. */
class WeekStart extends LocalePreference {
	private static readonly days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

	readonly key = 'fw'
	readonly heading = t('First day of the week')

	values() {
		return WeekStart.days
	}

	label(value: string, locale: Intl.Locale) {
		const dayOfWeek = WeekStart.days.indexOf(value) + 1
		return Temporal.PlainDate.from('2024-01-01').add({ days: dayOfWeek - 1 }).toLocaleString(locale.baseName, { weekday: 'long' })
	}

	automatic(locale: Intl.Locale) {
		return WeekStart.days[this.regional(locale).getWeekInfo().firstDay - 1]!
	}
}

/** The clock (`hc`): 12 or 24 hours, which every time follows, as no view forces one. */
class Clock extends LocalePreference {
	readonly key = 'hc'
	readonly heading = t('Clock')

	values() {
		return ['h12', 'h23']
	}

	label(value: string, locale: Intl.Locale) {
		// Five past one in the afternoon tells the clocks apart.
		return Temporal.PlainTime.from('13:05').toLocaleString(`${locale.baseName}-u-hc-${value}`, { timeStyle: 'short' })
	}

	automatic(locale: Intl.Locale) {
		const { hourCycle } = new Intl.DateTimeFormat(this.regional(locale), { timeStyle: 'short' }).resolvedOptions()
		return hourCycle === 'h11' || hourCycle === 'h12' ? 'h12' : 'h23'
	}
}

/** The digits (`nu`) numbers and dates are written in: Latin ones in Persian, or Persian ones in English. */
class Digits extends LocalePreference {
	/** Latin and the digits of the scripts Mitra speaks, with whatever the language writes on its own. */
	private static readonly systems = ['latn', 'arab', 'arabext', 'hanidec']

	readonly key = 'nu'
	readonly heading = t('Digits')

	values(locale: Intl.Locale) {
		return [...new Set([...Digits.systems, this.automatic(locale)])]
	}

	label(value: string) {
		return (1234567890).toLocaleString(`en-u-nu-${value}`, { useGrouping: false })
	}

	automatic(locale: Intl.Locale) {
		return new Intl.NumberFormat(this.regional(locale)).resolvedOptions().numberingSystem
	}
}
