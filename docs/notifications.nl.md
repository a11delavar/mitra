---
title: Meldingsdiensten
description: Stuur je herinneringen naar ntfy of Apprise.
---

Naast de browsers die je [herinneringen](reminders.md) tonen, kan Mitra ze naar een dienst sturen die je zelf draait of al gebruikt: een [ntfy](https://ntfy.sh)-onderwerp of een [Apprise](https://github.com/caronc/apprise-api)-API. Zo bereiken herinneringen je eigen meldingsketen, of een telefoon waarop Mitra niet is geïnstalleerd.

Wil je je automatiseringen laten weten wanneer herinneringen afgaan en items veranderen, voeg dan een [webhook](webhooks.md) toe.

## Een dienst toevoegen

Open **Instellingen → Meldingen**, kies **Toevoegen** onder **Apparaten en diensten** en daarna de dienst. Vul het adres in en kies **Toevoegen**. Mitra stuurt meteen een testherinnering, zodat de lijst direct laat zien of die is aangekomen.

Een dienst krijgt elke herinnering, net als elk apparaat, in de taal en tijdzone van de browser waarin je hem hebt toegevoegd. Hij staat in dezelfde lijst als je apparaten, waar je hem via zijn **⋯**-menu een andere naam geeft, nog een test stuurt of verwijdert. Onder zijn naam laat de lijst zien wanneer er voor het laatst een herinnering aankwam, of waarom de laatste niet aankwam, zoals `HTTP 401`.

> [!CAUTION]
> Een dienst krijgt de titels, tijden en plaatsen van je items. Op de openbare ntfy.sh heeft een onderwerp geen wachtwoord: wie de naam kent of raadt, kan elke herinnering lezen die erheen gaat. Kies een lange, willekeurige naam, of gebruik een eigen server die om een toegangstoken vraagt.

## ntfy

Vul het adres van het onderwerp in, zoals `https://ntfy.sh/mijn-herinneringen`, of hetzelfde op je eigen server. Is het onderwerp beveiligd, geef dan een toegangstoken (`tk_…`) of `gebruiker:wachtwoord` op.

Tikken op de melding opent het item.

Op iOS bezorgt ntfy alleen via ntfy.sh direct. Draai je een eigen ntfy-server, zet dan `upstream-base-url: "https://ntfy.sh"` in zijn `server.yml`, anders kunnen herinneringen uren te laat aankomen.

## Apprise

Vul het adres van je Apprise-API in, zoals `http://apprise:8000`. Daarna een van twee:

- geef de **Configuratiesleutel** van een daar opgeslagen configuratie op, en eventueel een **Tag** om maar een deel van de diensten te bereiken, of
- laat de sleutel leeg en geef de **Apprise-URL's** op van de diensten die je wilt bereiken, gescheiden door spaties.

Vraagt je Apprise-API om een wachtwoord, geef het dan op als `gebruiker:wachtwoord` onder **Inloggegevens**. Apprise heeft geen knoppen, dus de link naar het item staat op de laatste regel van het bericht.

## Automatiseringen en de API

Waar mensen [inloggen](sso.md), werkt een toegangstoken uit **Instellingen → AI** voor de hele API, niet alleen voor [AI-tools](ai-connectors.md). Stuur het mee als `Authorization: Bearer mitra_…`; een token dat alleen mag lezen, kan alleen lezen. Zonder inloggen heeft de API geen token nodig.

## Als een herinnering niet aankomt

Antwoordt een dienst niet, of met een serverfout, dan probeert Mitra het opnieuw na 5 seconden, 30 seconden en 2 minuten, maar nooit later dan vijf minuten na het begin van het item: een herinnering die na de afspraak aankomt, is erger dan geen. Antwoorden als `401` of `404` worden niet opnieuw geprobeerd, omdat ze zichzelf niet oplossen; de lijst toont ze tot je de dienst of het adres verbetert. Mitra verwijdert een dienst nooit uit zichzelf.

Mitra volgt geen doorverwijzingen, dus geef het adres op waarop de dienst antwoordt.

## Op de server

Links hebben het openbare adres van Mitra nodig, [`MITRA_URL`](configuration.md#set-the-public-url). Zonder dat gebruikt Mitra het adres waarop het het laatst bereikt werd, en zolang nog niemand het heeft geopend, stuurt het herinneringen zonder links.

Een dienst kan in je eigen netwerk staan, zoals ntfy op `http://192.168.1.20`. Op een server waarop mensen die je niet kent kunnen inloggen, houdt [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) diensten bij openbare adressen op de standaardpoorten. De openbare demo stuurt helemaal niets naar diensten.
