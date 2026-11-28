import { CreateSource, CreateSourceGroup, DeleteSourceGroup, DisconnectIntegration, GroupSource, ListIntegrations, ListSourceGroups, RenameSourceGroup, ReorderIntegrations, ReorderSourceGroups, ReorderSources, SetSourceVisibility, SetSourcesVisibility, ShowOnlySource, RestoreSourceVisibility, RenameSource, RecolorSource, RenameIntegration, SetDefaultCalendar, SetSourceRoutines } from '#operations'
import { EntryType } from '#features/entries'
import { Integration } from '#integrations'
import { session } from '#infrastructure/http/PageSession.js'
import { PageState } from '#infrastructure/http/PageState.js'
import { byOrder, include, reorder } from '#infrastructure/model'
import type { Color } from '../Color.js'
import { Source } from '../Source.js'
import type { SourceGroup } from '../SourceGroup.js'

/** The user's calendars as this device knows them: the integrations and their sources, what each can hold and what it allows, and the groups of the user's own. */
export class Calendars {
	private static all = new Array<Integration>()
	private static ownGroups = new Array<SourceGroup>()
	private static renamingId?: string

	/** Loads them in the user's order, each integration's sources too. */
	static async fetch() {
		const [integrations, groups] = await Promise.all([ListIntegrations.call(), ListSourceGroups.call()])
		Calendars.adopt(integrations, groups)
	}

	static adopt(integrations: Array<Integration>, groups = new Array<SourceGroup>()) {
		Calendars.all = integrations
		Calendars.ownGroups = groups
		Calendars.sort()
	}

	/** Puts the integrations, each one's calendars and the groups in the user's order, as loading or reordering them leaves to do. */
	private static sort() {
		for (const integration of Calendars.all) {
			integration.sources = [...integration.sources].sort(byOrder)
		}
		Calendars.all.sort(byOrder)
		Calendars.ownGroups.sort(byOrder)
		PageState.changed()
	}

	static get integrations(): Array<Integration> {
		return [...Calendars.all]
	}

	static get sources(): Array<Source> {
		return Calendars.all.flatMap(integration => integration.sources)
	}

	/** Where entries can live. Unlike the visible ones, these include hidden calendars. */
	static get enabled(): Array<Source> {
		return Calendars.sources.filter(source => source.enabled)
	}

	static get visible(): Array<Source> {
		return Calendars.sources.filter(source => source.visible)
	}

	/** Names the calendars on show, whatever their order: once it differs, the entries on show are others'. */
	static get visibleKey() {
		return Calendars.visible.map(source => source.id).sort().join()
	}

	/** Whether the calendar is the only one on show. */
	static showsOnly(source: Source) {
		const visible = Calendars.visible
		return visible.length === 1 && visible[0]?.id === source.id
	}

	static getSource(id: string) {
		return Calendars.sources.find(source => source.id === id)
	}

	static getIntegration(id: string) {
		return Calendars.all.find(integration => integration.id === id)
	}

	/** The id of the calendar the user chose as default, if any. */
	static get defaultId(): string | undefined {
		return session.user?.defaultSourceId ?? undefined
	}

	/** Where a new entry goes: the default calendar while visible, writable and able to hold `type`, else the first that is. */
	static getPrimary(type?: EntryType): Source | undefined {
		const candidates = Calendars.visible.filter(source => source.writable && (!type || source.canHold(type)))
		return candidates.find(source => source.id === Calendars.defaultId) ?? candidates[0]
	}

	/** Whether new entries go to the calendar. */
	static isDefault(source: Source) {
		return Calendars.getPrimary()?.id === source.id
	}

	/** Whether the user chose the calendar as the default, which the first one shown is without a choice. */
	static isChosenDefault(source: Source) {
		return Calendars.defaultId === source.id
	}

	/** Where a new task goes, as the planning list and the timeline add one. */
	static get taskTarget() {
		return Calendars.getPrimary(EntryType.Task)
	}

	static canCopyEntriesOut(source: Source) {
		return Calendars.sources.some(other => other.id !== source.id && other.writable)
	}

	static canMoveEntriesOut(source: Source) {
		return Calendars.canCopyEntriesOut(source) && source.capabilities.entries.delete
	}

	/** The groups of the user's own, in their order. */
	static get groups(): Array<SourceGroup> {
		return [...Calendars.ownGroups]
	}

	/** The calendars put in the group, or in none, in the one order every grouping lists calendars by. */
	static sourcesIn(group: SourceGroup | undefined): Array<Source> {
		return Calendars.enabled.filter(source => source.groupId === group?.id).sort(byOrder)
	}

	/** Orders the calendars `ids` names among each other, at once, and reloads them all should the server refuse it. */
	static async reorderSources(ids: Array<string>) {
		reorder(Calendars.sources, ids)
		Calendars.sort()
		await ReorderSources.call({ ids }).catch(() => Calendars.fetch())
	}

	/** Orders the integrations as `ids` names them, at once, and reloads them all should the server refuse it. */
	static async reorderIntegrations(ids: Array<string>) {
		reorder(Calendars.all, ids)
		Calendars.sort()
		await ReorderIntegrations.call({ ids }).catch(() => Calendars.fetch())
	}

	/** Orders the user's groups as `ids` names them, at once, and reloads them all should the server refuse it. */
	static async reorderGroups(ids: Array<string>) {
		reorder(Calendars.ownGroups, ids)
		Calendars.sort()
		await ReorderSourceGroups.call({ ids }).catch(() => Calendars.fetch())
	}

