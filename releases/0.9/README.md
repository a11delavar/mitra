---
title: Live Markdown editor, notification services and webhooks, calendar grouping and TickTick
date: 2026-12-15
---
Mitra 0.9 makes descriptions easier to write and reminders easier to receive. The sidebar now groups calendars the way you think about them, Mitra checks with you before you finish a task that's still blocked, and dates follow your locale down to the digits. It also speaks Japanese, Korean and Vietnamese.

## Why Mitra
Last release of (the Gregorian) year!

Mitra began earlier this year from wanting a calendar that did not ask you to choose between being capable and belonging to you. Over the months since, it has become the calendar I always wished I had. It is calm to open every morning, dependable enough to stop thinking about, and by now the place where Mitra's own releases get planned.

Looking back at where it started a few months ago and where it stands now, I am proud of how far it has come. Thank you to everyone who used it, reported bugs, joined the discussions and sent pull requests. There is plenty more planned for the year ahead, so let's make it a good one.

[@a11delavar](https://github.com/a11delavar)

## Live Markdown Editor
An entry's description is one editor now: headings, lists, links, callouts and tables look formatted as you write, and only the line you're on shows its Markdown. Tick a checklist item right where it is, and make text bold or italic with Ctrl+B and Ctrl+I (⌘B and ⌘I on a Mac).

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="A task's description with a heading, a checklist, a callout and a table, one line showing its Markdown">
</picture>

## Notification services and webhooks
Reminders reach your phone through ntfy, or Telegram, Gotify, email and the many other services Apprise talks to, with no Mitra installed there. A webhook tells your own automations, such as Home Assistant, when a reminder comes due and when you create, change or delete an entry or complete a task, each request signed so it can be told to come from your Mitra.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="Settings open on Notifications: the default reminders, then an ntfy topic and a family chat through Apprise under Devices and services, then two webhooks, one for Home Assistant and one hearing only completed tasks">
</picture>

Docs: [Notification services](../../docs/notifications.md)

## Custom calendar grouping
Group the calendars in the sidebar your own way, beside grouping them by integration, and hide or show a whole group at once. Drag calendars from any integration into a group, and they keep their order whichever way you group them.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="The sidebar with Personal and Hobbies on top, then a Career group and a Family group that gathers a shared account's Partner and School calendars with Upkeep, and New group and the grouping button at the list's end, its Group by menu open on Custom">
</picture>

## Warning on blocked tasks
Tick off a task that's still waiting for another one, and Mitra checks with you first. Finished the other one too and just forgot to tick it? **Mark all as done** closes them together. Doing things out of order on purpose? **Only this one** completes just this task. Mitra never stands in your way, it only makes sure it wasn't a slip.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="The Still blocked question over a task that waits for another, with Mark all as done and Only this one">
</picture>

## Advanced locale
Mitra writes dates the way your language and region do, and now you can change each part on its own. Open **Advanced** under the language to pick the region, the calendar, a 12- or 24-hour clock, the day your week starts and the digits. Every option shows an example, so you see what you get before you pick it.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="Settings open on General: the Language's Advanced view, a row each for the region, calendar, clock, first day of the week and digits, and below them the date, weekend, numbers and time zone names they give">
</picture>

## TickTick
Connect your TickTick account, and your Inbox and lists sit on the same timeline as your events, synced both ways.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="The Add integration dialog, the pointer on TickTick among the other providers">
</picture>

Docs: [TickTick](../../docs/integrations/ticktick.md)

## More languages
Mitra now speaks Japanese, Korean and Vietnamese, each fully translated, including the docs and the website. Japanese and Korean are set in typefaces made for them.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="japanese-week-dark.webp">
	<img src="japanese-week-light.webp" alt="The week in Japanese, with a repeating event open in its editor">
</picture>

## Contributors
- [@a11delavar](https://github.com/a11delavar)
- [@d8monx](https://github.com/d8monx)
- [@Mugwort150](https://github.com/Mugwort150)
- Joaquín Galé
- [@Mugwort](https://github.com/Mugwort)
