---
title: Editor Markdown in tempo reale, attività secondarie migliori, TickTick, servizi di notifica e webhook
---
Mitra 0.9 è ancora in fase di pianificazione. Riunisce i lavori più grandi e mostra cosa si può fare dopo, lascia che la barra laterale segua il tuo modo di pensare e scrive le date come le leggi tu.

## Editor Markdown in tempo reale
La descrizione di una voce ora è un unico editor: titoli, elenchi, link, riquadri e tabelle appaiono formattati mentre scrivi, e solo la riga in cui ti trovi mostra il suo Markdown. Spunta una voce della checklist proprio dove si trova, e rendi il testo grassetto o corsivo con Ctrl+B e Ctrl+I (⌘B e ⌘I su Mac).

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="La descrizione di un'attività con un titolo, una checklist, un riquadro e una tabella, una riga che mostra il suo Markdown">
</picture>

## Attività secondarie migliori
Le attività secondarie di una voce condividono una corsia nelle viste mese e anno, così un progetto si legge come una sola linea, con le sue attività secondarie brevi raccolte al suo interno. La tabella annida le attività secondarie sotto la loro voce principale, e la vista anno può nasconderle. L'avanzamento di un'attività pesa ogni attività secondaria in base alla sua dimensione, così un lavoro lungo conta più di uno rapido, e un evento mostra l'avanzamento delle attività che contiene. Un'attività secondaria senza una data di scadenza propria prende quella della sua voce principale.

## Raggruppamento personalizzato dei calendari
Raggruppa i calendari nella barra laterale a modo tuo, accanto al raggruppamento per integrazione, e nascondi o mostra un intero gruppo in una volta. Trascina in un gruppo calendari di qualsiasi integrazione: mantengono il loro ordine comunque li raggruppi.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="La barra laterale con Personal e Hobbies in cima, poi un gruppo Career e un gruppo Family che riunisce Partner e School, da un account condiviso, con Upkeep, e Nuovo gruppo e il pulsante di raggruppamento in fondo all'elenco, con il suo menu aperto su Personalizzato">
</picture>

## Impostazioni locali avanzate
Mitra scrive le date come fanno la tua lingua e la tua regione, e ora puoi cambiare ogni parte da sola. Apri **Avanzate** sotto la lingua per scegliere la regione, il calendario, un orologio a 12 o 24 ore, il giorno in cui inizia la tua settimana e le cifre. Ogni opzione mostra un esempio, così vedi cosa ottieni prima di sceglierla.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="Le impostazioni aperte su Generali: la vista avanzata della lingua, una riga per regione, calendario, orologio, primo giorno della settimana e cifre, e sotto la data, il fine settimana, i numeri e i nomi dei fusi orari che ne risultano">
</picture>

## Attività che si possono fare ora
Pianificazione elenca in una sezione a parte le attività aperte che nessun'altra attività aperta blocca, così è chiaro su cosa puoi lavorare subito.

## Avviso sulle attività bloccate
Spunta un'attività che aspetta ancora un'altra e Mitra prima te lo chiede. Hai finito anche l'altra e ti sei solo dimenticato di spuntarla? **Segna tutte come completate** le chiude insieme. Stai andando fuori ordine apposta? **Solo questa** completa soltanto questa attività. Mitra non ti blocca mai, si assicura solo che non sia stata una svista.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="La domanda Ancora bloccata sopra un'attività che ne aspetta un'altra, con Segna tutte come completate e Solo questa">
</picture>

## TickTick
Collega il tuo account TickTick, e la tua Posta in arrivo e le tue liste stanno sulla stessa linea temporale dei tuoi eventi, sincronizzate in entrambe le direzioni.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="La finestra Aggiungi integrazione, con il puntatore su TickTick tra gli altri servizi">
</picture>

Documentazione: [TickTick](../../docs/integrations/ticktick.md)

## Servizi di notifica e webhook
I promemoria arrivano sul tuo telefono tramite ntfy, oppure tramite Telegram, Gotify, l'email e i tanti altri servizi con cui parla Apprise, senza che lì sia installato Mitra. Un webhook avvisa le tue automazioni, come Home Assistant, quando scade un promemoria e quando crei, modifichi o elimini una voce o completi un'attività, e ogni richiesta è firmata perché si possa verificare che viene dal tuo Mitra.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="Le impostazioni aperte su Notifiche: i promemoria predefiniti, poi un argomento ntfy e una chat di famiglia tramite Apprise in Dispositivi e servizi, poi due webhook, uno per Home Assistant e uno che viene a sapere solo delle attività completate">
</picture>

Documentazione: [Servizi di notifica](../../docs/notifications.md)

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
