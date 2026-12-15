import { type EntityManager } from '@mikro-orm/sqlite'
import { DateTime, DateTimeRange } from '@3mo/date-time'
import { Source, Color } from '#features/sources'
import { RelationType } from '#features/relations'
import { Recurrence, RecurrenceFrequency, RecurrenceWeekday } from '#features/recurrence'
import { ParticipantRole, ParticipantStatus, Participants } from '#features/participants/Participant.js'
import { EntryType, Entry, EntryStatus } from '#features/entries'
import { Routine } from '#features/routines/Routine.js'
import { EntryTimeZone } from '#features/time/EntryTimeZone.js'
import { User } from '#features/identity'
import { TimeZone } from '#features/time/TimeZone.js'
import { integration } from '#integrations'
import { MitraCalendar } from '#integrations/mitra/MitraCalendar.js'
import { model } from '#infrastructure/model'

/** The signed-in user's address in the sample data. */
const me = 'demo@mitracal.com'

/** Sample calendars, offered only with `MITRA_DEV` and given to every `MITRA_DEMO` visitor. See AGENTS.md §The Sample Calendar. */
@model('Demo')
@integration('demo')
export class Demo extends MitraCalendar {
	static override readonly label: string = 'Demo'
	static override readonly docs: string | undefined = undefined
	static override readonly logo: string = 'demo'
	static override readonly description: string = 'Sample calendars filled with generated data, rebuilt daily'
	static override readonly developmentOnly: boolean = true
	static override readonly discoversSources: boolean = true

	static override readonly uri: string = 'mitra://demo'

	/** Their uris identify them on reconcile, so never change them. The names are dictionary keys, read in `seed`. */
	private static readonly calendars = [
		{ slug: 'personal', name: 'Personal', color: Color.Green },
		{ slug: 'hobbies', name: 'Hobbies', color: Color.Purple },
		{ slug: 'university', name: 'University', color: Color.Yellow },
		{ slug: 'work', name: 'Work', color: Color.Blue },
		{ slug: 'upkeep', name: 'Upkeep', color: Color.Grey },
	]

	static sampleUri(slug: string) {
		return `mitra://sample/${slug}`
	}

	/**
	 * Paced by presence alone: the sample follows the account's home zone, which the first device settles moments after
	 * a sandbox opens, and the check for a stale seed is a string compare.
	 */
	override get syncInterval() { return 0 }

	/** The language the sample data is written in. A sandbox gets the visitor's on arrival; a switch in the app sends a new one. */
	get language(): string {
		return this.credentials?.language ?? 'en'
	}

	override merge(incoming: this) {
		const language = incoming.credentials?.language
		if (typeof language === 'string') {
			this.credentials = { ...this.credentials, language }
		}
	}

	/**
	 * The zone the sample is read in: the account's home, which the app settles from the first device once it runs; a
	 * sandbox opens on the document request, where no zone travels, so until then the server's.
	 */
	private async zoneOf(em: EntityManager): Promise<TimeZone> {
		const user = await em.findOne(User, { id: this.userId })
		return user?.timeZones?.home?.zone ?? TimeZone.device
	}

	/** What the stored data was seeded for: a new day, language or zone rebuilds it. */
	private seedOf(today: DateTime, zone: TimeZone) {
		return `${today.year}-${today.month}-${today.day} ${this.language} ${zone.id}`
	}

	/** Adds back missing sample calendars and keeps everything already stored. */
	protected override fetchSources(existing?: ReadonlyArray<Source>): Promise<Array<Source>> {
		const sources = [...existing ?? []]
		for (const calendar of Demo.calendars) {
			if (!sources.some(source => source.uri === Demo.sampleUri(calendar.slug))) {
				sources.push(new Source({ uri: Demo.sampleUri(calendar.slug), name: calendar.name, color: calendar.color, enabled: true, hidden: false }))
			}
		}
		return Promise.resolve(sources)
	}

