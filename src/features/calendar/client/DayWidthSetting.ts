import { html, live } from '@a11d/lit'
import { Localizer } from '@3mo/localization'
import { Setting, setting, userStorage } from '#features/settings/client/Setting.js'
import { PageState } from '#infrastructure/http/PageState.js'

/**
 * How wide the week view wants a day, in rem. A width rather than a count, so each screen shows as many whole days as
 * fit it (a phone one). Its row says how many fit this window.
 */
@setting()
export class DayWidthSetting extends Setting<number> {
	/** The width in force, a slider's drag included before it is saved. */
	static get current() { return DayWidthSetting.fit(DayWidthSetting.preview ?? new DayWidthSetting().value) }

	/** What a slider being dragged shows the week, unsaved. */
	private static preview?: number

	/** How many days the week view shows, as CSS last settled it; none until a week view has laid out. */
	private static shown?: number

	/** The week view settled on `days`; the row redraws only when that changes. */
	static measured(days: number) {
		if (days !== DayWidthSetting.shown) {
			DayWidthSetting.shown = days
			PageState.changed()
		}
	}

	/** Kept within what a day can be, rounded to a hundredth of a rem. */
	static fit(width: number) {
		return Math.round(Math.min(DayWidthSetting.widest, Math.max(DayWidthSetting.narrowest, width)) * 100) / 100
	}

	/** Wide enough for a day's name. */
	private static readonly narrowest = 8

	/** The value beside the slider keeps room for this reading, so the slider holds still. */
	private static readonly widest = 24

	readonly heading = t('Day width')
	readonly icon = 'move-horizontal'
	readonly keywords = t('DayWidthSetting.Keywords')
	readonly page = 'calendar'
	override readonly section = t('Week')
	override get hint() { return t('Narrower days show more of the week.') }

	/** "This window has room for **6 days**", the count marked inside the sentence each language builds around it. */
	override get note() {
		if (DayWidthSetting.shown === undefined) {
			return undefined
		}
		const days = String(t('${count:pluralityNumber} days', { count: DayWidthSetting.shown }))
		const [before = '', after = ''] = String(t('This window has room for ${days}.', { days: '\u0000' })).split('\u0000')
		return html`${before}<b>${days}</b>${after}`
	}
	readonly fallback = 10

	protected readonly storage = userStorage('dayWidth')

	override get control() {
		const width = DayWidthSetting.current
		return html`
			<span class="value">
				<span>${this.reading(width)}</span>
				<span aria-hidden="true" data-sizer>${this.reading(DayWidthSetting.widest)}</span>
			</span>
			<mitra-slider label=${this.heading} min=${DayWidthSetting.narrowest} max=${DayWidthSetting.widest} step="1" mark=${this.fallback} markLabel=${t('Default')} .value=${live(width)}
				@input=${(e: Event) => this.drag(Number((e.currentTarget as HTMLInputElement).value))}
				@change=${(e: CustomEvent<number>) => this.save(e.detail)}
			></mitra-slider>
		`
	}

	private reading(width: number) {
		return `${new Intl.NumberFormat(Localizer.locales.current).format(width)} rem`
	}

	private drag(width: number) {
		DayWidthSetting.preview = DayWidthSetting.fit(width)
		PageState.changed()
	}

	private save(width: number) {
		DayWidthSetting.preview = undefined
		void this.set(DayWidthSetting.fit(width))
	}
}
