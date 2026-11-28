import { html, live, type HTMLTemplateResult } from '@a11d/lit'
import { SaveInstanceSettings, SaveSettings } from '#operations'
import { termsMatch } from '#features/commands/termsMatch.js'
import { session } from '#infrastructure/http/PageSession.js'
import { LocalizedRegistry } from '#infrastructure/i18n/LocalizedRegistry.js'
import { PageState } from '#infrastructure/http/PageState.js'
import { type UserSettings } from '../UserSettings.js'
import { type InstanceSettings } from '../InstanceSettings.js'

/** The dialog's pages, in the order its side panel lists them. */
export const settingsPages = ['general', 'calendar', 'entries', 'notifications', 'ai', 'administration'] as const

export type SettingsPageId = typeof settingsPages[number]

/** A page's title and icon facts. */
export function settingsPage(id: SettingsPageId): { title: string, icon: string } {
	switch (id) {
		case 'general': return { title: t('General'), icon: 'settings-2' }
		case 'calendar': return { title: t('Calendar'), icon: 'calendar-days' }
		case 'entries': return { title: t('Entries'), icon: 'plus' }
		case 'notifications': return { title: t('Notifications'), icon: 'bell' }
		case 'ai': return { title: t('AI'), icon: 'cpu-ai' }
		case 'administration': return { title: t('Administration'), icon: 'shield' }
	}
}

/** Persistence abstraction for setting values (`undefined` represents unchosen default). */
export interface SettingStorage<T> {
	read(): T | undefined
	write(value: T | undefined): Promise<void> | void
}

/** Per-user server storage in `User.settings` JSON column. */
export function userStorage<K extends keyof UserSettings>(key: K): SettingStorage<Exclude<UserSettings[K], undefined>> {
	return {
		read: () => session.settings[key] as Exclude<UserSettings[K], undefined> | undefined,
		async write(value) {
			const settings = { ...session.settings }
			if (value === undefined) {
				delete settings[key]
			} else {
				settings[key] = value
			}
			await session.keepUser(SaveSettings.call({ settings }))
		},
	}
}

/** Server storage for everyone on the instance, in `State`, which only an administrator writes. */
export function instanceStorage<K extends keyof InstanceSettings>(key: K): SettingStorage<Exclude<InstanceSettings[K], undefined>> {
	return {
		read: () => session.instanceSettings[key] as Exclude<InstanceSettings[K], undefined> | undefined,
		async write(value) {
			const settings = { ...session.instanceSettings }
			if (value === undefined) {
				delete settings[key]
			} else {
				settings[key] = value
			}
			await session.keepInstanceSettings(SaveInstanceSettings.call({ settings }))
		},
	}
}

/**
 * Per-device local storage under `Mitra.<Area>.<Thing>` key, for every preference a device keeps, a setting's or a view's
 * own. A value kept as plain text before reads as itself, and a browser refusing storage keeps nothing rather than failing.
 */
export function deviceStorage<T>(key: string): SettingStorage<T> {
	return {
		read() {
			let stored: string | null
			try {
				stored = localStorage.getItem(key)
			} catch {
				return undefined
			}
			try {
				return stored === null ? undefined : JSON.parse(stored) as T
			} catch {
				return stored as T
			}
		},
		write(value) {
			try {
				if (value === undefined) {
					localStorage.removeItem(key)
				} else {
					localStorage.setItem(key, JSON.stringify(value))
				}
			} catch {
				// Storage refused: the preference lasts until the page reloads.
			}
		},
	}
}

/** Action contributed by a setting to the command palette. */
export interface SettingVerb {
	heading: string
	apply(): unknown
}

const registry = new LocalizedRegistry<Setting<unknown>>()

/** Registers a {@link Setting} class in page display order. */
export const setting = () => (constructor: new () => Setting<unknown>) => registry.add(constructor)

/** Every setting this build offers, as live instances. */
export function settings() {
	return registry.all
}

/**
 * Base class for customizable preferences.
 * Facts are declared as readonly fields (rebuilt on language change); live state uses getters.
 * Only deviations from `fallback` are persisted.
 */
export abstract class Setting<T> {
	/** The row's label, and the first thing its search matches. */
	abstract readonly heading: string

