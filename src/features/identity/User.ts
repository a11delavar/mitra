import { converter } from '@a11d/converter'
import type { DateTimeRange } from '@3mo/date-time'
import { NotFoundError, type EntityManager, type FilterQuery } from '@mikro-orm/core'
import { Source, SourceGroup } from '#features/sources'
import { Entry, EntryType, EntryStatus } from '#features/entries'
import { EntryRelation, EntryRelations, RelationGraph } from '#features/relations'
import { NotificationDestination } from '#features/notifications/NotificationDestination.js'
import { Webhook } from '#features/webhooks/Webhook.js'
import { UserSettings } from '#features/settings/UserSettings.js'
import { ReminderDefaults } from '#features/reminders/ReminderDefaults.js'
import { UserTimeZones } from '#features/time/UserTimeZones.js'
import { TimeZone } from '#features/time/TimeZone.js'
import { Routine } from '#features/routines/Routine.js'
import { Integration } from '#integrations'
import { model, entity, primaryKey, property, manyToOne, embedded, unique } from '#infrastructure/model'
import { ValidationError } from '#infrastructure/validation'
import { AccessToken } from './AccessToken.js'
import { Identity, type IdentityClaims } from './Identity.js'

/** What a person may do on the instance: an administrator also looks after it, saying what holds for everyone on it. */
export type UserRole = 'administrator' | 'member'

interface EntryFilter {
	readonly range?: DateTimeRange
	readonly search?: string
	readonly where?: FilterQuery<Entry>
	readonly sources?: FilterQuery<Source>
	readonly limit?: number
}

@model('User')
@entity()
@unique({ properties: ['identity.issuer', 'identity.subject'] })
export class User {
	static readonly default = new User({ username: '[default_local_user]' })

	@primaryKey() id: string = crypto.randomUUID()
	@property({ type: 'string', unique: true }) username!: string

	@property({ type: 'string', default: 'member' }) role: UserRole = 'member'

	@embedded(() => Identity, { prefix: 'oidc_', nullable: true }) identity?: Identity

	@manyToOne(() => Source, { mapToPk: true, deleteRule: 'set null', nullable: true }) defaultSourceId?: string

	@converter(UserTimeZones.converter)
	@property({ type: UserTimeZones.Mapper, nullable: true }) timeZones?: UserTimeZones

	@property({ type: 'json', nullable: true }) settings?: UserSettings

	@property({ type: 'string', nullable: true }) lastSeenVersion?: string

	/** Sources hidden before a solo view began; presence marks an active solo. */
	@property({ type: 'json', nullable: true }) previouslyHiddenSourceIds?: Array<string>

	constructor(init?: Partial<User>) {
		Object.assign(this, init)
	}

	static async provision(em: EntityManager, issuer: string, claims: IdentityClaims): Promise<User> {
		const existing = await em.findOne(User, { identity: { issuer, subject: claims.sub } })
		if (existing) {
			existing.identity?.applyClaims(claims)
			return existing
		}
		const user = new User({ username: claims.sub, identity: Identity.fromClaims(issuer, claims) })
		// The first to sign in looks after the instance while nobody who signs in does (the local account can't once anyone does).
		if (!await em.count(User, { role: 'administrator', identity: { issuer: { $ne: null } } })) {
			user.role = 'administrator'
		}
		em.persist(user)
		return user
	}

	get administers() {
		return this.role === 'administrator'
	}

	hasSeen(version: string) {
		return this.lastSeenVersion === version
	}

	/** Whether `version` is news to the user, who saw an earlier release. A new account has nothing to catch up on. */
	hasMissed(version: string) {
		return !!this.lastSeenVersion && !this.hasSeen(version)
	}

	/** The reminders a new entry of the user's starts with. */
	get reminderDefaults() {
		return ReminderDefaults.of(this.settings)
	}

	applySettings(settings: unknown): void {
		this.settings = UserSettings.sanitize(settings)
	}

