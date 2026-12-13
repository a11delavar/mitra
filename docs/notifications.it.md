---
title: Servizi di notifica
description: Invia i tuoi promemoria a ntfy o Apprise.
---

Oltre ai browser che mostrano i tuoi [promemoria](reminders.md), Mitra può inviarli a un servizio che gestisci o che usi già: un argomento [ntfy](https://ntfy.sh) o un'API [Apprise](https://github.com/caronc/apprise-api). Così i promemoria raggiungono una tua catena di notifiche, o un telefono su cui Mitra non è installato.

Per avvisare le tue automazioni quando scadono promemoria e cambiano voci, aggiungi invece un [webhook](webhooks.md).

## Aggiungere un servizio

Apri **Impostazioni → Notifiche**, scegli **Aggiungi** in **Dispositivi e servizi** e poi il servizio. Inserisci il suo indirizzo e scegli **Aggiungi**. Mitra invia subito un promemoria di prova, così l'elenco mostra all'istante se è arrivato.

Un servizio riceve ogni promemoria, proprio come ogni dispositivo, scritto nella lingua e nel fuso orario del browser da cui l'hai aggiunto. Compare nella stessa lista dei tuoi dispositivi, dove il suo menu **⋯** lo rinomina, gli invia un'altra prova o lo rimuove. Sotto il nome, la lista mostra quando è arrivato l'ultimo promemoria, o perché l'ultimo non è arrivato, per esempio `HTTP 401`.

> [!CAUTION]
> Un servizio riceve i titoli, gli orari e i luoghi delle tue voci. Sul ntfy.sh pubblico un argomento non ha password: chiunque ne conosca o ne indovini il nome può leggere ogni promemoria inviato lì. Scegli un nome lungo e casuale, oppure usa un tuo server che chieda un token di accesso.

## ntfy

Inserisci l'indirizzo dell'argomento, per esempio `https://ntfy.sh/miei-promemoria`, o lo stesso sul tuo server. Se l'argomento è protetto, indica un token di accesso (`tk_…`) o `utente:password`.

Toccando la notifica si apre la voce.

Su iOS, ntfy consegna all'istante solo tramite ntfy.sh. Se gestisci un tuo server ntfy, imposta `upstream-base-url: "https://ntfy.sh"` nel suo `server.yml`, altrimenti i promemoria possono arrivare con ore di ritardo.

## Apprise

Inserisci l'indirizzo della tua API Apprise, per esempio `http://apprise:8000`. Poi, in alternativa:

- indica la **Chiave di configurazione** di una configurazione salvata lì e, se vuoi, un **Tag** per raggiungere solo alcuni dei suoi servizi, oppure
- lascia vuota la chiave e indica gli **URL di Apprise** dei servizi da avvisare, separati da spazi.

Se la tua API Apprise chiede una password, indicala come `utente:password` in **Credenziali**. Apprise non ha pulsanti, quindi il link alla voce è l'ultima riga del messaggio.

## Automazioni e API

Dove si [accede](sso.md), un token di accesso creato in **Impostazioni → IA** vale per tutta l'API, non solo per gli [strumenti di IA](ai-connectors.md). Invialo come `Authorization: Bearer mitra_…`; un token di sola lettura può solo leggere. Senza accesso, l'API non richiede alcun token.

## Quando un promemoria non arriva

Se un servizio non risponde, o risponde con un errore del server, Mitra riprova dopo 5 secondi, 30 secondi e 2 minuti, ma mai oltre cinque minuti dopo l'inizio della voce: un promemoria che arriva dopo l'evento è peggio di nessuno. Risposte come `401` o `404` non vengono ritentate, perché non si risolvono da sole; la lista le mostra finché non correggi il servizio o il suo indirizzo. Mitra non rimuove mai un servizio di sua iniziativa.

Mitra non segue i reindirizzamenti, quindi indica l'indirizzo a cui il servizio risponde.

## Sul server

I link hanno bisogno dell'indirizzo pubblico di Mitra, [`MITRA_URL`](configuration.md#set-the-public-url). Senza, Mitra usa l'indirizzo da cui è stato raggiunto l'ultima volta e, finché nessuno l'ha aperto, invia i promemoria senza link.

Un servizio può trovarsi nella tua rete, come ntfy su `http://192.168.1.20`. Su un server a cui possono accedere persone che non conosci, [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) limita i servizi agli indirizzi pubblici sulle porte standard. La demo pubblica non invia nulla ai servizi.
