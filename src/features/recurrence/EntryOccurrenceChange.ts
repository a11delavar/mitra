import { type EntityManager } from '@mikro-orm/core'
import { type Entry, EntryCreated, EntryDeleted, EntryUpdated, TaskCompleted } from '#features/entries'
import type { Integration } from '#integrations'

/** Which of an entry's occurrences an edit or delete through one of them reaches. */
export enum EntryOccurrenceChangeScope {
	This = 'this',
	Following = 'following',
	All = 'all',
}

/** What an edit or delete through an occurrence does to its recurring entry. */
export class EntryOccurrenceChange {
	readonly entry!: Entry
	/** The recurring entry as it stands afterwards; in another calendar, it moves there. */
	readonly rewritten?: Entry
	/** The date it no longer yields. */
	readonly excluded?: Date
	/** An entry of its own: the occurrence that left, or the rule from it on. */
	readonly created?: Entry
	/** Whether the recurring entry goes entirely. */
	readonly removed?: boolean

	constructor(init: Pick<EntryOccurrenceChange, 'entry'> & Partial<EntryOccurrenceChange>) {
		Object.assign(this, init)
	}

	/** Writes the change, an entry for another calendar into `to`. Answers with the entry the occurrence now belongs to. */
	async save(em: EntityManager, from: Integration, to = from): Promise<Entry> {
		const { entry, rewritten, excluded, created, removed } = this
		// What an occurrence's edit makes out of the recurring entry stays in its routine, or out of them all, whatever the edit made of its title.
		for (const made of [rewritten, created]) {
			if (made) {
				made.routineId = entry.routineId
				made.routineDeclined = entry.routineDeclined
			}
		}
		if (removed) {
			await from.deleteEntry(em, entry)
			entry.dispatch(new EntryDeleted(entry))
			return entry
		}
		// Done here, where the recurring entry was not: a detached occurrence ticked off, or the rule from it on.
		const wasDone = entry.done
		const dispatchCompleted = (made: Entry) => {
			if (made.type.isTask && made.done && !wasDone) {
				made.dispatch(new TaskCompleted(made))
			}
		}
		if (excluded) {
			await from.excludeOccurrence(em, entry, excluded)
		}
		if (rewritten && rewritten.sourceId !== entry.sourceId) {
			const recreated = await to.recreate(em, rewritten, entry, from)
			recreated.dispatch(new EntryUpdated(recreated))
			dispatchCompleted(recreated)
			return recreated
		}
		if (rewritten) {
			await from.updateEntry(em, entry, rewritten)
		}
		if (excluded || rewritten) {
			entry.dispatch(new EntryUpdated(entry))
			dispatchCompleted(entry)
		}
		if (!created) {
			return entry
		}
		const made = await to.createEntry(em, created)
		made.dispatch(new EntryCreated(made))
		dispatchCompleted(made)
		return made
	}
}
