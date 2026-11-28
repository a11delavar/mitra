import { converter } from '@a11d/converter'
import { EntryType, EntryTypes, Entry, EntryChange, type EntryPatch } from '#features/entries'
import { ReminderDefaults } from '#features/reminders/ReminderDefaults.js'
import { Integration } from '#integrations'
import { model, Entity, identity, equality, entity, primaryKey, property, manyToOne, include, instant } from '#infrastructure/model'
import { Color } from './Color.js'
import { SourceGroup } from './SourceGroup.js'

@model('Source')
@entity()
export class Source extends Entity {
	@identity()
	@primaryKey() id: string = crypto.randomUUID()

	@manyToOne(() => Integration, { mapToPk: true, deleteRule: 'cascade' }) integrationId!: string

	/** The integration keeping it, to read from: it moves through {@link integrationId}. */
	@include(() => Integration, 'integrationId') integration!: Integration

	/** What Mitra may do with what it holds: its integration's, its writes off where it is read-only. */
	get capabilities() { return this.integration.capabilitiesFor(this) }

	/** Which entry fields it holds, and who owns each. */
	get ownership() { return this.integration.ownership }

	/** Whether it can hold an entry of `type`, which its integration may narrow. */
	canHold(type: EntryType) { return this.integration.canHold(this, type) }

	/** Whether new entries can go here: enabled, and its integration creating them where it is not read-only. */
	get writable() { return this.enabled && this.capabilities.entries.create }

	/** A new entry here, of its default type unless `init` names one, fitted to what it holds, with the account's default reminders where it keeps them. */
	draft(init: Partial<Entry> = {}) {
		const entry = new Entry({ sourceId: this.id, source: this, type: this.defaultEntryType, heading: '', ...init }).fit()
		if (entry.holds('reminders')) {
			entry.reminders = ReminderDefaults.current?.for(entry)
		}
		return entry
	}

	/** A new entry here as `patch` writes it: a change from nothing, judged and saved as an edit is (`entry.edit`). */
	create(patch: EntryPatch) {
		return new EntryChange(undefined, this.draft({ id: crypto.randomUUID(), uid: crypto.randomUUID() }).patch(patch).fit(), patch)
	}

	/** Its address at the provider, which a reconcile matches the provider's list by: that list knows nothing of Mitra's rows. */
	@property({ type: 'string' }) uri!: string

	/** Whether two addresses name one calendar: providers vary the percent-encoding (`%40` or `@`) and the trailing slash. */
	static sameAddress(a: string, b: string) {
		return Source.addressKey(a) === Source.addressKey(b)
	}

	private static addressKey(uri: string) {
		let decoded = uri
		try {
			decoded = decodeURIComponent(uri)
		} catch {
			// A malformed escape compares as written.
		}
		return decoded.replace(/\/+$/, '')
	}

	/** Whether this calendar is the one at `uri`, however the provider spells it. */
	isAt(uri: string) {
		return Source.sameAddress(this.uri, uri)
	}

	/** The entry types this source can hold (RFC 4791 §5.2.3: empty accepts everything). */
	@equality()
	@property({ type: EntryTypes.Mapper, fieldName: 'entry_types', nullable: true })
	@converter(EntryTypes.converter)
	entryTypes: EntryTypes = EntryTypes.of(EntryType.Event, EntryType.Task)

	@equality()
	@property({ type: 'string' }) name!: string
	/** Provider's baseline name for this source to differentiate local vs remote renames during reconcile. */
	@property({ type: 'string', nullable: true }) remoteName?: string

	@equality()
	@converter(Color.converter)
	@property({ type: Color.Mapper, nullable: true }) color?: Color

	@equality()
	@property({ type: 'boolean', fieldName: 'read_only', nullable: true }) readOnly?: boolean

	@equality()
	@property({ type: 'boolean' }) hidden = false

	@equality()
	@property({ type: 'boolean' }) enabled = false

	/** Its place among all the person's calendars, which every grouping of them shows it by (sorted asc nulls last). */
	@equality()
	@property({ type: 'number', nullable: true }) order?: number

	get visible() {
		return this.enabled && !this.hidden
	}

	/** When its first import finished; none while it imports. */
	@converter(instant)
	@property({ type: 'Date', nullable: true }) importedAt?: Date

	get importing() {
		return this.enabled && !this.importedAt
	}

	/** Resets import timestamp and sync state for full re-import. */
	awaitImport() {
		this.importedAt = undefined
		this.syncState = undefined
	}

	/** Records successful full import. Returns true if this ended an active import. */
	markImported(): boolean {
		if (this.importedAt) {
			return false
		}
		this.importedAt = new Date()
		return true
	}

	@property({ type: 'json', nullable: true }) syncState?: Record<string, any>

	/** Whether the Routines tab leaves out what this calendar keeps doing: a work calendar's meetings are no routine of the person's. */
	@equality()
	@property({ type: 'boolean', fieldName: 'routines_disabled' }) routinesDisabled = false

	/** The group of the person's own it is in, if any. */
	@equality()
	@manyToOne(() => SourceGroup, { mapToPk: true, nullable: true, deleteRule: 'set null' }) groupId?: string

	/**
	 * Whether entries of `type` can live here. The provider's list decides for events and tasks. Availability
	 * fits any calendar, since Mitra stores it; whether a provider takes part is `capabilities.availability`.
	 */
	supportsEntryType(type: EntryType): boolean {
		return type.isAvailability || !this.entryTypes?.length || this.entryTypes.includes(type)
	}

	get supportedEntryTypes(): Array<EntryType> {
		return EntryType.all.filter(type => this.supportsEntryType(type))
	}

	get defaultEntryType(): EntryType {
		return this.supportsEntryType(EntryType.Event) ? EntryType.Event : this.entryTypes?.[0] ?? EntryType.Event
	}

	toggleEnabled() {
		this.enabled = !this.enabled
	}

	constructor(init?: Partial<Source>) {
		super()
		Object.assign(this, init)
	}

	override toString() {
		return `source "${this.name}"`
	}
}
