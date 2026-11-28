---
title: Calendars
description: Choose which calendars Mitra imports, rename, recolor, reorder and hide them, pick where new entries go, and move entries between calendars.
---

Every row in the sidebar's **Calendars** tab is a calendar. Some are [stored in Mitra](integrations/mitra.md), and some come from an account you connected. They sit under the heading of the integration they belong to, and everything on this page works the same for all of them, unless it says otherwise. You can also [group them your own way](#group-your-calendars), across accounts.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/screenshots/calendars-detail-dark.webp">
  <img src="../assets/screenshots/calendars-detail-light.webp" alt="The sidebar, listing an account and its five calendars, each in its own colour" />
</picture>

A calendar is one row, even when it holds both events and tasks, as most CalDAV calendars do. Whether a given entry is an event or a task belongs to the entry.

## Choose what gets imported

When you connect an account, Mitra finds its calendars and lists them, all ticked, each saying what it holds, such as "Events · Tasks". Untick the ones you don't want before you save. You can change your mind later under the account's **⋯ → Edit**, where calendars added to the account since then wait unticked. Mitra only syncs and stores the calendars that are turned on, so the others cost nothing.

## Add or delete a calendar

A calendar from a connected account is created and deleted at the provider, and Mitra notices on its next sync. Mitra calendars are the exception: add one with **New calendar** in the **⋯** menu on the Mitra heading, and delete one with **Delete calendar** in its own **⋯** menu. If it still has entries, Mitra offers **Move entries first…**, so nothing is lost by accident.

## Hide a calendar

The eye at the end of a row hides that calendar's entries. Hiding is only about what you see: the calendar keeps syncing, and its entries come straight back when you show it again. Search still finds them, dimmed. The eye on a heading hides or shows every calendar under it at once.

Hiding doesn't mute a calendar, so its [reminders](reminders.md) still go off. To stop a calendar entirely, turn it off under its account's **⋯ → Edit**.

### Show only one calendar

To clear everything else away, choose **Only show this calendar** in a calendar's **⋯** menu, or <kbd>Alt</kbd>-click its eye. Every other calendar hides, and Mitra remembers which ones you had showing. The same menu item then reads **Show previously visible calendars** and brings them back.

Calendars that were already hidden before stay hidden. A calendar you connected in the meantime shows, since it wasn't part of what you put away. Showing a calendar by hand doesn't cost you the way back to the rest either. You can also do both from the [command palette](shortcuts.md) by searching for a calendar's name.

## Rename

Double-click a calendar's name, or choose **Rename** in its **⋯** menu. The name is yours: syncing never overwrites it. Mitra only takes the provider's name again when the calendar is actually renamed there.

## Recolor

Pick a color in the calendar's **⋯** menu. Until you do, a calendar uses the color its provider gives it. If the provider gives none, Mitra picks one from the calendar's address, so it looks the same on every device. Entries take their calendar's color unless they have a color of their own.

## Reorder

Calendars start in the order Mitra found them, and accounts in the order you connected them. To arrange them yourself, drag a calendar up or down, or drag a group by its heading to move it with all its calendars. On a touch screen, press and hold for a moment before you drag, since a plain swipe scrolls the list. **Move up** and **Move down** in the **⋯** menu do the same without dragging.

All your calendars share one order, so they keep their places relative to each other whichever way you group them. Grouped by integration, a calendar only moves within its own account. A calendar you turn on later joins the end, so it doesn't disturb the order you set.

## Group your calendars

The sidebar groups calendars by the account they come from until you choose otherwise. Hover the calendar list and press the grouping button at its end, in line with the eyes, to choose:

- **Integration**: one heading per account.
- **Custom**: groups you make yourself, each holding calendars from any account.

In **Custom**, **New group** at the end of the list adds a group and lets you name it straight away. Drag a calendar into a group, or choose **Move to group** in its **⋯** menu. Calendars in no group sit at the top of the list, without a heading: drag one above the first group to take it out of its group. Rename, move or delete a group from its heading's **⋯** menu. Deleting a group keeps its calendars, which go back to the top. A calendar is in one group at most.

On a touch screen the grouping button and **New group** always show. The same choice is under **Settings → Calendar**, and your groups follow you to every device.

## Where new entries land

The calendar with the filled icon is your default: new entries go there unless you pick another. Click a calendar's icon to make it the default, and click the default's icon again to clear it. Without a default, or while yours is hidden, new entries go to the first calendar that's showing, and the filled icon moves there, so moving a calendar to the top also makes it the default. The same choice is under **Settings → Entries**. A read-only calendar can't be the default.

New entries are events, unless the calendar can only hold tasks, as a Notion view can. While an entry is new, its editor has an **Event** / **Task** switch. Once it's saved, change it with **Type** in the editor, as long as its calendar can hold the other kind. A repeating entry keeps its type.

## Move or copy every entry to another calendar

**Move entries to…** in a calendar's **⋯** menu, or **Move entries from …** in the command palette, moves everything in it to another calendar at once. Pick where they should go, and before anything happens, Mitra shows you what the move would cost:

```
19 of 21 entries move to Personal
✓ 15 arrive with everything they carry
! 4 lose their reminders
⨯ 2 repeat and stay here
```

The report depends on what the destination can hold, so it reads differently for a CalDAV calendar than for a Notion view. Entries the destination can't take at all, like a repeating entry going to Notion, stay where they are and are listed by name.

**Copy instead** leaves the originals where they are and puts a copy of each in the destination. That's also how you take entries out of a read-only calendar, such as a subscription: it can be copied from, but not moved out of.

Links between the entries you move come along, even into Notion, which gives every page a new ID. Links from entries that stay behind keep pointing at the ones that moved.

If the destination can't repeat entries, Mitra asks what to do with the repeating ones: leave them here, or flatten them into single entries, one for each occurrence in the coming year, that no longer repeat. It never flattens without asking.

> [!NOTE]
> Mitra copies first and deletes the originals only once their copies have landed. There's no undo across two providers, so this order is the safety net: if something goes wrong, you may end up with an entry in both calendars, but never with one missing. If copying fails, the whole move stops and nothing is deleted.

### Move a single entry

To move one entry, open it and pick another calendar in its editor. For a repeating entry, Mitra asks which ones you mean. **This entry** moves that one occurrence on its own, **This and following entries** moves the rest of the series and leaves the earlier occurrences behind, and **All entries** moves the whole series, repeat rule and all.

## Read-only calendars

Some calendars can't be changed from Mitra: [calendar subscriptions](integrations/subscriptions.md), and calendars someone shared with you to view only. Mitra notices this on its own and marks them read-only.

You can open their entries and read, select and copy everything in them, but you can't create, change, move or delete entries there, and an entry can't be moved into one. Renaming, recoloring, reordering and hiding still work, since those are your own view of the calendar. If the owner later lets you make changes, Mitra notices on the next sync.
