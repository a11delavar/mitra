import type { EntryOccurrence } from '#features/recurrence'
import { type Entry } from '../Entry.js'
import { EntryStore, reportSaveError } from './EntryStore.js'

/**
 * Which entry the editor is on: the one open right now, and the one it has been asked to open across
 * view navigation and refetches. Display lenses keep what it {@link holds} rendered, and the calendar
 * page mirrors its {@link target} into the URL.
 *
 * It is also what saves an edit. A field only changes the entry, which every view shows at once; the entry is saved
 * once the editor lets go of it, however it does (closed, its chip gone with a navigation, another entry opened,
 * the page left), so a provider that mails participants on every change hears of one. The editor's own element
 * cannot say so: it goes with its chip, as when a new date moves the entry to another day and it opens again there.
 */
export class EntryEditorIntent {
	private static pending?: Entry | string

	/** Fires `request` on every open request. A view that guards its templates re-renders nothing for one,
	 * so segments listen here to update themselves. */
	static readonly requests = new EventTarget()
	private static editing?: Entry
	/** The entry the editor may have changed, saved once it lets go of it. */
	private static session?: Entry
	/** The entry whose editor goes with its chip and opens again where it renders next, still the same edit. */
	private static reopening?: Entry

	/** The open entry as an id, or the requested one until it renders. A draft has none and is
	 * deliberately absent: an unsaved entry is nothing to link back to. */
	static get target() {
		return this.editing?.id ?? (typeof this.pending === 'string' ? this.pending : undefined)
	}

	/** Request opening the editor for a draft entry. */
	static openDraft(draft: Entry) {
		this.pending = draft
		this.release()
		EntryStore.notify()
		this.requests.dispatchEvent(new Event('request'))
	}

	/** Request opening the editor for an occurrence by its key, or a recurring entry's first shown one by its id, after render or refetch. */
	static requestOpen(id: string) {
		this.pending = id
		this.release()
		EntryStore.notify()
		this.requests.dispatchEvent(new Event('request'))
	}

	/**
	 * Opens the editor on `entry` again where it renders next, as a new date or type takes away the chip it is open
	 * from. Asked once the change has rendered, or the departing chip claims the request.
	 */
	static reopen(entry: Entry, request = () => entry.id ? this.requestOpen(entry.id) : this.openDraft(entry)) {
		this.reopening = entry
		setTimeout(() => {
			if (this.reopening === entry) {
				this.reopening = undefined
			}
			request()
		})
	}

	/** Whether the occurrence matches the pending open intent. */
	static shouldOpen(occurrence: EntryOccurrence) {
		if (typeof this.pending !== 'string') {
			return this.pending !== undefined && this.pending === occurrence.entry
		}
		return occurrence.key === this.pending || occurrence.entry.id === this.pending
			|| occurrence.recurringEntryId === this.pending
	}

	static consume() {
		this.pending = undefined
		this.release()
	}

	/** Records entry with active editor to keep it visible while display lenses are active. */
	static setEditing(entry: Entry, open: boolean) {
		const editing = open ? entry : this.isEditing(entry) ? undefined : this.editing
		if (this.editing !== editing) {
			this.editing = editing
			EntryStore.notify()
		}
		if (editing && this.session !== editing) {
			this.save()
			this.session = editing
		}
		this.release()
	}

	/** Whether the editor is about to open on `entry` again. */
	private static awaits(entry: Entry) {
		return this.reopening === entry || this.pending === entry || (entry.id !== undefined && this.pending === entry.id)
	}

	/** Saves what the editor changed once it holds the entry no more: neither open on it nor about to be again. */
	private static release() {
		const entry = this.session
		if (entry && !this.isEditing(entry) && !this.awaits(entry)) {
			this.save()
			this.session = undefined
		}
	}

	private static save() {
		if (this.session) {
			EntryStore.commit(this.session).catch(reportSaveError)
		}
	}

	/**
	 * Saves what the open editor changed so far, as the page goes out of sight: it may never come back. Not where
	 * saving would ask how far the change reaches, which nobody is there to answer; that waits for the editor to close.
	 */
	static flush() {
		if (this.session && !EntryStore.asksScope(this.session)) {
			this.save()
		}
	}

	/** Whether the entry (or its persisted equivalent) is currently being edited. */
	static isEditing(entry: Entry) {
		return this.editing !== undefined
			&& (this.editing === entry || (this.editing.id !== undefined && this.editing.id === entry.id))
	}

	/** Whether the occurrence is being edited or about to be, and must remain rendered. */
	static holds(occurrence: EntryOccurrence) {
		return this.shouldOpen(occurrence) || this.isEditing(occurrence.entry)
	}

	/** Clears pending request if no matching occurrence is present in the rendered set. */
	static settle(occurrences: ReadonlyArray<EntryOccurrence>) {
		if (typeof this.pending === 'string' && !occurrences.some(occurrence => this.shouldOpen(occurrence))) {
			this.pending = undefined
			this.release()
			EntryStore.notify()
		}
	}

	static reset() {
		this.pending = undefined
		this.editing = undefined
		this.session = undefined
		this.reopening = undefined
	}
}
