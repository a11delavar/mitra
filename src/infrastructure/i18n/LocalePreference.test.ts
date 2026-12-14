import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import '@3mo/localization'
import { LocalePreference } from './LocalePreference.js'

const [calendar, weekStart, clock, digits] = LocalePreference.all

describe('LocalePreference', () => {
	it('sets a keyword in the tag, keeping its language, region and other keywords', () => {
		assert.equal(weekStart.in('en-DE', 'sun'), 'en-DE-u-fw-sun')
		assert.equal(clock.in('en-DE-u-fw-sun', 'h12'), 'en-DE-u-fw-sun-hc-h12')
		assert.equal(weekStart.in('en-DE-u-fw-sun-hc-h12', 'mon'), 'en-DE-u-fw-mon-hc-h12')
		assert.equal(digits.in('fa-u-ca-persian', 'latn'), 'fa-u-ca-persian-nu-latn')
	})

	it('drops a keyword set back to automatic, and the extension with the last one', () => {
		assert.equal(weekStart.in('en-DE-u-fw-sun-hc-h12', undefined), 'en-DE-u-hc-h12')
		assert.equal(clock.in('en-DE-u-hc-h12', undefined), 'en-DE')
		assert.equal(clock.in('en', undefined), 'en')
	})

	it('reads the value a tag names, and none where it names none', () => {
		assert.equal(weekStart.of('en-DE-u-fw-sun-hc-h12'), 'sun')
		assert.equal(clock.of('en-DE-u-fw-sun-hc-h12'), 'h12')
		assert.equal(digits.of('en-DE-u-fw-sun'), undefined)
	})

	it('tells what the language and region give, whatever the tag overrides', () => {
		assert.equal(weekStart.automatic(new Intl.Locale('en-DE-u-fw-sun')), 'mon')
		assert.equal(weekStart.automatic(new Intl.Locale('en-US-u-fw-mon')), 'sun')
		assert.equal(clock.automatic(new Intl.Locale('en-US-u-hc-h23')), 'h12')
		assert.equal(clock.automatic(new Intl.Locale('de-u-hc-h12')), 'h23')
		assert.equal(digits.automatic(new Intl.Locale('fa-u-nu-latn')), 'arabext')
		assert.equal(calendar.automatic(new Intl.Locale('fa-u-ca-gregory')), 'persian')
		assert.equal(calendar.automatic(new Intl.Locale('en-DE-u-ca-persian')), 'gregory')
	})

	it('offers every calendar the engine reads, but ISO 8601, which only moves the week\'s first day', () => {
		const offered = calendar.values(new Intl.Locale('en'))
		assert.ok(offered.includes('persian') && offered.includes('hebrew') && offered.includes('gregory'))
		assert.ok(!offered.includes('iso8601'))
		assert.equal(calendar.in('en-DE-u-fw-sun', 'persian'), 'en-DE-u-ca-persian-fw-sun')
	})

	it('offers the digits the language writes on its own beside Latin', () => {
		assert.ok(digits.values(new Intl.Locale('bn')).includes('beng'))
		assert.equal(digits.label('arabext'), '۱۲۳۴۵۶۷۸۹۰')
	})
})
