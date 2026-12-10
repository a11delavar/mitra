---
title: Time zones
description: How Mitra shows an entry's own time zone, and how to add the hours of other time zones to the week view.
---

Mitra shows times in your time zone, the one your device is set to. When you travel and your device changes zone, Mitra follows. In the editor, this zone is called the **current** time zone. Your **home** is the zone you belong to, and stays beside the current one while you travel.

An entry can also have a time zone of its own, such as a flight that leaves at 9:00 in New York. And the week view can show the hours of other time zones beside yours.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/screenshots/time-zone-detail-dark.webp">
  <img src="../assets/screenshots/time-zone-detail-light.webp" alt="A new entry's editor with its time zone set to GMT+1 Lisbon, showing 11:00 in Lisbon, while the entry sits at 12:00 on the Berlin week behind it" />
</picture>

## An entry's time zone

Every entry with times has a time zone. The entries you create take yours, and entries from other apps keep the zone they were made in.

Open an entry to see its zone in the row with the globe, below its dates, written as an offset and a city, such as "GMT-4 New York". All-day entries have no time zone and no such row, because they cover the same days for everyone.

### Change an entry's time zone

Click the zone and pick another one. The list starts with the zones of the country your [language](settings.md#general) is set for, then every zone, and marks your home with a house where it stands, and your current zone with a pin while you're away. Zones that keep the same name and clock all year share one row, which stands for one of their cities, your own zone's or your country's where it has one, such as Central European Time for Berlin in Germany. The arrow at the end of the row unfolds the other cities, such as Paris and Amsterdam, and a search unfolds the rows it finds something in. Type a city, a country, a zone's name or an offset to find one.

The entry keeps its clock times in the new zone: a meeting at 9:00 in Berlin becomes a meeting at 9:00 in New York. If only the zone was wrong and the meeting itself didn't move, change its times afterwards.

### Your time or the entry's

When an entry's zone differs from yours, the editor shows its times in your zone, so a meeting at 9:00 in New York reads 15:00 if you're in Berlin. A button beside the zone switches to the entry's own time and back. It shows a pin while you see your time and a globe while you see the entry's, and pointing at it tells you which one you're looking at.

You can edit the times either way. To change the zone itself, switch to the entry's time first.

### Same time everywhere

Some entries come from other apps without any time zone, and show **Same time everywhere**. Their times belong to no place: an alarm at 7:00 is meant at 7:00 wherever you are, and the editor shows it at 7:00 in every time zone. Its reminders go off at that clock time on each device.

Picking a zone for such an entry gives it that zone and keeps its clock times. On a calendar that keeps such times, any entry can have one: pick **Same time everywhere** at the top of the list, and its clock times stay too.

### Which calendars support this

- **Calendars stored in Mitra**, [calendar servers](integrations/caldav.md) and [Google Calendar](integrations/google.md) keep each entry's time zone, and other apps see it. Mitra and calendar servers also keep times that are the same everywhere; Google Calendar has none, so moving such an entry there fixes it to a zone.
- **[Notion](integrations/notion.md)** has no time zones. Its times show in yours, and the editor has no time zone row.
- **[Todoist](integrations/todoist.md)** keeps each task's time zone, or [the same time everywhere](#same-time-everywhere) for what Todoist calls a floating time.
- **[TickTick](integrations/ticktick.md)** keeps each task's time zone, or [the same time everywhere](#same-time-everywhere) for what TickTick calls a floating time.
- **[Tempo](integrations/tempo.md)** reads worklogs in the time zone of your Jira profile, and the editor has no time zone row either.
- **[Subscriptions](integrations/subscriptions.md)** are read-only: you can see an entry's zone and switch between the two times, but not change it.

## Time zones in the week view

The [week view](views/week.md) can show the hours of other time zones in columns beside yours, so you see what time it is there at every hour of your day.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/screenshots/time-zones-detail-dark.webp">
  <img src="../assets/screenshots/time-zones-detail-light.webp" alt="The week view with an EDT column of New York hours beside the GMT+2 column, so 07:00 in Berlin reads 01:00 in New York" />
</picture>

### Add a time zone to the week

Point at the top of the time column and press **＋** (**Add time zone**). The list ticks the zones you already have, with a house on your home and a pin on your current zone while you're away. Pick a zone to add its column, or a ticked one to take its column away. The list stays open for more. Your current zone stays the column next to the days, and your home stays too.

Each column is headed by a short name: the abbreviation people use for the zone, such as "PDT" or "BST", or where none is in use, its place, such as "Iran". The abbreviation follows your [language](settings.md#general): Berlin reads "CEST" in English and "MESZ" in German, and where your region has none for a zone, the zone's own region lends its. Point at a name to see the full one.

### Rename or remove a time zone

Click a zone's name and choose **Rename** to give it a label of your own, such as "Mom", **Make home** to make it your home, or **Remove** to take its column away. To go back to the automatic name, rename it to nothing.

Your current zone and your home can be renamed, but not removed. To replace your home, make another zone home.

### Fold the extra columns away

The extra columns take room from the days. To hide them, point at the top of the time column and press the arrow below the **＋**. Press it again to show them. You can also drag the time column toward the days to open them, and back to close them, which is the way to do it on a touch screen.

On a narrow screen, the columns start folded away until you open or close them yourself. Adding a zone always brings them out.

### Across your devices

Your home, the zones you add, and every name you give one belong to your account, so they show on every device you use. Whether the columns are folded stays on each device.

Your home is the zone of the first device you open Mitra on. On a trip, the zone you're in becomes the column next to the days and your home stays beside it, without anything being added to your list, so back home it's one column again. Naming the zone you're in keeps it on your list. If you move, choose **Make home** on the zone you live in now, and your old home stays as a column until you remove it.