	/** Keeps the visibility from before the first solo, however many follow. */
	showOnly(sources: ReadonlyArray<Source>, sourceId: string): void {
		const visible = sources.filter(source => source.visible)
		if (!this.previouslyHiddenSourceIds && visible.length === 1 && visible[0]!.id === sourceId) {
			return
		}
		this.previouslyHiddenSourceIds ??= sources.filter(source => source.hidden).map(source => source.id)
		for (const source of sources) {
			source.hidden = source.id !== sourceId
		}
	}

	restorePreviousVisibility(sources: ReadonlyArray<Source>): void {
		const previouslyHidden = new Set(this.previouslyHiddenSourceIds)
		this.previouslyHiddenSourceIds = undefined
		for (const source of sources) {
			source.hidden = previouslyHidden.has(source.id)
		}
	}

	getIntegrations(em: EntityManager): Promise<Array<Integration>> {
		return em.find(Integration, { userId: this.id })
	}

	getIntegration(em: EntityManager, id: string): Promise<Integration> {
		return em.findOneOrFail(Integration, { id, userId: this.id })
	}

	getSources(em: EntityManager) {
		return this.filterSources(em, {})
	}

	async filterSources(em: EntityManager, where: FilterQuery<Source>): Promise<Array<Source>> {
		const integrations = await this.getIntegrations(em)
		return em.find(Source, { $and: [where, { integrationId: { $in: integrations.map(integration => integration.id) } }] })
	}

	async getSource(em: EntityManager, id: string): Promise<Source> {
		const source = await em.findOneOrFail(Source, { id })
		await this.getIntegration(em, source.integrationId)
		return source
	}

	/** The groups of the user's own for their calendars. */
	getSourceGroups(em: EntityManager): Promise<Array<SourceGroup>> {
		return em.find(SourceGroup, { userId: this.id })
	}

	getSourceGroup(em: EntityManager, id: string): Promise<SourceGroup> {
		return em.findOneOrFail(SourceGroup, { id, userId: this.id })
	}

	/** Where a new entry of `type` goes when none is named: the default calendar, else the first that takes it. */
	async getDefaultSource(em: EntityManager, type?: EntryType) {
		const sources = await this.filterSources(em, { enabled: true })
		const takes = (source: Source) => source.writable && (!type || source.canHold(type))
		const found = sources.find(source => source.id === this.defaultSourceId && takes(source)) ?? sources.find(takes)
		if (!found) {
			throw new ValidationError('No calendar can take this entry', ['sourceId'])
		}
		return found
	}

	/** The one local account single-user mode signs every request in as, made on first use, and administering the instance it has to itself. */
	static async local(em: EntityManager) {
		const user = await em.findOne(User, { username: User.default.username }) ?? User.default
		user.role = 'administrator'
		await em.persist(user).flush()
		return user
	}

	async getEntry(em: EntityManager, id: string): Promise<Entry> {
		const entry = await em.findOneOrFail(Entry, { id })
		await this.getSource(em, entry.sourceId)
		return entry
	}

	/**
	 * The user's entries in the calendars `sources` names, each with its relations, both directions. A recurring entry comes
	 * once, its overrides inside it, unless `where` names a row or `search` finds one. A `range` takes the one-off entries in
	 * it and every recurring entry whole, and two kinds none can contain, which the planning surface draws: undated entries
	 * and open tasks already past due. A `search` takes those whose words hold it, the newest first.
	 */
	async filterEntries(em: EntityManager, { range, search, where, sources = {}, limit }: EntryFilter = {}) {
		const entries = await em.find(Entry, {
			$and: [
				this.inCalendars(sources),
				where ?? {},
				...range ? [User.inRange(range)] : [],
				...search ? [User.matching(search)] : [],
				...where || search ? [] : [{ recurringEntryId: null }],
			],
		}, { ...search ? { orderBy: { start: 'desc' } } : {}, limit })
		const recurring = entries.filter(entry => entry.recurrence)
		const overrides = recurring.length ? await em.find(Entry, { recurringEntryId: { $in: recurring.map(entry => entry.id!) } }) : []
		const byEntry = Map.groupBy(overrides, override => override.recurringEntryId!)
		for (const entry of recurring) {
			entry.overrides = byEntry.get(entry.id!)
		}
		const graph = await this.getRelationGraph(em, entries.map(entry => entry.uid))
		graph.attach(entries)
		return entries
	}

