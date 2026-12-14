---
title: Live Markdown editor, better subtasks, TickTick, notification services and webhooks
---
Mitra 0.9 is still being planned. It brings bigger pieces of work together and shows what can be done next, lets the sidebar follow the way you think, and writes dates the way you read them.

## Live Markdown Editor
An entry's description is one editor now: headings, lists, links, callouts and tables look formatted as you write, and only the line you're on shows its Markdown. Tick a checklist item right where it is, and make text bold or italic with Ctrl+B and Ctrl+I (⌘B and ⌘I on a Mac).

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="A task's description with a heading, a checklist, a callout and a table, one line showing its Markdown">
</picture>

## Better subtasks
An entry's subtasks share a lane in the month and year views, so a project reads as one line, with its short subtasks folded into it. The table nests subtasks under their parent, and the year view can hide them. A task's progress weighs each subtask by its size, so a long piece of work counts for more than a quick one, and an event shows the progress of the tasks under it. A subtask without a due date of its own takes its parent's.

## Custom calendar grouping
Group the calendars in the sidebar your own way, beside grouping them by integration, and hide or show a whole group at once. Drag calendars from any integration into a group, and they keep their order whichever way you group them.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="The sidebar with Personal and Hobbies on top, then a Career group and a Family group that gathers a shared account's Partner and School calendars with Upkeep, and New group and the grouping button at the list's end, its Group by menu open on Custom">
</picture>

## Advanced locale
Mitra writes dates the way your language and region do, and now you can change each part on its own. Open **Advanced** under the language to pick the region, the calendar, a 12- or 24-hour clock, the day your week starts and the digits. Every option shows an example, so you see what you get before you pick it.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="Settings open on General: the Language's Advanced view, a row each for the region, calendar, clock, first day of the week and digits, and below them the date, weekend, numbers and time zone names they give">
</picture>

## Tasks that can be done now
Planning lists the open tasks no other open task blocks in a section of their own, so it's clear what you can work on right now.

## Warning on blocked tasks
Tick off a task that's still waiting for another one, and Mitra checks with you first. Finished the other one too and just forgot to tick it? **Mark all as done** closes them together. Doing things out of order on purpose? **Only this one** completes just this task. Mitra never stands in your way, it only makes sure it wasn't a slip.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="The Still blocked question over a task that waits for another, with Mark all as done and Only this one">
</picture>

## TickTick
Connect your TickTick account, and your Inbox and lists sit on the same timeline as your events, synced both ways.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="The Add integration dialog, the pointer on TickTick among the other providers">
</picture>

Docs: [TickTick](../../docs/integrations/ticktick.md)

## Notification services and webhooks
Reminders reach your phone through ntfy, or Telegram, Gotify, email and the many other services Apprise talks to, with no Mitra installed there. A webhook tells your own automations, such as Home Assistant, when a reminder comes due and when you create, change or delete an entry or complete a task, each request signed so it can be told to come from your Mitra.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="Settings open on Notifications: the default reminders, then an ntfy topic and a family chat through Apprise under Devices and services, then two webhooks, one for Home Assistant and one hearing only completed tasks">
</picture>

Docs: [Notification services](../../docs/notifications.md)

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
