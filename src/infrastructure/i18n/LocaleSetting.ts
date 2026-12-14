import { html, live } from '@a11d/lit'
import { Localizer, type LanguageCode } from '@3mo/localization'
import { ChoiceSetting, setting, userStorage, type SettingStorage } from '#features/settings/client/Setting.js'
import { AppLocale } from './AppLocale.js'
import { automaticOption } from './LocalePreview.js'

/**
 * The locale the app runs in, chosen as a language, with the region it is written in and each format chosen in the
 * preview's advanced view: `en`, which reads as the browser writes English, `en-GB`, or `en-GB-u-fw-sun`. Unchosen
 * (`''`, "Automatic"), each device reads as its browser does.
 * Applies at once, without a reload.
 */
@setting()
export class LocaleSetting extends ChoiceSetting<string> {
	private static readonly languages: Array<LanguageCode> = ['en', 'de', 'fr', 'es', 'pt', 'it', 'fa', 'zh', 'pl', 'nl', 'ar', 'ru', 'ja', 'ko', 'vi']

	/**
	 * @3mo/localization speaks a `?lang=` link's language (the website's links into the demo carry one), but only while
	 * the address holds it, and the calendar rewrites the address at once: a supported one is kept as the choice.
	 */
	static rememberLinkedLanguage() {
		if (new URLSearchParams(location.search).has('lang') && LocaleSetting.languages.includes(Localizer.locales.current.language as LanguageCode)) {
			const linked = Localizer.locales.current
			Localizer.locales.current = linked
			void LocaleSetting.account.write(String(linked))
		}
	}

	private static readonly account = userStorage('locale')

	/** A device shows the locale chosen for the account, its preferences included, and with none, its browser's. */
	static followAccount() {
		const chosen = LocaleSetting.account.read()
		if (chosen ? chosen !== AppLocale.chosen : AppLocale.selected !== undefined) {
			Localizer.locales.current = chosen
		}
	}

	/** The language's own name for itself. */
	private static label(code: LanguageCode) {
		const name = new Intl.DisplayNames([code], { type: 'language' }).of(code)
		return !name || name === code ? code.toUpperCase() : name.replace(/^./, first => first.toLocaleUpperCase(code))
	}

	readonly heading = t('Language')
	readonly icon = 'languages'
	readonly keywords = t('LocaleSetting.Keywords')
	readonly page = 'general'
	/** "Automatic": each device's browser. */
	readonly fallback = ''

	// Kept on the account, so every device and the agents read the one choice.
	protected readonly storage: SettingStorage<string> = {
		read: () => LocaleSetting.account.read(),
		write: async value => {
			Localizer.locales.current = value
			await LocaleSetting.account.write(value)
		},
	}

	/** The tag in force: the one chosen, else the browser's. */
	private get tag() {
		return this.value || AppLocale.chosen
	}

	/** "Automatic", then each language in its own name. */
	override get options() {
		return [
			{ value: '', label: String(t('Automatic')) },
			...LocaleSetting.languages.map(code => ({ value: code as string, label: LocaleSetting.label(code) })),
		]
	}

	/** `language`, keeping the region of the tag where the language is written there (English in Germany) and its preferences; none is "Automatic". */
	private setLanguage(language: string) {
		if (!language) {
			return this.set('')
		}
		const { region } = new Intl.Locale(this.tag)
		return this.set(AppLocale.with(this.tag, language, region && AppLocale.regionsOf(language).includes(region) ? region : undefined))
	}

	/** The palette switches the language alone, keeping its region where it can. */
	override get verbs() {
		const language = this.value && new Intl.Locale(this.value).language
		return this.options
			.filter(option => option.value !== language)
			.map(option => ({ heading: `${this.heading}: ${option.label}`, apply: () => this.setLanguage(option.value) }))
	}

	/** The language alone; the region is a choice of the advanced view, beside the other formats. */
	override get control() {
		return html`
			<mitra-select label=${this.heading} .value=${live(this.value && new Intl.Locale(this.value).language)} @change=${(e: CustomEvent<string>) => void this.setLanguage(e.detail)}>
				${automaticOption(LocaleSetting.label(AppLocale.browserLanguage as LanguageCode), !this.value)}
				${this.options.filter(option => option.value).map(option => html`<mitra-option .value=${option.value}>${option.label}</mitra-option>`)}
			</mitra-select>
		`
	}

	override get details() {
		return html`
			<mitra-locale-preview .value=${this.tag}
				@change=${(e: CustomEvent<string>) => void this.set(e.detail)}
			></mitra-locale-preview>
		`
	}
}