	/** The routines of the user's enabled calendars that were not dissolved, each told how often it comes and the titles its entries wear. */
	getRoutines(em: EntityManager, where: FilterQuery<Routine> = {}) {
		return this.findRoutines(em, { $and: [{ dissolved: null }, where] })
	}

	/** One of {@link getRoutines}; another user's, or one dissolved, is not found (404). */
	async getRoutine(em: EntityManager, id: string) {
		return this.foundRoutine(await this.getRoutines(em, { id }), id)
	}

	/** Those the person said are no routines, each told the titles its entries wear, as {@link getRoutines} are. */
	getDissolvedRoutines(em: EntityManager, where: FilterQuery<Routine> = {}) {
		return this.findRoutines(em, { $and: [{ dissolved: true }, where] })
	}

	/** One of {@link getDissolvedRoutines}; another user's, or one not dissolved, is not found (404). */
	async getDissolvedRoutine(em: EntityManager, id: string) {
		return this.foundRoutine(await this.getDissolvedRoutines(em, { id }), id)
	}

	/** The routines of the user's enabled calendars `where` picks, measured. */
	private async findRoutines(em: EntityManager, where: FilterQuery<Routine>) {
		const routines = await em.find(Routine, { $and: [where, this.inCalendars({ enabled: true }) as FilterQuery<Routine>] })
		await Routine.measure(em, routines, this.timeZones?.home?.zone ?? TimeZone.default)
		return routines
	}

	private foundRoutine([routine]: ReadonlyArray<Routine>, id: string) {
		if (!routine) {
			throw new NotFoundError(`Routine ${id} not found`)
		}
		return routine
	}

	/**
	 * The entries of `routines`, as stored: each recurring one whole with its overrides inside it, an override naming a
	 * routine as an entry of its own too. With `since`, the others only from that instant on.
	 */
	getRoutineEntries(em: EntityManager, routines: ReadonlyArray<Routine>, { since }: { since?: Date } = {}) {
		return !routines.length ? Promise.resolve([]) : this.filterEntries(em, {
			where: {
				routineId: { $in: routines.map(routine => routine.id) },
				...since ? { $or: [{ recurrence: { $ne: null } }, { start: { $gte: since } }, { start: null, due: { $gte: since } }] } : {},
			},
		})
	}

	private static inRange({ start, end }: DateTimeRange): FilterQuery<Entry> {
		// Cast because `_type` is private. No status at all counts as open.
		const openTask = {
			_type: EntryType.Task,
			$or: [{ status: null }, { status: { $nin: [EntryStatus.Done, EntryStatus.Cancelled] } }],
		} as unknown as FilterQuery<Entry>
		// The backlog reaches today even when the window lies in the past, a day on, as the browser's today may run ahead of
		// this clock: it narrows what comes to what is overdue.
		const before = new Date(Math.max(start?.valueOf() ?? 0, Date.now() + 24 * 60 * 60 * 1000))
		return {
			$or: [
				{ recurrence: { $ne: null } },
				{ start: { $gte: start, $lte: end } },
				{ end: { $gte: start, $lte: end } },
				{ start: { $lte: start }, end: { $gte: end } },
				{ start: null },
				{ $and: [openTask, { $or: [{ due: { $lt: before } }, { end: { $lt: before } }, { end: null, start: { $lt: before } }] }] },
			],
		}
	}

	private static matching(search: string): FilterQuery<Entry> {
		const term = `%${search.trim()}%`
		return {
			// Availability is background, not something to search for.
			type: { $ne: EntryType.Availability },
			$or: [
				{ heading: { $like: term } },
				{ description: { $like: term } },
				{ location: { $like: term } },
			],
		}
	}

	getNotificationDestinations(em: EntityManager) {
		return this.filterNotificationDestinations(em, {})
	}

	/** The user's notification destinations `where` names, the last seen first. */
	filterNotificationDestinations(em: EntityManager, where: FilterQuery<NotificationDestination>) {
		return em.find(NotificationDestination, { $and: [where, { userId: this.id }] }, { orderBy: { lastSeenAt: 'desc' } })
	}

