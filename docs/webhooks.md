---
title: Webhooks
description: Tell your automations when reminders come due and entries change.
---

A webhook is an address of yours that Mitra tells what happens: an automation tool, Home Assistant, or a script of your own. Each event arrives as a `POST` with JSON, signed so you can tell it came from your Mitra. To get your reminders on a phone or in a notification app, use [notification services](notifications.md) instead.

## Add a webhook

Open **Settings → Notifications**, choose **Add** under **Webhooks**, enter the address and pick the events it hears of. All of them are on to begin with. Choose **Add**, then copy the signing secret: Mitra shows it only this once.

Each webhook's **⋯** menu renames it, sends it a test reminder or removes it. Below its name, the list shows the events it hears of and when a request last arrived, or why the last one didn't, such as `HTTP 401`.

> [!CAUTION]
> A webhook receives your entries' titles, times and places, and their descriptions too.

## Events

| Event | When |
| --- | --- |
| `reminder.due` | A reminder comes due. |
| `entry.created` | You create an entry in Mitra. |
| `entry.updated` | You change an entry in Mitra. |
| `entry.deleted` | You delete an entry in Mitra. |
| `task.completed` | You complete a task in Mitra. |

Changes a sync brings in from another calendar app aren't sent. Changing one date of a repeating entry changes the series and makes that date an entry of its own, so it sends `entry.updated` and `entry.created`.

### Reminders

Each reminder arrives like this, written in the language and time zone of the browser you added the webhook from:

```json
{
	"type": "reminder.due",
	"timestamp": "2026-10-12T13:00:00.000Z",
	"data": {
		"title": "Dentist",
		"body": "15:30 · Main St 4",
		"url": "https://mitra.example.com/?date=2026-10-12&selected=123",
		"kind": "event",
		"minutesBefore": 30,
		"entry": {
			"@type": "Entry",
			"id": "123",
			"sourceId": "456",
			"heading": "Dentist",
			"description": "Bring the X-rays",
			"location": "Main St 4",
			"start": "2026-10-12T13:30:00.000Z",
			"end": "2026-10-12T14:30:00.000Z",
			"allDay": false,
			"timeZone": "Europe/Berlin",
			"reminders": [30],
			"type": "event"
		}
	}
}
```

`entry` is the entry as the API writes it, its description included, with the start and end of the date this reminder is for. A repeating one also carries `occurrence`, the original start that names that date. A test reminder has none.

### Changes to entries

The other events carry the entry's `title`, its `kind` (`event` or `task`), a `url` that opens it in Mitra unless it was deleted, and the `entry` as the API writes it.

## Check the signature

Mitra signs every request as [Standard Webhooks](https://www.standardwebhooks.com) describes, with the secret shown when you added the webhook. Checking it is optional, but it tells you a request really came from your Mitra:

1. Take the `webhook-id` and `webhook-timestamp` headers and the raw body, and join them with dots: `id.timestamp.body`.
2. Compute an HMAC-SHA256 of that, keyed with the secret's bytes: the base64 after `whsec_`.
3. Compare its base64 with the `webhook-signature` header, which reads `v1,` and the signature.

The Standard Webhooks libraries for most languages do these steps for you. A retry keeps its `webhook-id`, so you can drop one you already handled.

## When a request doesn't arrive

If a webhook doesn't answer, or answers with a server error, Mitra tries again after 5 seconds, 30 seconds and 2 minutes: for a reminder never later than five minutes after the entry's start, for a change never later than five minutes after it. Answers such as `401` or `404` aren't retried, as they won't fix themselves; the list shows them until you fix the address. Mitra doesn't follow redirects, so give the address your webhook answers at.

## On the server

Links need Mitra's public address, [`MITRA_URL`](configuration.md#set-the-public-url). Without it, Mitra uses the address it was last reached at, and before anyone has opened it, sends events without them.

A webhook may be on your own network, such as Home Assistant at `http://192.168.1.20:8123`. On a server people you don't know can sign in to, [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) keeps webhooks to public addresses on the standard ports. The public demo has no webhooks.
