import { Localizer } from '@3mo/localization'
import { deviceStorage } from '#features/settings/client/Setting.js'

/**
 * One BCP 47 tag: its language picks the words, its region how dates, times, numbers and weeks read; without one,
 * @3mo/localization adopts the browser's region for that language. A region is a format, never a time zone.
 */
export class AppLocale {
	/** Where @3mo/localization stores the tag. */
	private static readonly stored = deviceStorage<string>('Localizer.Language')

	/** The tag this device keeps, unless the browser's is in force. */
	static get selected(): string | undefined {
		try {
			return AppLocale.stored.read()
		} catch {
			return undefined
		}
	}

	/** The region chosen in the app, unless the browser's is in force. */
	private static get chosenRegion() {
		const tag = AppLocale.selected
		return tag ? new Intl.Locale(tag).region : undefined
	}

	/** The language the browser's first preference names, which is in force while none is chosen. */
	static get browserLanguage() {
		return new Intl.Locale(navigator.languages[0] ?? 'en').language
	}

	/** The tag chosen in the app: the language, the region where one is chosen, and the tag's `-u-` preferences. */
	static get chosen() {
		const current = Localizer.locales.current
		return AppLocale.with(String(current), current.language, AppLocale.chosenRegion)
	}

	/** `tag` in `language`, written as in `region` or with none, keeping its `-u-` preferences. */
	static with(tag: string, language: string, region: string | undefined) {
		const locale = new Intl.Locale(tag)
		return String(new Intl.Locale(`${language}${region ? `-${region}` : ''}${String(locale).slice(locale.baseName.length)}`))
	}

	/**
	 * The region a language reads as while none is chosen: that of the browser's first preference in the language
	 * naming one, as @3mo/localization adopts it, else where the engine writes the language without one.
	 */
	static automaticRegionOf(language: string): string {
		const preference = navigator.languages.map(tag => new Intl.Locale(tag)).find(preference => preference.language === language && preference.region)
		return preference?.region ?? new Intl.Locale(language).maximize().region ?? '001'
	}

	/** Regions that are no country: the world, Europe and Latin America, each with a variant of some languages. */
	private static readonly areas = ['001', '150', '419']

	/** A region's name in `locale`, with the areas named where the engine has no name for them. */
	static regionName(region: string, locale: Intl.Locale) {
		const name = new Intl.DisplayNames([locale], { type: 'region', fallback: 'none' }).of(region)
		return name ?? String(({ '001': t('World'), '150': t('Europe'), '419': t('Latin America') } as Record<string, unknown>)[region] ?? region)
	}

	private static candidates?: ReadonlyArray<string>
	private static readonly regionsByLanguage = new Map<string, ReadonlyArray<string>>()

	/**
	 * The regions the browser holds `language`'s formats for, countries and areas like Europe (`150`) alike. Intl has no
	 * list of them: a tag the engine has no data for resolves to a shorter one (`de-US` to `de`), so every region is tried.
	 */
	static regionsOf(language: string): ReadonlyArray<string> {
		let regions = AppLocale.regionsByLanguage.get(language)
		if (!regions) {
			const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
			const names = new Intl.DisplayNames(['en'], { type: 'region', fallback: 'none' })
			// The areas go in whether or not the engine names them: Chromium has English for Europe (`150`) but no name for it.
			AppLocale.candidates ??= [...letters.flatMap(first => letters.map(second => first + second)).filter(code => names.of(code)), ...AppLocale.areas]
			regions = AppLocale.candidates.filter(region => new Intl.DateTimeFormat(`${language}-${region}`).resolvedOptions().locale === `${language}-${region}`)
			AppLocale.regionsByLanguage.set(language, regions)
		}
		return regions
	}
}