	/** Its lucide glyph, in the row's leading gutter. */
	abstract readonly icon: string

	/** Extra search terms (`<Class>.Keywords` blob). */
	abstract readonly keywords?: string

	/** Which page of the dialog renders it. */
	abstract readonly page: SettingsPageId

	/** The subsection of its page it sits in (a calendar view's name), under the page's own rows; none for those. */
	readonly section?: string

	/** Its heading where its section is not in sight (the command palette): `Week · Connector lines`. */
	get qualifiedHeading() {
		return this.section ? `${this.section} · ${this.heading}` : this.heading
	}

	/** The value in force when the user has never chosen: the code's own default, never stored. */
	abstract readonly fallback: T

	protected abstract readonly storage: SettingStorage<T>

	/** Muted secondary description below label. */
	get hint(): string | undefined { return undefined }

	/** A sentence after the hint on what the value means here and now; its `<b>` is in the text's own colour. */
	get note(): HTMLTemplateResult | undefined { return undefined }

	/** What is in force right now. `undefined` from storage delegates to fallback. */
	get value(): T {
		const stored = this.storage.read()
		return stored === undefined ? this.fallback : stored
	}

	/** Whether the user has explicitly chosen a value here. */
	get chosen() {
		return this.storage.read() !== undefined
	}

	/** Whether this setting is available on the current device/browser. */
	get applies() { return true }

	/** Matches query against heading, hint, keywords, and page title using termsMatch. */
	matches(query: string) {
		return termsMatch(query, `${settingsPage(this.page).title} ${this.section ?? ''} ${this.heading} ${this.hint ?? ''} ${this.keywords ?? ''}`)
	}

	async set(value: T) {
		try {
			await this.storage.write(Object.is(value, this.fallback) ? undefined : value)
		} catch (error) {
			console.error(`Saving the "${this.heading}" setting failed:`, error)
		}
		PageState.changed()
	}

	private static revealer?: (setting: Setting<unknown>) => unknown

	/** The page that can open the settings dialog on one setting registers how. */
	static revealWith(revealer: (setting: Setting<unknown>) => unknown) {
		Setting.revealer = revealer
	}

	/** Opens the settings dialog on this setting, highlighted. */
	reveal() {
		return Setting.revealer?.(registry.all.find(setting => setting.constructor === this.constructor) ?? this)
	}

	/** Verbs contributed by this setting to the command palette. */
	get verbs(): Array<SettingVerb> { return [] }

	/** The control the row's trailing cell renders. */
	abstract get control(): HTMLTemplateResult

	/** Optional full-width content rendered beneath the setting row. */
	get details(): HTMLTemplateResult | undefined { return undefined }

	/** Row leading icon or custom graphic. */
	get glyph(): unknown {
		return html`<mitra-icon icon=${this.icon}></mitra-icon>`
	}
}

/** Boolean setting rendering a switch toggle. */
export abstract class ToggleSetting extends Setting<boolean> {
	override get verbs() {
		return [{
			heading: String(t('${setting}: ${value}', { setting: this.qualifiedHeading, value: this.value ? t('Toggle.Off') : t('Toggle.On') })),
			apply: () => this.set(!this.value),
		}]
	}

	override get control() {
		return html`
			<mitra-switch label=${this.heading} ?checked=${live(this.value)} @change=${(e: CustomEvent<boolean>) => void this.set(e.detail)}></mitra-switch>
		`
	}
}

/** Multi-option setting rendering a select. */
export abstract class ChoiceSetting<T> extends Setting<T> {
	/** Values and labels on offer in picker display order. */
	abstract get options(): Array<{ value: T, label: string }>

	override get verbs() {
		return this.options
			.filter(option => !Object.is(option.value, this.value))
			.map(option => ({ heading: String(t('${setting}: ${value}', { setting: this.qualifiedHeading, value: option.label })), apply: () => this.set(option.value) }))
	}

	override get control() {
		return html`
			<mitra-select label=${this.heading} .value=${live(this.value)} @change=${(e: CustomEvent<T>) => void this.set(e.detail)}>
				${this.options.map(option => html`<mitra-option .value=${option.value}>${option.label}</mitra-option>`)}
			</mitra-select>
		`
	}
}
