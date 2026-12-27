---
title: Editor Markdown in tempo reale, servizi di notifica e webhook, raggruppamento dei calendari e TickTick
---
Mitra 0.9 rende le descrizioni più facili da scrivere e i promemoria più facili da ricevere. La barra laterale ora raggruppa i calendari come li pensi tu, Mitra ti chiede conferma prima che tu spunti un'attività ancora bloccata, e le date seguono le tue impostazioni locali fin nelle cifre. Inoltre Mitra ora parla giapponese, coreano e vietnamita.

## Perché Mitra
Ultima release dell'anno (gregoriano)!

Mitra è nato all'inizio di quest'anno dal desiderio di un calendario che non ti chiedesse di scegliere tra essere capace e appartenerti. Nel corso dei mesi, è diventato il calendario che avevo sempre desiderato avere. È calmo da aprire ogni mattina, abbastanza affidabile da non doverci più pensare, e ormai anche il posto in cui vengono pianificate le stesse release di Mitra.

Guardando a dove era partito pochi mesi fa e a dove si trova ora, sono orgoglioso di quanta strada abbia fatto. Grazie a chiunque lo abbia usato, abbia segnalato bug, partecipato alle discussioni e inviato pull request. C'è ancora molto in programma per l'anno che viene, quindi rendiamolo un buon anno.

[@a11delavar](https://github.com/a11delavar)

## Editor Markdown in tempo reale
La descrizione di una voce ora è un unico editor: titoli, elenchi, link, riquadri e tabelle appaiono formattati mentre scrivi, e solo la riga in cui ti trovi mostra il suo Markdown. Spunta una voce della checklist proprio dove si trova, e rendi il testo grassetto o corsivo con Ctrl+B e Ctrl+I (⌘B e ⌘I su Mac).

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="La descrizione di un'attività con un titolo, una checklist, un riquadro e una tabella, una riga che mostra il suo Markdown">
</picture>

## Servizi di notifica e webhook
I promemoria arrivano sul tuo telefono tramite ntfy, oppure tramite Telegram, Gotify, l'email e i tanti altri servizi con cui parla Apprise, senza che lì sia installato Mitra. Un webhook avvisa le tue automazioni, come Home Assistant, quando scade un promemoria e quando crei, modifichi o elimini una voce o completi un'attività, e ogni richiesta è firmata perché si possa verificare che viene dal tuo Mitra.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="Le impostazioni aperte su Notifiche: i promemoria predefiniti, poi un argomento ntfy e una chat di famiglia tramite Apprise in Dispositivi e servizi, poi due webhook, uno per Home Assistant e uno che viene a sapere solo delle attività completate">
</picture>

Documentazione: [Servizi di notifica](../../docs/notifications.md)

## Raggruppamento personalizzato dei calendari
Raggruppa i calendari nella barra laterale a modo tuo, accanto al raggruppamento per integrazione, e nascondi o mostra un intero gruppo in una volta. Trascina in un gruppo calendari di qualsiasi integrazione: mantengono il loro ordine comunque li raggruppi.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="La barra laterale con Personal e Hobbies in cima, poi un gruppo Career e un gruppo Family che riunisce Partner e School, da un account condiviso, con Upkeep, e Nuovo gruppo e il pulsante di raggruppamento in fondo all'elenco, con il suo menu aperto su Personalizzato">
</picture>

## Avviso sulle attività bloccate
Spunta un'attività che aspetta ancora un'altra e Mitra prima te lo chiede. Hai finito anche l'altra e ti sei solo dimenticato di spuntarla? **Segna tutte come completate** le chiude insieme. Stai andando fuori ordine apposta? **Solo questa** completa soltanto questa attività. Mitra non ti blocca mai, si assicura solo che non sia stata una svista.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="La domanda Ancora bloccata sopra un'attività che ne aspetta un'altra, con Segna tutte come completate e Solo questa">
</picture>

## Impostazioni locali avanzate
Mitra scrive le date come fanno la tua lingua e la tua regione, e ora puoi cambiare ogni parte da sola. Apri **Avanzate** sotto la lingua per scegliere la regione, il calendario, un orologio a 12 o 24 ore, il giorno in cui inizia la tua settimana e le cifre. Ogni opzione mostra un esempio, così vedi cosa ottieni prima di sceglierla.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="Le impostazioni aperte su Generali: la vista avanzata della lingua, una riga per regione, calendario, orologio, primo giorno della settimana e cifre, e sotto la data, il fine settimana, i numeri e i nomi dei fusi orari che ne risultano">
</picture>

## TickTick
Collega il tuo account TickTick, e la tua Posta in arrivo e le tue liste stanno sulla stessa linea temporale dei tuoi eventi, sincronizzate in entrambe le direzioni.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="La finestra Aggiungi integrazione, con il puntatore su TickTick tra gli altri servizi">
</picture>

Documentazione: [TickTick](../../docs/integrations/ticktick.md)

## Più lingue
Mitra ora parla giapponese, coreano e vietnamita, ciascuna lingua tradotta per intero, documentazione e sito web compresi. Giapponese e coreano usano caratteri pensati per loro.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="japanese-week-dark.webp">
	<img src="japanese-week-light.webp" alt="La settimana in giapponese, con un evento ricorrente aperto nel suo editor">
</picture>

## Collaboratori
- [@a11delavar](https://github.com/a11delavar)
- [@Mugwort150](https://github.com/Mugwort150)
- [@d8monx](https://github.com/d8monx)
- [@jkngale](https://github.com/jkngale)