	/**
	 * Both the importer and the sync daemon reach this, once per calendar. Seeding covers every source at once,
	 * so only the first call of a new day does any work.
	 */
	protected override async syncSourceEntries(em: EntityManager, source: Source): Promise<boolean> {
		const reseeded = await this.reseedIfStale(em)
		return await super.syncSourceEntries(em, source) || reseeded
	}

	/** Clears the day anchor and hands the source back to the importer, which reseeds. */
	override async reimportSource(em: EntityManager, source: Source): Promise<void> {
		this.credentials = { ...this.credentials, seededFor: undefined }
		source.awaitImport()
		await em.flush()
	}

	private async reseedIfStale(em: EntityManager): Promise<boolean> {
		const zone = await this.zoneOf(em)
		// Today in the visitor's zone: a `DateTime` keeps its zone through every `add`, `with` and `dayStart`, so the whole fixture follows.
		const today = DateTime.from(Date.now(), undefined, zone.id).dayStart
		if (this.credentials?.seededFor === this.seedOf(today, zone)) {
			return false
		}

		const sources = await em.find(Source, { integrationId: this.id })
		const stale = await em.find(Entry, { sourceId: { $in: sources.map(source => source.id) } })
		stale.forEach(entry => em.remove(entry))
		await em.flush()

		// The sample calendar's words load with the seed alone, so the client, which bundles this class, never carries them.
		const { localizeSample } = await import('./i18n/dictionaries.js')
		const t = localizeSample(this.language)
		this.nameCalendars(sources, t)

		this.addresses = [me]
		// The sidebar heads an account with its username; the sample one reads like any connected account.
		this.credentials = { ...this.credentials, username: me, seededFor: this.seedOf(today, zone) }
		this.seed(em, sources, today, t, zone)
		return true
	}

	/** The calendars follow the language, as a provider's renames would: a calendar the user renamed keeps its name. */
	private nameCalendars(sources: ReadonlyArray<Source>, t: (key: string) => string) {
		const names: Record<string, string> = { personal: t('Personal'), hobbies: t('Hobbies'), university: t('University'), work: t('Work'), upkeep: t('Upkeep') }
		for (const calendar of Demo.calendars) {
			const source = sources.find(candidate => candidate.uri === Demo.sampleUri(calendar.slug))
			const name = names[calendar.slug]
			if (!source || !name) {
				continue
			}
			if (source.name === (source.remoteName ?? calendar.name)) {
				source.name = name
			}
			source.remoteName = name
		}
	}

