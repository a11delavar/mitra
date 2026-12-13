---
title: Webhook
description: Avvisa le tue automazioni quando scadono promemoria e cambiano voci.
---

Un webhook è un tuo indirizzo a cui Mitra comunica ciò che succede: uno strumento di automazione, Home Assistant o un tuo script. Ogni evento arriva come `POST` con JSON, firmato perché tu sappia che viene dal tuo Mitra. Per ricevere i promemoria su un telefono o in un'app di notifiche, usa invece i [servizi di notifica](notifications.md).

## Aggiungere un webhook

Apri **Impostazioni → Notifiche**, scegli **Aggiungi** in **Webhook**, inserisci l'indirizzo e scegli gli eventi di cui viene informato. All'inizio sono tutti attivi. Scegli **Aggiungi**, poi copia il segreto di firma: Mitra lo mostra solo questa volta.

Il menu **⋯** di ogni webhook lo rinomina, gli invia un promemoria di prova o lo rimuove. Sotto il nome, la lista mostra gli eventi di cui viene informato e quando è arrivata l'ultima richiesta, o perché l'ultima non è arrivata, per esempio `HTTP 401`.

> [!CAUTION]
> Un webhook riceve i titoli, gli orari e i luoghi delle tue voci, e anche le loro descrizioni.

## Eventi

| Evento | Quando |
| --- | --- |
| `reminder.due` | Scade un promemoria. |
| `entry.created` | Crei una voce in Mitra. |
| `entry.updated` | Modifichi una voce in Mitra. |
| `entry.deleted` | Elimini una voce in Mitra. |
| `task.completed` | Completi un'attività in Mitra. |

Le modifiche che una sincronizzazione porta da un'altra app di calendario non vengono inviate. Modificare una sola data di una voce ricorrente modifica la serie e fa di quella data una voce a sé, quindi invia `entry.updated` e `entry.created`.

### Promemoria

Ogni promemoria arriva così, scritto nella lingua e nel fuso orario del browser da cui hai aggiunto il webhook:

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

`entry` è la voce come la scrive l'API, descrizione compresa, con l'inizio e la fine della data a cui si riferisce questo promemoria. Una ricorrente porta anche `occurrence`, l'inizio originale che indica quella data. Un promemoria di prova non ne ha.

### Modifiche alle voci

Gli altri eventi portano il `title` della voce, il suo `kind` (`event` o `task`), un `url` che la apre in Mitra, a meno che non sia stata eliminata, e l'`entry` come la scrive l'API.

## Verificare la firma

Mitra firma ogni richiesta come descrive [Standard Webhooks](https://www.standardwebhooks.com), con il segreto mostrato quando hai aggiunto il webhook. Verificarla è facoltativo, ma ti conferma che una richiesta arriva davvero dal tuo Mitra:

1. Prendi le intestazioni `webhook-id` e `webhook-timestamp` e il corpo così com'è, e uniscili con dei punti: `id.timestamp.body`.
2. Calcolane un HMAC-SHA256, con i byte del segreto come chiave: il base64 dopo `whsec_`.
3. Confronta il suo base64 con l'intestazione `webhook-signature`, che contiene `v1,` e la firma.

Le librerie Standard Webhooks per la maggior parte dei linguaggi fanno questi passaggi al posto tuo. Un nuovo tentativo mantiene il suo `webhook-id`, quindi puoi scartare una richiesta che hai già gestito.

## Quando una richiesta non arriva

Se un webhook non risponde, o risponde con un errore del server, Mitra riprova dopo 5 secondi, 30 secondi e 2 minuti: per un promemoria mai oltre cinque minuti dopo l'inizio della voce, per una modifica mai oltre cinque minuti dopo di essa. Risposte come `401` o `404` non vengono ritentate, perché non si risolvono da sole; la lista le mostra finché non correggi l'indirizzo. Mitra non segue i reindirizzamenti, quindi indica l'indirizzo a cui risponde il tuo webhook.

## Sul server

I link hanno bisogno dell'indirizzo pubblico di Mitra, [`MITRA_URL`](configuration.md#set-the-public-url). Senza, Mitra usa l'indirizzo da cui è stato raggiunto l'ultima volta e, finché nessuno l'ha aperto, invia gli eventi senza link.

Un webhook può trovarsi nella tua rete, come Home Assistant su `http://192.168.1.20:8123`. Su un server a cui possono accedere persone che non conosci, [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) limita i webhook agli indirizzi pubblici sulle porte standard. La demo pubblica non ha webhook.
