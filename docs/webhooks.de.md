---
title: Webhooks
description: Sag deinen Automatisierungen, wann Erinnerungen fällig werden und sich Einträge ändern.
---

Ein Webhook ist eine Adresse von dir, der Mitra mitteilt, was passiert: ein Automatisierungswerkzeug, Home Assistant oder ein eigenes Skript. Jedes Ereignis kommt als `POST` mit JSON an, signiert, damit du erkennst, dass es von deinem Mitra kommt. Um deine Erinnerungen auf ein Telefon oder in eine Benachrichtigungs-App zu bekommen, nutze stattdessen [Benachrichtigungsdienste](notifications.md).

## Einen Webhook hinzufügen

Öffne **Einstellungen → Benachrichtigungen**, wähle unter **Webhooks** **Hinzufügen**, gib die Adresse ein und wähle die Ereignisse, von denen er erfährt. Anfangs sind alle eingeschaltet. Wähle **Hinzufügen** und kopiere dann das Signaturgeheimnis: Mitra zeigt es nur dieses eine Mal.

Über das **⋯**-Menü eines Webhooks benennst du ihn um, sendest ihm eine Test-Erinnerung oder entfernst ihn. Unter seinem Namen zeigt die Liste die Ereignisse, von denen er erfährt, und wann zuletzt eine Anfrage angekommen ist oder warum die letzte nicht ankam, etwa `HTTP 401`.

> [!CAUTION]
> Ein Webhook bekommt die Titel, Zeiten und Orte deiner Einträge und auch ihre Beschreibungen.

## Ereignisse

| Ereignis | Wann |
| --- | --- |
| `reminder.due` | Eine Erinnerung wird fällig. |
| `entry.created` | Du erstellst in Mitra einen Eintrag. |
| `entry.updated` | Du änderst in Mitra einen Eintrag. |
| `entry.deleted` | Du löschst in Mitra einen Eintrag. |
| `task.completed` | Du erledigst in Mitra eine Aufgabe. |

Änderungen, die eine Synchronisierung aus einer anderen Kalender-App mitbringt, werden nicht gesendet. Änderst du einen einzelnen Termin eines wiederkehrenden Eintrags, ändert das die Serie und macht diesen Termin zu einem eigenen Eintrag; deshalb gehen `entry.updated` und `entry.created` raus.

### Erinnerungen

Jede Erinnerung kommt so an, in der Sprache und Zeitzone des Browsers, in dem du den Webhook hinzugefügt hast:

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

`entry` ist der Eintrag, so wie die API ihn schreibt, samt Beschreibung, mit Beginn und Ende des Termins, für den diese Erinnerung gilt. Ein wiederkehrender trägt zusätzlich `occurrence`, den ursprünglichen Beginn, der diesen Termin benennt. Eine Test-Erinnerung hat keinen.

### Änderungen an Einträgen

Die anderen Ereignisse enthalten den `title` des Eintrags, seine Art als `kind` (`event` oder `task`), eine `url`, die ihn in Mitra öffnet, sofern er nicht gelöscht wurde, und `entry`, den Eintrag, so wie die API ihn schreibt.

## Die Signatur prüfen

Mitra signiert jede Anfrage so, wie [Standard Webhooks](https://www.standardwebhooks.com) es beschreibt, mit dem Geheimnis, das beim Hinzufügen des Webhooks angezeigt wurde. Die Prüfung ist freiwillig, aber sie zeigt dir, dass eine Anfrage wirklich von deinem Mitra kommt:

1. Nimm die Header `webhook-id` und `webhook-timestamp` und den unveränderten Body und verbinde sie mit Punkten: `id.timestamp.body`.
2. Berechne daraus einen HMAC-SHA256 mit den Bytes des Geheimnisses als Schlüssel: dem Base64 nach `whsec_`.
3. Vergleiche sein Base64 mit dem Header `webhook-signature`, der `v1,` und die Signatur enthält.

Die Standard-Webhooks-Bibliotheken für die meisten Sprachen erledigen diese Schritte für dich. Eine Wiederholung behält ihre `webhook-id`, sodass du eine schon verarbeitete verwerfen kannst.

## Wenn eine Anfrage nicht ankommt

Antwortet ein Webhook nicht oder mit einem Serverfehler, versucht Mitra es nach 5 Sekunden, 30 Sekunden und 2 Minuten erneut: bei einer Erinnerung nie später als fünf Minuten nach Beginn des Eintrags, bei einer Änderung nie später als fünf Minuten danach. Antworten wie `401` oder `404` werden nicht wiederholt, da sie sich nicht von selbst beheben; die Liste zeigt sie, bis du die Adresse korrigierst. Mitra folgt keinen Weiterleitungen, gib also die Adresse an, unter der dein Webhook antwortet.

## Auf dem Server

Links brauchen Mitras öffentliche Adresse, [`MITRA_URL`](configuration.md#set-the-public-url). Ohne sie nimmt Mitra die Adresse, unter der es zuletzt erreicht wurde, und solange es noch niemand geöffnet hat, sendet es Ereignisse ohne Links.

Ein Webhook kann in deinem eigenen Netz liegen, etwa Home Assistant unter `http://192.168.1.20:8123`. Auf einem Server, bei dem sich Fremde anmelden können, beschränkt [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) Webhooks auf öffentliche Adressen mit den Standardports. Die öffentliche Demo hat keine Webhooks.