	private seed(em: EntityManager, sources: ReadonlyArray<Source>, today: DateTime, t: (key: string) => string, zone: TimeZone) {
		const calendar = (slug: string) => sources.find(source => source.uri === Demo.sampleUri(slug))!

		const personal = calendar('personal')
		const hobbies = calendar('hobbies')
		const university = calendar('university')
		const work = calendar('work')
		const upkeep = calendar('upkeep')

		const todayStart = today.dayStart
		// Monday, whichever day the locale starts its week on: the fixture's weekdays are fixed.
		const mondayOf = (date: DateTime) => date.subtract({ days: date.dayOfWeek - 1 }).dayStart
		const thisWeekMonday = mondayOf(todayStart)
		const nextWeekMonday = thisWeekMonday.add({ days: 7 })
		const pastStart = mondayOf(todayStart.subtract({ years: 2 }))

		const at = (base: DateTime, dayOffset: number, hour: number, minute = 0) => base.add({ days: dayOffset }).with({ hour, minute })
		// A time without a zone is stored as its wall clock read as UTC, the same hour wherever it is shown.
		const floatingAt = (base: DateTime, dayOffset: number, hour: number, minute = 0) => new DateTime(TimeZone.UTC.atWallClockOf(at(base, dayOffset, hour, minute), zone).getTime())
		const allDayStart = (base: DateTime, dayOffset: number) => TimeZone.UTC.midnightOf(zone.dayOf(base.add({ days: dayOffset }))) as DateTime

		// In the zone `at` reads its hours in, as the app writes every entry it makes: without one, a rule repeats at fixed instants.
		const entryZone = EntryTimeZone.of(zone)
		const on = (source: Source) => (init: Partial<Entry>) => {
			const entry = new Entry({ id: crypto.randomUUID(), uid: crypto.randomUUID(), type: source.defaultEntryType, timeZone: entryZone, ...init, sourceId: source.id })
			em.persist(entry)
			return entry
		}

		const workEvent = on(work)
		const workTask = (init: Partial<Entry>) => on(work)({ type: EntryType.Task, ...init })
		const personalEvent = on(personal)
		const personalTask = (init: Partial<Entry>) => on(personal)({ type: EntryType.Task, ...init })
		const hobbyEvent = on(hobbies)
		const upkeepTask = (init: Partial<Entry>) => on(upkeep)({ type: EntryType.Task, ...init })
		const upkeepEvent = on(upkeep)
		const uniEvent = on(university)
		const uniTask = (init: Partial<Entry>) => on(university)({ type: EntryType.Task, ...init })

		const relate = (entry: Entry, type: RelationType, target: Entry) => entry.relateTo(type, target.uid!)
		// A routine kept to rather than kept up, as a bill or a meeting is: its person said so, and it shows no streak.
		const schedule = (source: Source) => {
			const routine = new Routine({ sourceId: source.id, untracked: true })
			em.persist(routine)
			return routine.id
		}

		const past = (weeks: number, dayOffset: number, hour: number, minute = 0) => at(thisWeekMonday.subtract({ days: weeks * 7 }), dayOffset, hour, minute)

		/**
		 * What became of each past date of a recurring `entry`, written as the app leaves it: a task's date ticked off or called
		 * off leaves its series as an entry of its own, as the tick does; an event called off stays as an override, struck
		 * through; a date deleted is excluded from the rule and counts for nothing. An event took place unless it was called
		 * off, and a task left open past its day was missed.
		 */
		const history = (entry: Entry, fateOf: (day: Temporal.PlainDate) => 'kept' | 'missed' | 'cancelled' | 'deleted') => {
			const source = sources.find(source => source.id === entry.sourceId)!
			const dates = entry.occurrences.within(new DateTimeRange((entry.start ?? entry.due)!, todayStart.subtract({ milliseconds: 1 })), [])
			for (const occurrence of dates) {
				const date = occurrence.start ?? occurrence.due!
				const fate = fateOf((entry.allDay || entry.floating ? TimeZone.UTC : zone).dayOf(date))
				if (fate === 'deleted') {
					entry.exclude(occurrence.recurrenceId!)
				} else if (!entry.type.isTask && fate === 'cancelled') {
					on(source)({ type: entry.type, heading: entry.heading, uid: entry.uid, allDay: entry.allDay, timeZone: entry.timeZone, start: occurrence.start, end: occurrence.end, recurringEntryId: entry.id, recurrenceId: occurrence.recurrenceId, status: EntryStatus.Cancelled })
				} else if (entry.type.isTask && fate !== 'missed') {
					entry.exclude(occurrence.recurrenceId!)
					// One owed by a day is done on that day, so the planning list is not full of ticked bills.
					on(source)({ type: EntryType.Task, heading: entry.heading, status: fate === 'kept' ? EntryStatus.Done : EntryStatus.Cancelled, allDay: entry.allDay, timeZone: entry.timeZone, start: date, end: occurrence.end ?? (entry.allDay ? date.add({ days: 1 }) : undefined), due: occurrence.due })
				}
			}
		}
		/** A chance in [0, 1) for one day of one routine, the same on every reseed, so its record does not reshuffle daily. */
		const chance = (key: string, day: Temporal.PlainDate) => {
			let hash = 2166136261
			for (const character of `${key}:${day}`) {
				hash = Math.imul(hash ^ character.charCodeAt(0), 16777619)
			}
			return (hash >>> 0) / 2 ** 32
		}
		/** The fate a day draws: below the first share missed (or deleted, for an event), up to the second cancelled. */
		const odds = (key: string, missed: number, cancelled: number, gone: 'missed' | 'deleted' = 'missed') => (day: Temporal.PlainDate) => {
			const roll = chance(key, day)
			return roll < missed ? gone : roll < missed + cancelled ? 'cancelled' : 'kept'
		}

		// ---- Availability: the week's shape, which everything below keeps to ------------------------
		// Work on Monday, Tuesday and Wednesday afternoon, university on Wednesday morning, Thursday and Friday, the household
		// on Saturday. Unnamed, as availability usually is: its calendar's color already says what it is for. Only
		// Wednesday's work, straight after university, says where it happens.

		const availability = (source: Source, init: Partial<Entry>) => on(source)({ type: EntryType.Availability, ...init })
		availability(work, { start: at(pastStart, 0, 9), end: at(pastStart, 0, 17), recurrence: new Recurrence({ freq: RecurrenceFrequency.Weekly, byday: [RecurrenceWeekday.Monday, RecurrenceWeekday.Tuesday] }) })
		availability(work, { location: t('Home office'), start: at(pastStart, 2, 13), end: at(pastStart, 2, 17), recurrence: new Recurrence({ freq: RecurrenceFrequency.Weekly, byday: [RecurrenceWeekday.Wednesday] }) })
		availability(university, { start: at(pastStart, 2, 9), end: at(pastStart, 2, 13), recurrence: new Recurrence({ freq: RecurrenceFrequency.Weekly, byday: [RecurrenceWeekday.Wednesday] }) })
		availability(university, { start: at(pastStart, 3, 9), end: at(pastStart, 3, 17), recurrence: new Recurrence({ freq: RecurrenceFrequency.Weekly, byday: [RecurrenceWeekday.Thursday, RecurrenceWeekday.Friday] }) })
		availability(upkeep, { start: at(pastStart, 5, 10), end: at(pastStart, 5, 16), recurrence: new Recurrence({ freq: RecurrenceFrequency.Weekly, byday: [RecurrenceWeekday.Saturday] }) })

		// ---- Rhythm: one entry per habit, no more ---------------------------------------------------

		// Skipped often, as a gym is: a session dropped is deleted, now and then one is called off; more on Fridays and in the
		// dark months, and none at all over two weeks of summer holiday and between the years.
		history(hobbyEvent({
			heading: t('💪 Gym'),
			start: at(pastStart, 0, 8),
			end: at(pastStart, 0, 9),
			recurrence: new Recurrence({ freq: RecurrenceFrequency.Weekly, byday: [RecurrenceWeekday.Monday, RecurrenceWeekday.Wednesday, RecurrenceWeekday.Friday] }),
		}), day => {
			const holiday = (day.month === 8 && day.day >= 4 && day.day <= 17) || (day.month === 12 && day.day >= 22) || (day.month === 1 && day.day <= 2)
			const skip = 0.14 + (day.dayOfWeek === 5 ? 0.12 : 0) + ([11, 12, 1, 2].includes(day.month) ? 0.1 : 0)
			return holiday ? 'deleted' : odds('gym', skip, 0.05, 'deleted')(day)
		})

		// A moment, not a span: a task with a start and no end, every morning at 7:30 wherever its taker is (no time zone),
		// taken for two years, about one morning in twenty-five forgotten and one in fifty skipped on purpose.
		history(personalTask({
			heading: t('💊 Morning Meds'),
			status: EntryStatus.ToDo,
			start: floatingAt(pastStart, 0, 7, 30),
			timeZone: EntryTimeZone.floating,
			recurrence: new Recurrence({ freq: RecurrenceFrequency.Daily }),
		}), odds('meds', 0.04, 0.02))

		// Called off now and then, kept on the calendar struck through; a session skipped is deleted, and the club pauses in August.
		history(hobbyEvent({
			heading: t('🏐 Volleyball'),
			start: at(pastStart, 3, 18),
			end: at(pastStart, 3, 19, 30),
			recurrence: new Recurrence({ freq: RecurrenceFrequency.Weekly, byday: [RecurrenceWeekday.Thursday] }),
		}), day => day.month === 8 ? 'deleted' : odds('volleyball', 0.07, 0.09, 'deleted')(day))

		// Four one-off entries, about five weeks apart but never exactly, as a salon hands out its slots, make a routine
		// without a rule; the fifth is coming up.
		const haircuts = schedule(personal)
		for (const [days, hour, minute] of [[-137, 17, 0], [-101, 17, 30], [-63, 18, 0], [-29, 16, 30], [4, 17, 0]] as const) {
			const start = at(nextWeekMonday, days, hour, minute)
			personalEvent({ heading: t('💇 Haircut'), routineId: haircuts, start, end: start.add({ minutes: 45 }) })
		}

		personalEvent({
			heading: t('Therapy'),
			routineId: schedule(personal),
			start: at(pastStart, 2, 18),
			end: at(pastStart, 2, 19),
			recurrence: new Recurrence({ freq: RecurrenceFrequency.Weekly, interval: 2, byday: [RecurrenceWeekday.Wednesday] }),
		})

		// ---- Work (Blue) -------------------------------------------------------------------------

		// Rarely called off, and skipped between the years.
		history(workEvent({
			heading: t('Weekly Team Sync'),
			routineId: schedule(work),
			start: at(pastStart, 1, 15),
			end: at(pastStart, 1, 16),
			recurrence: new Recurrence({ freq: RecurrenceFrequency.Weekly, byday: [RecurrenceWeekday.Tuesday] }),
			participants: Participants.normalize([
				{ email: me, organizer: true, self: true, role: ParticipantRole.Required, status: ParticipantStatus.Accepted },
				{ email: 'colleague1@company.com', role: ParticipantRole.Required, status: ParticipantStatus.Accepted },
				{ email: 'colleague2@company.com', role: ParticipantRole.Required, status: ParticipantStatus.Tentative },
			]),
		}), day => (day.month === 12 && day.day >= 22) || (day.month === 1 && day.day <= 2) ? 'deleted' : odds('sync', 0, 0.04)(day))

		// A weekday rule rather than a date, so it always lands on a work day; forgotten now and then.
		history(workTask({
			heading: t('Submit Expense Report'),
			routineId: schedule(work),
			start: at(pastStart, 0, 16),
			end: at(pastStart, 0, 16, 30),
			status: EntryStatus.ToDo,
			recurrence: new Recurrence({ freq: RecurrenceFrequency.Monthly, byday: [RecurrenceWeekday.Monday.nth(1)] }),
		}), odds('expenses', 0.09, 0))

		workTask({ heading: t('Draft New System Architecture'), status: EntryStatus.ToDo, start: at(thisWeekMonday, 0, 9), end: at(thisWeekMonday, 0, 12) })
		workEvent({ heading: t('Team Retro'), start: at(nextWeekMonday, 0, 11), end: at(nextWeekMonday, 0, 12) })

		// The work days' one link, from Tuesday morning down into Wednesday afternoon through the clear band below it.
		// Planned for Tuesday, owed when Wednesday's meeting starts: the schedule and the due are two facts.
		const prepQ3 = workTask({
			heading: t('Prepare Q3 Presentation'),
			status: EntryStatus.Doing,
			start: at(thisWeekMonday, 1, 9),
			end: at(thisWeekMonday, 1, 12),
			due: at(thisWeekMonday, 2, 14),
			description: t('Start from the [quarterly deck template](https://example.com/templates/quarterly-deck).'),
		})

		const q3Planning = workEvent({
			heading: t('Q3 Planning Strategy'),
			start: at(thisWeekMonday, 2, 14),
			end: at(thisWeekMonday, 2, 17),
		})
		relate(q3Planning, RelationType.FinishToStart, prepQ3)

		// ---- Personal (Green) --------------------------------------------------------------------

		// An exception inside the working hours: availability is the usual shape of a day, never a fence.
		personalEvent({
			heading: t('Dentist Appointment'),
			start: at(thisWeekMonday, 0, 14),
			end: at(thisWeekMonday, 0, 15),
		})

		// The first of the sessions a prescription holds, on the dates a practice hands out: what Duplicate to other days is for.
		// After today+4, so the week the app opens on stays as it was.
		personalEvent({
			heading: t('Physiotherapy'),
			start: at(nextWeekMonday, 1, 17, 30),
			end: at(nextWeekMonday, 1, 18, 15),
		})

		personalEvent({
			heading: t('Dinner with friends'),
			start: at(nextWeekMonday, 4, 19),
			end: at(nextWeekMonday, 4, 22),
			location: t('City Center'),
			description: t('Table for six at [the bistro](https://example.com/bistro).'),
		})

		// Saturday's household time holds the chores: the groceries, then the clear-out, one part of it a subtask of its own.
		const declutter = upkeepTask({
			heading: t('Declutter the Flat'),
			status: EntryStatus.Doing,
			start: at(thisWeekMonday, 5, 13, 30),
			end: at(thisWeekMonday, 5, 15, 30),
			description: [
				t('Room by room, **one box at a time**:'),
				'',
				`- [x] ${t('Laundry')}`,
				`- [ ] ${t('Wardrobe')}`,
				`- [ ] ${t('Cables and electronics drawer')}`,
			].join('\n'),
		})
		const cellar = upkeepTask({
			heading: t('Clear Out the Cellar'),
			status: EntryStatus.Done,
			start: at(thisWeekMonday, 5, 11, 30),
			end: at(thisWeekMonday, 5, 12, 30),
		})
		relate(cellar, RelationType.Parent, declutter)

		// ---- Upkeep (Grey) -----------------------------------------------------------------------

		// Since some months, the odd Saturday missed, or called off when away.
		history(upkeepTask({
			heading: t('🛒 Grocery Shopping'),
			routineId: schedule(upkeep),
			start: past(34, 5, 10),
			end: past(34, 5, 11),
			status: EntryStatus.ToDo,
			recurrence: new Recurrence({ freq: RecurrenceFrequency.Weekly, byday: [RecurrenceWeekday.Saturday] }),
		}), odds('groceries', 0.07, 0.04))

		// Evening: a monthly entry lands on whatever weekday its date falls on. Some months put off and missed, some deleted outright.
		history(upkeepTask({
			heading: t('Deep Clean Apartment'),
			start: at(pastStart, 5, 17),
			end: at(pastStart, 5, 19),
			status: EntryStatus.ToDo,
			recurrence: new Recurrence({ freq: RecurrenceFrequency.Monthly, bymonthday: 15 }),
		}), day => chance('clean-gone', day) < 0.12 ? 'deleted' : odds('clean', 0.15, 0)(day))

		// Owed every month and never planned: the series repeats its due, and the planning list shows the one coming up. Paid
		// every time but the odd once.
		history(upkeepTask({
			heading: t('Pay the rent'),
			routineId: schedule(upkeep),
			status: EntryStatus.ToDo,
			allDay: true,
			due: allDayStart(todayStart.subtract({ years: 2 }).with({ day: 1 }), 0),
			estimate: 15,
			recurrence: new Recurrence({ freq: RecurrenceFrequency.Monthly, bymonthday: 1 }),
		}), odds('rent', 0.03, 0))

		// Months out: a yearly entry anchored near today lands in the opening week, on whatever weekday the date falls. Five
		// years of it, every one kept.
		const pastMonth3Start = mondayOf(todayStart.add({ months: 3 })).subtract({ years: 5 })
		upkeepEvent({
			heading: t('Car Inspection'),
			routineId: schedule(upkeep),
			start: at(pastMonth3Start, 1, 9),
			end: at(pastMonth3Start, 1, 10),
			recurrence: new Recurrence({ freq: RecurrenceFrequency.Yearly }),
		})

		// ---- Hobbies (Purple) --------------------------------------------------------------------

		hobbyEvent({
			heading: t('Weekend Hike in the Mountains'),
			start: at(thisWeekMonday, 6, 9),
			end: at(thisWeekMonday, 6, 16),
			location: t('Mountains'),
		})

		// All-day entries stay a month or more out; a band across every column crowds the near week.
		const month1Start = mondayOf(todayStart.add({ months: 1 }))
		hobbyEvent({
			heading: t('Summer Vacation'),
			start: allDayStart(month1Start, 0),
			end: allDayStart(month1Start, 14),
			allDay: true,
			location: t('Beach Resort'),
		})

		personalEvent({
			heading: t('✈️ Flight to Beach Resort'),
			start: at(month1Start, 0, 10),
			end: at(month1Start, 0, 13),
			location: t('Airport'),
		})

		personalEvent({
			heading: t('✈️ Flight back home'),
			start: at(month1Start, 13, 14),
			end: at(month1Start, 13, 17),
			location: t('Airport'),
		})

		const month2Start = mondayOf(todayStart.add({ months: 2 }))
		hobbyEvent({
			heading: t('Photography Workshop'),
			start: allDayStart(month2Start, 5),
			end: allDayStart(month2Start, 7),
			allDay: true,
		})

		// ---- University (Yellow) -----------------------------------------------------------------

		// The university days' chain. It must stay in the CURRENT week, since the app opens on today−2…today+4.
		// Wednesday morning's step curves down into Thursday afternoon's, Thursday morning's drops straight into it,
		// and the exam on Friday morning rises from it through the clear band between: a connector is swallowed by any chip in its way.
		const algoPrep1 = uniTask({ heading: t('DA: Study Graphs and Trees'), status: EntryStatus.Done, start: at(thisWeekMonday, 2, 9), end: at(thisWeekMonday, 2, 12) })
		const algoPrep2 = uniTask({
			heading: t('DA: Study Dynamic Programming'),
			status: EntryStatus.Doing,
			start: at(thisWeekMonday, 3, 9),
			end: at(thisWeekMonday, 3, 12),
			description: t('Lecture notes are in [my vault](obsidian://open?vault=University&file=Dynamic%20Programming).'),
		})
		const algoPrep3 = uniTask({ heading: t('DA: Solve Practice Exam'), status: EntryStatus.ToDo, start: at(thisWeekMonday, 3, 14), end: at(thisWeekMonday, 3, 15, 30) })

		const algoExam = uniEvent({
			heading: t('Exam: Data Structures & Algorithms'),
			start: at(thisWeekMonday, 4, 10),
			end: at(thisWeekMonday, 4, 12),
		})

		relate(algoPrep3, RelationType.FinishToStart, algoPrep1)
		relate(algoPrep3, RelationType.FinishToStart, algoPrep2)
		relate(algoExam, RelationType.FinishToStart, algoPrep3)

		const month6Start = mondayOf(todayStart.add({ months: 6 }))
		const pastMonth6Start = month6Start.subtract({ years: 2 })

		// Repeats, so recognition would make it a routine; its person said it is none, which keeps it out of the tab.
		const notARoutine = new Routine({ sourceId: university.id, dissolved: true })
		em.persist(notARoutine)
		uniEvent({
			heading: t('Exam Phase'),
			routineId: notARoutine.id,
			start: allDayStart(pastMonth6Start, 0),
			end: allDayStart(pastMonth6Start, 12),
			allDay: true,
			recurrence: new Recurrence({ freq: RecurrenceFrequency.Yearly }),
		})

		const advCalcExam = uniEvent({
			heading: t('Exam: Advanced Calculus'),
			start: at(month6Start, 4, 9),
			end: at(month6Start, 4, 12),
		})

		const calcPrep1 = uniTask({ heading: t('AC: Review Integrals'), status: EntryStatus.ToDo, start: at(month6Start, 2, 14), end: at(month6Start, 2, 17) })
		const calcPrep2 = uniTask({ heading: t('AC: Study Multivariable Calculus'), status: EntryStatus.ToDo, start: at(month6Start, 3, 9), end: at(month6Start, 3, 12) })
		relate(calcPrep2, RelationType.FinishToStart, calcPrep1)
		relate(advCalcExam, RelationType.FinishToStart, calcPrep2)

		// ---- History -----------------------------------------------------------------------------

		// Two weeks back, not one: the parent's all-day band would otherwise sit in the opening window.
		const writeMigScript = workTask({ heading: t('Write Migration Script'), status: EntryStatus.Done, start: past(2, 0, 9), end: past(2, 0, 15) })
		const testMig = workTask({ heading: t('Test Database Migration'), status: EntryStatus.Done, start: past(2, 1, 9), end: past(2, 1, 14) })
		const execMig = workEvent({ heading: t('Execute Database Migration'), start: past(2, 2, 9), end: past(2, 2, 11) })
		relate(testMig, RelationType.FinishToStart, writeMigScript)
		relate(execMig, RelationType.FinishToStart, testMig)

		const migrationProject = workTask({
			heading: t('Database Migration'),
			status: EntryStatus.Doing,
			start: past(2, 0, 0),
			end: past(2, 7, 12),
			allDay: true,
		})
		const migrationSignOff = workTask({ heading: t('Sign Off Migration Rollback Plan'), status: EntryStatus.ToDo, start: past(1, 1, 11), end: past(1, 1, 12) })
		relate(writeMigScript, RelationType.Parent, migrationProject)
		relate(testMig, RelationType.Parent, migrationProject)
		relate(migrationSignOff, RelationType.Parent, migrationProject)

		workTask({ heading: t('Close the Q2 books'), status: EntryStatus.Done, start: past(1, 1, 9), end: past(1, 1, 12) })
		workTask({ heading: t('Review the security audit'), status: EntryStatus.Done, start: past(3, 1, 14), end: past(3, 1, 16) })
		workTask({ heading: t('Rewrite the onboarding doc'), status: EntryStatus.Done, start: past(4, 0, 10), end: past(4, 0, 15) })
		uniTask({ heading: t('DA: Read chapters 1-4'), status: EntryStatus.Done, start: past(3, 3, 9), end: past(3, 3, 12) })
		upkeepTask({ heading: t('Service the bike'), status: EntryStatus.Done, start: past(5, 5, 11), end: past(5, 5, 13) })
		personalTask({ heading: t('Return the parcel'), status: EntryStatus.Cancelled, start: past(4, 4, 16), end: past(4, 4, 17) })

		// Overdue beyond the fetch window, where the planning list is the only surface that reaches it.
		upkeepTask({ heading: t('Renew the tenancy insurance'), start: past(40, 1, 10), end: past(40, 1, 11) })

		// ---- Unscheduled -------------------------------------------------------------------------

		// How long each takes is all a planner needs; one is owed by a date. Two wait for a task before them to get a date
		// first, so Planning lists them as waiting.
		const hiringPlan = workTask({ heading: t('Draft the hiring plan'), estimate: 120 })
		const jobOpening = workTask({ heading: t('Post the job opening'), estimate: 30 })
		relate(jobOpening, RelationType.FinishToStart, hiringPlan)
		workTask({ heading: t('Reply to the vendor quote'), status: EntryStatus.Doing, estimate: 30 })
		const passport = personalTask({ heading: t('Renew the passport') })
		const flights = personalTask({ heading: t('Book the flights'), estimate: 60 })
		relate(flights, RelationType.FinishToStart, passport)
		uniTask({ heading: t('Pick a thesis topic'), allDay: true, due: allDayStart(nextWeekMonday, 11), estimate: 2 * 24 * 60 })
	}
}