	/** Adds a group named "Group", which starts out being renamed. */
	static async createGroup() {
		const group = await CreateSourceGroup.call({ name: String(t('Group')) })
		await Calendars.fetch()
		Calendars.startRenaming(group)
	}

	/** Renames the group at once, a blank name leaving it the one it has, and reloads them all should the server refuse it. */
	static async renameGroup(group: SourceGroup, name: string) {
		if (!name) {
			return
		}
		group.name = name
		PageState.changed()
		await RenameSourceGroup.call({ id: group.id, name }).catch(() => Calendars.fetch())
	}

	/** Deletes the group, its calendars staying in none. */
	static async deleteGroup(group: SourceGroup) {
		await DeleteSourceGroup.call({ id: group.id })
		await Calendars.fetch()
	}

	/**
	 * Puts the calendar in the group, out of the one it was in, or in none, at once, and reloads them all should the server
	 * refuse it. With `ids`, the calendars there are then in that order; without, it keeps its place among all calendars.
	 */
	static async moveToGroup(source: Source, group: SourceGroup | undefined, ids?: Array<string>) {
		source.groupId = group?.id
		if (ids) {
			reorder(Calendars.sources, ids)
		}
		Calendars.sort()
		await GroupSource.call({ id: source.id, groupId: group?.id ?? null, ids }).catch(() => Calendars.fetch())
	}

	/** Renames the calendar at once, and reloads them all should the server refuse the name. */
	static async rename(source: Source, name: string) {
		source.name = name
		PageState.changed()
		await RenameSource.call({ id: source.id, name }).catch(() => Calendars.fetch())
	}

	/**
	 * Renames the integration at once, a blank name giving it back its account's, and reloads them all should the server
	 * refuse it. Without a name of its own, a blank one has nothing to give back.
	 */
	static async renameIntegration(integration: Integration, name: string) {
		if (!name && !integration.name) {
			return
		}
		integration.name = name || undefined
		PageState.changed()
		await RenameIntegration.call({ id: integration.id, name }).catch(() => Calendars.fetch())
	}

	/** Adds a calendar named "Calendar" to the integration, which starts out being renamed. */
	static async createSource(integration: Integration) {
		const source = await CreateSource.call({ id: integration.id, name: String(t('Calendar')) })
		await Calendars.fetch()
		Calendars.startRenaming(source)
	}

	/** Disconnects the integration, its calendars and their entries going with it. */
	static async disconnect(integration: Integration) {
		await DisconnectIntegration.call({ id: integration.id })
		await Calendars.fetch()
	}

	/** Has the calendar or the group renamed where it is listed, as its menu asks and a new one starts out. */
	static startRenaming(named: { readonly id: string }) {
		Calendars.renamingId = named.id
		PageState.changed()
	}

	static isRenaming(named: { readonly id: string }) {
		return Calendars.renamingId === named.id
	}

	/** It has its name, or keeps the one it had. */
	static stopRenaming(named: { readonly id: string }) {
		if (Calendars.isRenaming(named)) {
			Calendars.renamingId = undefined
			PageState.changed()
		}
	}

	static async recolor(source: Source, color: Color) {
		await RecolorSource.call({ id: source.id, color })
		source.color = color
		PageState.changed()
	}

	/** Makes the calendar the default for new entries, or with none, leaves it to the first one shown. */
	static async setDefault(source?: Source) {
		await session.keepUser(SetDefaultCalendar.call({ sourceId: source?.id ?? null }))
	}

	/** Chooses the calendar as the default, or gives the choice up where it is the chosen one. */
	static async toggleDefault(source: Source) {
		const chosen = Calendars.isChosenDefault(source)
		if (chosen || !Calendars.isDefault(source)) {
			await Calendars.setDefault(chosen ? undefined : source)
		}
	}

	static async setHidden(source: Source, hidden: boolean) {
		await SetSourceVisibility.call({ id: source.id, hidden })
		source.hidden = hidden
		PageState.changed()
	}

	/** Hides or shows the calendars together, sending only those that change. */
	static async setAllHidden(sources: ReadonlyArray<Source>, hidden: boolean) {
		const changing = sources.filter(source => source.hidden !== hidden)
		if (!changing.length) {
			return
		}
		await SetSourcesVisibility.call({ ids: changing.map(source => source.id), hidden })
		for (const source of changing) {
			source.hidden = hidden
		}
		PageState.changed()
	}

	/** Leaves the calendar's routines out of the Routines tab, or brings them back. */
	static async setRoutinesDisabled(source: Source, disabled: boolean) {
		await SetSourceRoutines.call({ id: source.id, disabled })
		source.routinesDisabled = disabled
		PageState.changed()
	}

	/** Shows the calendar if it is hidden, as an entry opens only where it renders. */
	static async show(source: Source | undefined) {
		if (source?.hidden) {
			await Calendars.setHidden(source, false)
		}
	}

	/** Shows the calendar alone, remembering what was visible before. */
	static async solo(source: Source) {
		await session.keepUser(ShowOnlySource.call({ id: source.id }))
		await Calendars.fetch()
	}

	/** Whether a solo is on, which `restoreVisibility` ends. */
	static get canRestoreVisibility() {
		return !!session.user?.previouslyHiddenSourceIds
	}

	static async restoreVisibility() {
		await session.keepUser(RestoreSourceVisibility.call())
		await Calendars.fetch()
	}

	/** Shows the calendar alone, or ends the solo that is on. */
	static async toggleSolo(source: Source) {
		await (Calendars.canRestoreVisibility ? Calendars.restoreVisibility() : Calendars.solo(source))
	}
}

include.from(Integration, id => Calendars.getIntegration(id))
include.from(Source, id => Calendars.getSource(id))
