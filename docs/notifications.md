---
title: Notification services
description: Send your reminders to ntfy or Apprise.
---

Besides the browsers that show your [reminders](reminders.md), Mitra can send them to a service you run or use already: an [ntfy](https://ntfy.sh) topic, or an [Apprise](https://github.com/caronc/apprise-api) API. That's how reminders reach a notification pipeline of your own, or a phone where Mitra isn't installed.

To tell your automations when reminders come due and entries change, add a [webhook](webhooks.md) instead.

## Add a service

Open **Settings → Notifications**, choose **Add** under **Devices and services**, and pick the service. Fill in its address and choose **Add**. Mitra sends a test reminder straight away, so the list shows at once whether it arrived.

A service gets every reminder, just as each device does, written in the language and time zone of the browser you added it from. It appears in the same list as your devices, where its **⋯** menu renames it, sends it another test or removes it. Below its name, the list shows when a reminder last arrived, or why the last one didn't, such as `HTTP 401`.

> [!CAUTION]
> A service receives your entries' titles, times and places. On the public ntfy.sh, a topic has no password: anyone who knows or guesses its name can read every reminder sent to it. Pick a long, random name, or use a server of your own that asks for an access token.

## ntfy

Enter the topic's address, such as `https://ntfy.sh/my-reminders`, or the same on your own server. If the topic is protected, give an access token (`tk_…`) or `user:password`.

Tapping the notification opens the entry.

On iOS, ntfy delivers instantly only through ntfy.sh. If you run your own ntfy server, set `upstream-base-url: "https://ntfy.sh"` in its `server.yml`, or reminders can arrive hours late.

## Apprise

Enter the address of your Apprise API, such as `http://apprise:8000`. Then either:

- give the **Configuration key** of a configuration saved there, and optionally a **Tag** to reach only some of its services, or
- leave the key empty and give the **Apprise URLs** of the services to notify, separated by spaces.

If your Apprise API asks for a password, give it as `user:password` under **Credentials**. Apprise has no buttons, so the link to the entry is the last line of the message.

## Automations and the API

Where people [sign in](sso.md), an access token from **Settings → AI** works for the whole API, not just for [AI tools](ai-connectors.md). Send it as `Authorization: Bearer mitra_…`; a read-only token can only read. Without sign-in, the API needs no token.

## When a reminder doesn't arrive

If a service doesn't answer, or answers with a server error, Mitra tries again after 5 seconds, 30 seconds and 2 minutes, but never later than five minutes after the entry's start: a reminder that arrives after the event is worse than none. Answers such as `401` or `404` aren't retried, as they won't fix themselves; the list shows them until you fix the service or its address. Mitra never removes a service on its own.

Mitra doesn't follow redirects, so give the address the service answers at.

## On the server

Links need Mitra's public address, [`MITRA_URL`](configuration.md#set-the-public-url). Without it, Mitra uses the address it was last reached at, and before anyone has opened it, sends reminders without them.

A service may be on your own network, such as ntfy at `http://192.168.1.20`. On a server people you don't know can sign in to, [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) keeps services to public addresses on the standard ports. The public demo doesn't send to services at all.