	getNotificationDestination(em: EntityManager, id: string) {
		return em.findOneOrFail(NotificationDestination, { id, userId: this.id }, { failHandler: () => new NotFoundError('No such notification destination') })
	}

	/** The user's webhooks, the oldest first. */
	getWebhooks(em: EntityManager) {
		return em.find(Webhook, { userId: this.id }, { orderBy: { createdAt: 'asc' } })
	}

	getWebhook(em: EntityManager, id: string) {
		return em.findOneOrFail(Webhook, { id, userId: this.id }, { failHandler: () => new NotFoundError('No such webhook') })
	}

	getAccessTokens(em: EntityManager) {
		return this.filterAccessTokens(em, {})
	}

	/** The user's access tokens `where` names, the newest first. */
	filterAccessTokens(em: EntityManager, where: FilterQuery<AccessToken>) {
		return em.find(AccessToken, { $and: [where, { userId: this.id }] }, { orderBy: { createdAt: 'desc' } })
	}

	/** Points the user's links from the old uids to the new ones (`uids`), only those of `entryIds` when given: another user's links to a shared uid are not the user's to change. */
	repointRelations(em: EntityManager, uids: ReadonlyMap<string, string>, entryIds?: ReadonlyArray<string>) {
		return EntryRelation.repoint(em, uids, this.inCalendars(), entryIds)
	}

	/** Keeps a query of entries to the user's calendars `sources` names, joined through their integration rather than listed by id. */
	private inCalendars(sources: FilterQuery<Source> = {}) {
		return { sourceId: { ...sources as object, integrationId: { userId: this.id } } } as unknown as FilterQuery<Entry>
	}

	/**
	 * The user's relations around the entries `around` names by uid: every link that connects to them, however far, both
	 * directions, with the entries at its ends, the graph a read attaches and a candidate list is judged on. Read outward a
	 * step at a time, never the user's every link, and only the user's own: another user's link to a uid they share is not theirs.
	 */
	async getRelationGraph(em: EntityManager, around: Iterable<string | undefined>) {
		const entries = new Map<string, Entry>()
		const rows = new Set<EntryRelation>()
		const seen = new Set<string>()
		let frontier = [...new Set(around)].filter((uid): uid is string => !!uid)
		while (frontier.length) {
			frontier.forEach(uid => seen.add(uid))
			const unread = frontier.filter(uid => !entries.has(uid))
			const found = unread.length ? await em.find(Entry, { $and: [{ uid: { $in: unread }, recurrenceId: null }, this.inCalendars()] }) : []
			found.forEach(entry => entries.set(entry.uid!, entry))
			const expanding = frontier.flatMap(uid => entries.get(uid) ?? [])
			const [owned, pointing] = await Promise.all([
				expanding.length ? em.find(EntryRelation, { entryId: { $in: expanding.map(entry => entry.id!) } }) : [],
				em.find(EntryRelation, { targetUid: { $in: frontier }, entryId: this.inCalendars() } as FilterQuery<EntryRelation>),
			])
			const ids = new Set([...entries.values()].map(entry => entry.id))
			const ownerIds = [...new Set(pointing.map(row => row.entryId))].filter(id => !ids.has(id))
			const owners = ownerIds.length ? await em.find(Entry, { $and: [{ id: { $in: ownerIds }, recurrenceId: null }, this.inCalendars()] }) : []
			owners.forEach(entry => entries.set(entry.uid!, entry))
			const reached = new Set<string>()
			for (const row of [...owned, ...pointing]) {
				rows.add(row)
				reached.add(row.targetUid)
			}
			const ownerUids = new Map([...entries.values()].map(entry => [entry.id!, entry.uid!]))
			pointing.forEach(row => reached.add(ownerUids.get(row.entryId) ?? ''))
			frontier = [...reached].filter(uid => uid && !seen.has(uid))
		}
		const rowsByEntry = Map.groupBy(rows, row => row.entryId)
		return RelationGraph.of(new Set(entries.values()), entry => EntryRelations.of((rowsByEntry.get(entry.id!) ?? []).map(row => row.relation)))
	}
}
