---
title: Webhooks
description: Laat je automatiseringen weten wanneer herinneringen afgaan en items veranderen.
---

Een webhook is een adres van jou waaraan Mitra laat weten wat er gebeurt: een automatiseringstool, Home Assistant of een eigen script. Elke gebeurtenis komt binnen als een `POST` met JSON, ondertekend zodat je weet dat hij van jouw Mitra komt. Wil je je herinneringen op een telefoon of in een meldingsapp krijgen, gebruik dan [meldingsdiensten](notifications.md).

## Een webhook toevoegen

Open **Instellingen → Meldingen**, kies **Toevoegen** onder **Webhooks**, vul het adres in en kies de gebeurtenissen waarvan hij hoort. In het begin staan ze allemaal aan. Kies **Toevoegen** en kopieer dan het ondertekeningsgeheim: Mitra toont het alleen deze ene keer.

Via het **⋯**-menu van een webhook geef je hem een andere naam, stuur je hem een testherinnering of verwijder je hem. Onder zijn naam laat de lijst zien van welke gebeurtenissen hij hoort en wanneer er voor het laatst een verzoek aankwam, of waarom het laatste niet aankwam, zoals `HTTP 401`.

> [!CAUTION]
> Een webhook krijgt de titels, tijden en plaatsen van je items, en ook hun beschrijvingen.

## Gebeurtenissen

| Gebeurtenis | Wanneer |
| --- | --- |
| `reminder.due` | Een herinnering gaat af. |
| `entry.created` | Je maakt een item in Mitra. |
| `entry.updated` | Je wijzigt een item in Mitra. |
| `entry.deleted` | Je verwijdert een item in Mitra. |
| `task.completed` | Je rondt een taak af in Mitra. |

Wijzigingen die een synchronisatie uit een andere agenda-app meebrengt, worden niet gestuurd. Wijzig je één datum van een herhalend item, dan verandert de reeks en wordt die datum een zelfstandig item. Dat stuurt dus `entry.updated` en `entry.created`.

### Herinneringen

Elke herinnering komt zo binnen, in de taal en tijdzone van de browser waarin je de webhook hebt toegevoegd:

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

`entry` is het item zoals de API het schrijft, met de beschrijving erbij, en met het begin en einde van de datum waarvoor deze herinnering geldt. Een herhalend item heeft ook `occurrence`, het oorspronkelijke begin dat die datum aanduidt. Een testherinnering heeft er geen.

### Wijzigingen in items

De andere gebeurtenissen bevatten de `title` van het item, zijn `kind` (`event` of `task`), een `url` die het in Mitra opent, tenzij het is verwijderd, en het item zelf als `entry`, zoals de API het schrijft.

## De handtekening controleren

Mitra ondertekent elk verzoek zoals [Standard Webhooks](https://www.standardwebhooks.com) het beschrijft, met het geheim dat werd getoond toen je de webhook toevoegde. Controleren is niet verplicht, maar zo weet je dat een verzoek echt van jouw Mitra komt:

1. Neem de headers `webhook-id` en `webhook-timestamp` en de onbewerkte body, en voeg ze samen met punten: `id.timestamp.body`.
2. Bereken daarvan een HMAC-SHA256, met de bytes van het geheim als sleutel: de base64 na `whsec_`.
3. Vergelijk de base64 daarvan met de header `webhook-signature`, die `v1,` en de handtekening bevat.

De Standard Webhooks-bibliotheken voor de meeste talen doen deze stappen voor je. Een nieuwe poging houdt zijn `webhook-id`, dus een verzoek dat je al hebt verwerkt, kun je overslaan.

## Als een verzoek niet aankomt

Antwoordt een webhook niet, of met een serverfout, dan probeert Mitra het opnieuw na 5 seconden, 30 seconden en 2 minuten: bij een herinnering nooit later dan vijf minuten na het begin van het item, bij een wijziging nooit later dan vijf minuten erna. Antwoorden als `401` of `404` worden niet opnieuw geprobeerd, omdat ze zichzelf niet oplossen; de lijst toont ze tot je het adres verbetert. Mitra volgt geen doorverwijzingen, dus geef het adres op waarop je webhook antwoordt.

## Op de server

Links hebben het openbare adres van Mitra nodig, [`MITRA_URL`](configuration.md#set-the-public-url). Zonder dat gebruikt Mitra het adres waarop het het laatst bereikt werd, en zolang nog niemand het heeft geopend, stuurt het gebeurtenissen zonder links.

Een webhook kan in je eigen netwerk staan, zoals Home Assistant op `http://192.168.1.20:8123`. Op een server waarop mensen die je niet kent kunnen inloggen, houdt [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) webhooks bij openbare adressen op de standaardpoorten. De openbare demo heeft geen webhooks.
