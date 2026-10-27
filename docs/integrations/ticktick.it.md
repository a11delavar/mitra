---
title: TickTick
description: Porta le tue liste TickTick in Mitra come calendari di attività che si sincronizzano in entrambe le direzioni.
---

Mitra si collega a TickTick per le attività. La tua posta in arrivo e ognuna delle tue liste TickTick diventano in Mitra un calendario che contiene le sue attività. Titolo, descrizione, data, promemoria e stato di un'attività si sincronizzano in entrambe le direzioni.

Ti colleghi dall'app con un token API. Non c'è niente da configurare sul server.

## Collegare un account

1. Nell'app web di TickTick, apri **Impostazioni** → **Account** → **Chiavi API**, crea una chiave e copiala.
2. In Mitra, scegli **Aggiungi integrazione** in fondo alla barra laterale, poi **TickTick**, e incolla la chiave in **Token API TickTick**.
3. Premi **Connetti**. Mitra elenca prima la tua posta in arrivo, poi le tue liste, ciascuna con il suo colore di TickTick. Una lista in una cartella prende il nome di entrambe, come "Lavoro · Lancio".
4. Scegli le liste che vuoi, poi premi **Salva**.

Puoi collegare più di un account TickTick. Le liste di note e le liste chiuse non vengono elencate, e una lista condivisa con te in sola lettura o per commentare è di sola lettura.

## Cosa si sincronizza

Titolo, descrizione, data, promemoria e stato si sincronizzano in entrambe le direzioni:

| In TickTick | In Mitra |
| --- | --- |
| Data | La pianificazione dell'attività: un giorno o un orario |
| Elementi della checklist | Caselle di controllo nella descrizione |
| Sottoattività | Un'[attività secondaria](../subtasks.md) |
| Non farò | **Annullato** |

Un'attività senza data aspetta nell'elenco **Non pianificate** della [scheda Pianificazione](../planning.md#the-planning-tab). Le attività che hai completato nelle ultime dodici settimane arrivano quando ti colleghi, e dopo ogni completamento.

Un'attività TickTick ha una sola data, quindi in Mitra è un momento, o un singolo giorno: non ha fine, [stima](../planning.md#set-an-estimate) né [data di scadenza](../planning.md#set-a-due-date). Un orario resta [lo stesso ovunque](../time-zones.md#same-time-everywhere), se in TickTick è fluttuante, oppure mantiene il suo fuso orario.

TickTick Premium può dare a un'attività una durata, da un inizio a una fine. Mitra mostra un'attività così al suo inizio. Spostarla in Mitra sposta l'intera durata e ne mantiene la lunghezza, e cambiare qualsiasi altra cosa lascia la durata com'è. Per cambiare la lunghezza, modifica l'attività in TickTick.

Gli elementi di un'attività con checklist appaiono come caselle di controllo sotto la sua descrizione, così spuntarne uno in Mitra lo spunta in TickTick. In qualsiasi altra attività, le caselle di controllo restano parte del testo.

Mitra non mostra la priorità, i tag, i commenti né gli allegati di un'attività, e li lascia come sono in TickTick. Spostare un'attività in un altro calendario TickTick la sposta in quella lista, e li mantiene tutti.

Per aprire un'attività in TickTick, scegli **Apri in TickTick** nel menu **⋯** dell'editor. Eliminare un'attività in Mitra la sposta nel cestino di TickTick.

TickTick non dice alle app cosa è cambiato, quindi Mitra rilegge ogni lista circa una volta al minuto (vedi [come funziona la sincronizzazione](README.md#how-syncing-works)).

## Attività ricorrenti

Un'attività che si ripete in TickTick appare alla sua prossima data, come la tiene TickTick, senza la sua regola. Completarla in Mitra la completa in TickTick, che la porta alla data successiva e tiene da parte quella completata, come fa sempre. Spostarla in un altro giorno cambia solo la sua prossima data, e la sua regola resta com'è. Per cambiare la regola, modifica l'attività in TickTick.

## Cosa resta in Mitra

TickTick non ha dipendenze, quindi le [dipendenze](../dependencies.md) tra attività TickTick restano solo in Mitra. Si perdono se scolleghi l'account. L'attività principale di un'attività secondaria resta in entrambi, purché sia un'attività dello stesso account TickTick.

## Cosa TickTick non può contenere

- Contiene solo attività, quindi niente eventi e niente [disponibilità](../availability.md).
- Un'attività è aperta, fatta o non farò, quindi non esiste lo stato **In corso**.
- Non puoi far ripetere un'attività da Mitra.
- In Mitra un'attività non ha fine, stima, data di scadenza, luogo, partecipanti, allegati, avanzamento, occupato o libero, né visibilità.

Mitra nasconde questi campi nelle attività TickTick, così niente di ciò che scrivi lì sparisce alla sincronizzazione successiva. Per spostare in TickTick voci che li usano, vedi [Spostare o copiare tutte le voci in un altro calendario](../calendars.md#move-or-copy-every-entry-to-another-calendar), che mostra prima cosa non arriverebbe.

## Risoluzione dei problemi

- Se Mitra dice che TickTick ha rifiutato il token API, crea una nuova chiave in **Impostazioni** → **Account** → **Chiavi API**, poi apri **⋯ → Modifica** dell'account in Mitra e incollala.
- Se manca una lista, forse è chiusa o è una lista di note. Dopo averla riaperta in TickTick, apri **⋯ → Modifica** dell'account in Mitra e premi **Aggiorna**.
- Un account TickTick gratuito contiene nove liste. TickTick rifiuta la decima senza dire perché, quindi elimina o chiudi una lista in TickTick prima di crearne una nuova.
