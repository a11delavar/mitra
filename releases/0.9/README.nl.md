---
title: Live Markdown-editor, betere subtaken, TickTick, meldingsdiensten en webhooks
---
Mitra 0.9 wordt nog gepland. Het brengt grotere klussen samen en laat zien wat er nu kan, laat de zijbalk je eigen manier van denken volgen en schrijft datums zoals jij ze leest.

## Live Markdown-editor
De beschrijving van een item is nu één editor: koppen, lijsten, links, kaders en tabellen zien er opgemaakt uit terwijl je schrijft, en alleen de regel waarop je staat toont zijn Markdown. Vink een punt van een checklist af waar het staat, en maak tekst vet of cursief met Ctrl+B en Ctrl+I (⌘B en ⌘I op een Mac).

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="De beschrijving van een taak met een kop, een checklist, een kader en een tabel, één regel toont zijn Markdown">
</picture>

## Betere subtaken
De subtaken van een item delen in de maand- en jaarweergave één rij, zodat een project als één lijn te lezen is, met de korte subtaken erin opgenomen. De tabel toont subtaken onder hun bovenliggende taak, en de jaarweergave kan ze verbergen. De voortgang van een taak houdt rekening met hoe groot elke subtaak is, zodat een lange klus zwaarder weegt dan een snelle, en een afspraak toont de voortgang van de taken eronder. Een subtaak zonder eigen vervaldatum neemt die van de bovenliggende taak over.

## Eigen agendagroepen
Groepeer de agenda's in de zijbalk op je eigen manier, naast groeperen per integratie, en verberg of toon een hele groep in één keer. Sleep agenda's uit elke integratie in een groep; ze houden hun volgorde, hoe je ook groepeert.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="De zijbalk met Personal en Hobbies bovenaan, dan een groep Career en een groep Family die Partner en School uit een gedeeld account samenbrengt met Upkeep, en Nieuwe groep en de groeperingsknop aan het eind van de lijst, met zijn menu open op Aangepast">
</picture>

## Uitgebreide landinstellingen
Mitra schrijft datums zoals je taal en regio dat doen, en nu kun je elk onderdeel apart aanpassen. Open **Geavanceerd** onder de taal en kies de regio, de kalender, een 12- of 24-uursklok, de dag waarop je week begint en de cijfers. Elke optie toont een voorbeeld, zodat je ziet wat je krijgt voordat je kiest.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="De instellingen geopend op Algemeen: de geavanceerde weergave van de taal met een rij voor regio, kalender, klok, eerste dag van de week en cijfers, en daaronder de datum, het weekend, de getallen en de tijdzonenamen die daaruit volgen">
</picture>

## Taken die nu kunnen
Planning zet de open taken die door geen andere open taak geblokkeerd worden in een eigen sectie, zodat duidelijk is waar je nu aan kunt werken.

## Waarschuwing bij geblokkeerde taken
Vink je een taak af die nog op een andere wacht, dan vraagt Mitra het eerst. Is de andere ook klaar en vergat je alleen hem af te vinken? **Alles markeren als klaar** rondt ze samen af. Werk je bewust in een andere volgorde? **Alleen deze** rondt alleen deze taak af. Mitra houdt je nooit tegen, het zorgt er alleen voor dat het geen vergissing was.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="De vraag Nog geblokkeerd boven een taak die op een andere wacht, met Alles markeren als klaar en Alleen deze">
</picture>

## TickTick
Verbind je TickTick-account, en je Inbox en lijsten staan op dezelfde tijdlijn als je afspraken, in beide richtingen gesynchroniseerd.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="Het venster Integratie toevoegen, met de aanwijzer op TickTick tussen de andere aanbieders">
</picture>

Documentatie: [TickTick](../../docs/integrations/ticktick.md)

## Meldingsdiensten en webhooks
Herinneringen bereiken je telefoon via ntfy, of via Telegram, Gotify, e-mail en de vele andere diensten waarmee Apprise praat, zonder dat Mitra daar geïnstalleerd is. Een webhook laat je eigen automatiseringen, zoals Home Assistant, weten wanneer een herinnering afgaat en wanneer je een item maakt, wijzigt of verwijdert of een taak afrondt. Elk verzoek is ondertekend, zodat te zien is dat het van jouw Mitra komt.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="Instellingen open op Meldingen: de standaardherinneringen, dan een ntfy-onderwerp en een familiechat via Apprise onder Apparaten en diensten, dan twee webhooks, een voor Home Assistant en een die alleen afgeronde taken doorkrijgt">
</picture>

Documentatie: [Meldingsdiensten](../../docs/notifications.md)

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
