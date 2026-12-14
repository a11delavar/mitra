import { Component, component, css, html, live, nothing, property, state, type HTMLTemplateResult } from '@a11d/lit'
import { DateTime } from '@3mo/date-time'
import { Localizer } from '@3mo/localization'
import { deviceStorage } from '#features/settings/client/Setting.js'
import { TimeZone } from '#features/time/TimeZone.js'
import { AppLocale } from './AppLocale.js'
import { LocalePreference } from './LocalePreference.js'

/**
 * What the locale in force changes, read the way Mitra writes it: dates, times, the week, numbers, the calendar and the
 * names of time zones. Shown under the setting, since a region's differences (Austria's "Jänner", Switzerland's
 * "1'234.5") rarely show in one sample date. Opened, the parts a tag can choose otherwise than its language (the region,
 * the calendar, the clock, the week's first day, the digits) are a row each above it, chosen in place, each option written
 * as it would read; a choice is announced as `change` with the whole new tag.
 */
/** A picker's "Automatic" option, what it gives muted beside it, in the list and in the field while it is in force. */
export function automaticOption(gives: unknown, inForce: boolean) {
	return html`
		${!inForce ? nothing : html`<span slot="value">${t('Automatic')} <span class="automatic">${gives}</span></span>`}
		<mitra-option .value=${''} label=${t('Automatic')}>${t('Automatic')}<span slot="detail">${gives}</span></mitra-option>
	`
}

@component('mitra-locale-preview')
export class LocalePreview extends Component {
	/** The tag chosen, preferences included; the browser's region is left out while none is chosen. */
	@property() value = ''

	/** Whether this device shows each part that can be chosen on its own row, rather than the one picker's sample alone. */
	private static readonly detailed = deviceStorage<boolean>('Mitra.Settings.LocaleDetailed')

	@state() private open = LocalePreview.detailed.read() ?? false

	private toggle() {
		this.open = !this.open
		LocalePreview.detailed.write(this.open || undefined)
	}

	/** Zones whose names tell regions apart, shown beside the device's own, each with its city. */
	private static readonly zones = ['America/New_York', 'Europe/London', 'Europe/Berlin', 'Asia/Tokyo']

	protected override createRenderRoot() { return this }

	static override get styles() {
		return css`
			mitra-select > [slot=value] > .automatic {
				color: var(--color-text-muted);
			}

			mitra-locale-preview {
				--_fold: 0.3s cubic-bezier(0.1, 0.9, 0.2, 1);
				display: block;
				interpolate-size: allow-keywords;

				/* What folds away, the choices or the lines they show, closes to nothing and opens from it. */
				.choices, dl > [data-folds] {
					/* Only across: the rows reach past the list to the card's edges. Chromium has no \`overflow-block\`. */
					overflow-x: visible;
					overflow-y: clip;
					@media (prefers-reduced-motion: no-preference) {
						transition: block-size var(--_fold), opacity 0.2s ease, display 0.3s allow-discrete;
					}
				}

				> .choices {
					&:not([data-open]) {
						display: none;
						block-size: 0;
						opacity: 0;
					}

					@starting-style {
						block-size: 0;
						opacity: 0;
					}

					> li > .end {
						font-variant-numeric: tabular-nums;
						text-align: end;

						mitra-select {
							min-inline-size: 7rem;
							font-weight: 400;
						}
					}
				}

				/* Across the card, on the label's column, parted from the choices once they show. */
				> dl {
					display: grid;
					grid-template-columns: max-content minmax(0, 1fr) auto;
					row-gap: 0.25rem;
					margin: 0 -0.875rem;
					padding-block: 0.625rem;
					padding-inline: calc(1.375rem + 0.875rem * 2) 0.875rem;
					border-block-start: 1px solid transparent;
					font-size: 0.75rem;
					transition: border-color 0.2s;

					> div {
						grid-column: 1 / -1;
						display: grid;
						grid-template-columns: subgrid;
						column-gap: 1rem;

						&[data-folds] {
							@starting-style {
								block-size: 0;
								opacity: 0;
							}
						}
					}

					dt {
						color: var(--color-text-muted);
					}

					dd {
						margin: 0;
						font-variant-numeric: tabular-nums;
					}
				}

				> .choices[data-open] + dl {
					border-block-start-color: color-mix(in srgb, var(--color-text) 8%, transparent);

					> [data-folds] {
						display: none;
						block-size: 0;
						opacity: 0;
					}
				}

				/* On the last line, centred on it and adding no height of its own. */
				.more {
					grid-column: 3;
					align-self: center;
					margin-block: calc(var(--control-height) / -2);
					/* Worded like the lines around it, coming forward only under the pointer. */
					color: var(--color-text-muted);
					font-size: inherit;
					font-weight: 400;
					transition: color 0.2s;

					&:hover {
						color: var(--color-text);
					}

					mitra-icon {
						transition: rotate var(--_fold);
					}

					&[data-open] mitra-icon {
						rotate: 180deg;
					}
				}

				.zones {
					display: flex;
					flex-wrap: wrap;
					column-gap: 0.75rem;

					.city {
						color: var(--color-text-muted);
					}
				}
			}
		`
	}

	private get locale() {
		return Localizer.locales.current
	}

