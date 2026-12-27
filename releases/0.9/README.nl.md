---
title: Live Markdown-editor, meldingsdiensten en webhooks, agendagroepen en TickTick
---
Met Mitra 0.9 schrijf je beschrijvingen makkelijker en ontvang je herinneringen eenvoudiger. De zijbalk groepeert agenda's nu zoals jij erover denkt, Mitra vraagt het eerst als je een taak afvinkt die nog geblokkeerd is, en datums volgen je landinstellingen tot in de cijfers. Ook spreekt Mitra nu Japans, Koreaans en Vietnamees.

## Waarom Mitra
Laatste release van het (gregoriaanse) jaar!

Mitra begon eerder dit jaar vanuit het verlangen naar een agenda die je niet laat kiezen tussen veel kunnen en van jou blijven. In de maanden sindsdien is het de agenda geworden die ik altijd al had willen hebben. Hij is rustig om elke ochtend te openen, betrouwbaar genoeg om er niet meer over na te denken, en inmiddels ook de plek waar de eigen releases van Mitra worden gepland.

Als ik terugkijk naar waar het een paar maanden geleden begon en waar het nu staat, ben ik trots op hoe ver het is gekomen. Dank aan iedereen die het heeft gebruikt, bugs heeft gemeld, mee heeft gediscussieerd en pull requests heeft gestuurd. Er staat nog genoeg op de planning voor het komende jaar, dus laten we er een goed jaar van maken.

[@a11delavar](https://github.com/a11delavar)

## Live Markdown-editor
De beschrijving van een item is nu één editor: koppen, lijsten, links, kaders en tabellen zien er opgemaakt uit terwijl je schrijft, en alleen de regel waarop je staat toont zijn Markdown. Vink een punt van een checklist af waar het staat, en maak tekst vet of cursief met Ctrl+B en Ctrl+I (⌘B en ⌘I op een Mac).

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="De beschrijving van een taak met een kop, een checklist, een kader en een tabel, één regel toont zijn Markdown">
</picture>

## Meldingsdiensten en webhooks
Herinneringen bereiken je telefoon via ntfy, of via Telegram, Gotify, e-mail en de vele andere diensten waarmee Apprise praat, zonder dat Mitra daar geïnstalleerd is. Een webhook laat je eigen automatiseringen, zoals Home Assistant, weten wanneer een herinnering afgaat en wanneer je een item maakt, wijzigt of verwijdert of een taak afrondt. Elk verzoek is ondertekend, zodat te zien is dat het van jouw Mitra komt.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="Instellingen open op Meldingen: de standaardherinneringen, dan een ntfy-onderwerp en een familiechat via Apprise onder Apparaten en diensten, dan twee webhooks, een voor Home Assistant en een die alleen afgeronde taken doorkrijgt">
</picture>

Documentatie: [Meldingsdiensten](../../docs/notifications.md)

## Eigen agendagroepen
Groepeer de agenda's in de zijbalk op je eigen manier, naast groeperen per integratie, en verberg of toon een hele groep in één keer. Sleep agenda's uit elke integratie in een groep; ze houden hun volgorde, hoe je ook groepeert.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="De zijbalk met Personal en Hobbies bovenaan, dan een groep Career en een groep Family die Partner en School uit een gedeeld account samenbrengt met Upkeep, en Nieuwe groep en de groeperingsknop aan het eind van de lijst, met zijn menu open op Aangepast">
</picture>

## Waarschuwing bij geblokkeerde taken
Vink je een taak af die nog op een andere wacht, dan vraagt Mitra het eerst. Is de andere ook klaar en vergat je alleen hem af te vinken? **Alles markeren als klaar** rondt ze samen af. Werk je bewust in een andere volgorde? **Alleen deze** rondt alleen deze taak af. Mitra houdt je nooit tegen, het zorgt er alleen voor dat het geen vergissing was.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="De vraag Nog geblokkeerd boven een taak die op een andere wacht, met Alles markeren als klaar en Alleen deze">
</picture>

## Uitgebreide landinstellingen
Mitra schrijft datums zoals je taal en regio dat doen, en nu kun je elk onderdeel apart aanpassen. Open **Geavanceerd** onder de taal en kies de regio, de kalender, een 12- of 24-uursklok, de dag waarop je week begint en de cijfers. Elke optie toont een voorbeeld, zodat je ziet wat je krijgt voordat je kiest.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="De instellingen geopend op Algemeen: de geavanceerde weergave van de taal met een rij voor regio, kalender, klok, eerste dag van de week en cijfers, en daaronder de datum, het weekend, de getallen en de tijdzonenamen die daaruit volgen">
</picture>

## TickTick
Verbind je TickTick-account, en je Inbox en lijsten staan op dezelfde tijdlijn als je afspraken, in beide richtingen gesynchroniseerd.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="Het venster Integratie toevoegen, met de aanwijzer op TickTick tussen de andere aanbieders">
</picture>

Documentatie: [TickTick](../../docs/integrations/ticktick.md)

## Meer talen
Mitra spreekt nu Japans, Koreaans en Vietnamees, elk volledig vertaald, de documentatie en de website inbegrepen. Japans en Koreaans staan in lettertypen die voor hen gemaakt zijn.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="japanese-week-dark.webp">
	<img src="japanese-week-light.webp" alt="De week in het Japans, met een terugkerende afspraak open in de editor">
</picture>

## Bijdragers
- [@a11delavar](https://github.com/a11delavar)
- [@Mugwort150](https://github.com/Mugwort150)
- [@d8monx](https://github.com/d8monx)
- [@jkngale](https://github.com/jkngale)