	// January, where regions name the month differently ("Jänner"), at five past one, which tells the clocks apart.
	private get sample() {
		return DateTime.from(Temporal.PlainDate.from({ year: new Date().getFullYear(), month: 1, day: 9 })
			.toZonedDateTime({ timeZone: new DateTime().timeZone, plainTime: '13:05' }).epochMilliseconds)
	}

	private weekday(dayOfWeek: number) {
		return Temporal.PlainDate.from('2024-01-01').add({ days: dayOfWeek - 1 }).toLocaleString(String(this.locale), { weekday: 'long' })
	}

	private get date() {
		const sample = this.sample
		return `${sample.format({ dateStyle: 'full' })} · ${sample.format({ year: 'numeric', month: '2-digit', day: '2-digit' })}`
	}

	private get week() {
		const { firstDay } = this.locale.getWeekInfo()
		return t('${from} to ${to}', { from: this.weekday(firstDay), to: this.weekday((firstDay + 5) % 7 + 1) })
	}

	private get weekend() {
		return this.locale.getWeekInfo().weekend.map(day => this.weekday(day)).format()
	}

	private get numbers() {
		return `${(1234.5).format({ useGrouping: true })} · ${(67.5).formatAsPercent()}`
	}

	private get calendar() {
		return new Intl.DisplayNames([this.locale], { type: 'calendar' }).of(DateTime.getCalendar()) ?? ''
	}

	private get zones() {
		return html`<span class="zones">${[...new Set([TimeZone.deviceId, ...LocalePreview.zones].map(id => TimeZone.of(id)))]
			.map(zone => zone.name(this.locale))
			.map(zone => html`<span><span class="city">${zone.city}</span> ${zone.short}</span>`)}</span>`
	}

	/** A row's own `change` stops here: in the light DOM it would reach the setting as the whole tag. */
	private choose(event: Event, value: string) {
		event.stopPropagation()
		this.value = value
		this.dispatchEvent(new CustomEvent('change', { detail: value, bubbles: true, composed: true }))
	}

	// Both states stay rendered, so opening and closing fold in CSS: the choices open above, and the lines they show close below.
	protected override get template() {
		const [calendar, weekStart, clock, digits] = LocalePreference.all
		return html`
			<ul class="choices" ?data-open=${this.open}>
				${this.row(t('Region'), this.region)}
				${this.row(calendar.heading, this.preference(calendar))}
				${this.row(clock.heading, this.preference(clock))}
				${this.row(weekStart.heading, this.preference(weekStart))}
				${this.row(digits.heading, this.preference(digits))}
			</ul>
			<dl>
				${this.fact(t('Date'), this.date)}
				${this.fact(t('Time'), this.sample.format({ timeStyle: 'short' }), true)}
				${this.fact(t('Week'), this.week, true)}
				${this.fact(t('Weekend'), this.weekend)}
				${this.fact(t('Numbers'), this.numbers)}
				${this.fact(t('Calendar'), this.calendar, true)}
				${this.fact(t('Time zone names'), this.zones, false, html`
					<mitra-button class="more" variant="plain" ?data-open=${this.open} @click=${() => this.toggle()}>
						${this.open ? t('Simplified') : t('Advanced')}
						<mitra-icon icon="chevron-down"></mitra-icon>
					</mitra-button>
				`)}
			</dl>
		`
	}

	/** A line of the sample; one a choice shows itself (`folds`) leaves while the choices are open. */
	private fact(label: unknown, value: unknown, folds = false, end?: unknown) {
		return html`
			<div ?data-folds=${folds}>
				<dt>${label}</dt>
				<dd>${value}</dd>
				${end}
			</div>
		`
	}

	private row(label: unknown, value: unknown) {
		return html`
			<li>
				<span></span>
				<span class="text"><span class="label">${label}</span></span>
				<span class="end">${value}</span>
			</li>
		`
	}

	/** The region the tag names, else "Automatic", the browser's for the language; the tag's preferences stay. */
	private get region(): HTMLTemplateResult {
		const tag = new Intl.Locale(this.value)
		const automatic = AppLocale.regionName(AppLocale.automaticRegionOf(tag.language), this.locale)
		const regions = AppLocale.regionsOf(tag.language)
			.map(region => ({ value: region, name: AppLocale.regionName(region, this.locale) }))
			.sort((a, b) => a.name.localeCompare(b.name, this.locale.baseName))
		return html`
			<mitra-select label=${t('Region')} .value=${live(tag.region ?? '')}
				@change=${(e: CustomEvent<string>) => this.choose(e, AppLocale.with(this.value, tag.language, e.detail || undefined))}
			>
				${automaticOption(automatic, !tag.region)}
				${regions.map(region => html`<mitra-option .value=${region.value}>${region.name}</mitra-option>`)}
			</mitra-select>
		`
	}

	/** "Automatic", what the language and region give, then each value as it reads. */
	private preference(preference: LocalePreference) {
		const automatic = preference.label(preference.automatic(this.locale), this.locale)
		return html`
			<mitra-select label=${preference.heading} .value=${live(preference.of(this.value) ?? '')}
				@change=${(e: CustomEvent<string>) => this.choose(e, preference.in(this.value, e.detail || undefined))}
			>
				${automaticOption(automatic, preference.of(this.value) === undefined)}
				${preference.values(this.locale).map(value => html`
					<mitra-option .value=${value}>${preference.label(value, this.locale)}</mitra-option>
				`)}
			</mitra-select>
		`
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-locale-preview': LocalePreview
	}
}
