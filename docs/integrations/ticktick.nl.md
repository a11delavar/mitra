---
title: TickTick
description: Haal je TickTick-lijsten naar Mitra, als agenda's met taken die in beide richtingen synchroniseren.
---

Mitra maakt verbinding met TickTick voor taken. Je Inbox en elk van je TickTick-lijsten worden in Mitra een agenda met de taken van die lijst. De titel, beschrijving, datum, herinneringen en status van een taak synchroniseren in beide richtingen.

Je verbindt TickTick vanuit de app met een API-token. Op de server hoef je niets in te stellen.

## Een account verbinden

1. Klik in de webapp van TickTick op je avatar, open **Instellingen** → **Account** → **API-token**, maak daarna een token aan en kopieer het.
2. Kies in Mitra onder in de zijbalk **Integratie toevoegen** en daarna **TickTick**, en plak het token in **TickTick-API-token**.
3. Klik op **Verbinden**. Mitra toont eerst je Inbox en daarna je lijsten, elk in zijn kleur uit TickTick. Een lijst in een map krijgt de naam van allebei, zoals ‘Werk · Lancering’.
4. Kies de lijsten die je wilt en klik op **Opslaan**.

Je kunt meer dan één TickTick-account verbinden. Notitielijsten en gearchiveerde lijsten staan niet in de lijst, en een lijst die met je is gedeeld om te lezen of op te reageren, is alleen-lezen.

## Wat er synchroniseert

De titel, de beschrijving, de datum, herinneringen en de status synchroniseren in beide richtingen:

| In TickTick | In Mitra |
| --- | --- |
| Datum | Het tijdvak van de taak: een dag of een tijd |
| Checklistitems | Selectievakjes in de beschrijving |
| Subtaak | Een [subtaak](../subtasks.md) |
| Niet doen | **Geannuleerd** |

Een taak zonder datum wacht in de lijst **Niet ingepland** op het [tabblad Planning](../planning.md#the-planning-tab). Taken die je de afgelopen twaalf weken hebt afgerond, komen mee als je verbinding maakt, en daarna elke taak die je afrondt.

Een TickTick-taak heeft één datum, dus in Mitra is het een moment, of één dag: hij heeft geen einde, [geschatte duur](../planning.md#set-an-estimate) of [vervaldatum](../planning.md#set-a-due-date). Een tijd blijft [overal dezelfde tijd](../time-zones.md#same-time-everywhere) als hij in TickTick zwevend is, of houdt zijn tijdzone.

TickTick Premium kan een taak een duur geven, van een begin tot een einde. Mitra toont zo'n taak op zijn begin. Verplaats je hem in Mitra, dan verschuift de hele duur en blijft de lengte gelijk, en verander je iets anders, dan blijft de duur zoals hij is. Wil je de lengte zelf wijzigen, bewerk de taak dan in TickTick.

De items van een checklisttaak staan als selectievakjes onder de beschrijving, dus vink je er een aan in Mitra, dan wordt hij ook in TickTick aangevinkt. In elke andere taak blijven selectievakjes deel van de tekst.

Een herinnering op de dag zelf, zoals 9:00 op de dag van een taak, blijft in TickTick en wordt in Mitra niet getoond.

Mitra toont de prioriteit, tags, opmerkingen en bijlagen van een taak niet, en laat ze in TickTick zoals ze zijn. Verplaats je een taak naar een andere TickTick-agenda, dan verhuist hij in TickTick naar die lijst, en dat blijft allemaal behouden.

Wil je een taak in TickTick openen, kies dan **Openen in TickTick** in het **⋯**-menu van de editor. Verwijder je een taak in Mitra, dan gaat hij in TickTick naar de prullenbak.

TickTick vertelt apps niet wat er is veranderd, daarom leest Mitra elke lijst ongeveer één keer per minuut opnieuw (zie [hoe synchroniseren werkt](README.md#how-syncing-works)).

## Terugkerende taken

Een taak die in TickTick terugkeert, staat op zijn volgende datum, zoals TickTick hem bewaart, zonder zijn regel. Rond je hem af in Mitra, dan wordt hij ook in TickTick afgerond, en TickTick schuift hem door naar zijn volgende datum en houdt bij dat je hem hebt afgerond. Verplaats je hem naar een andere dag, dan verandert alleen zijn volgende datum en blijft de regel zoals hij is. Wil je de regel zelf wijzigen, bewerk de taak dan in TickTick.

## Wat in Mitra blijft

TickTick kent geen afhankelijkheden, dus de [afhankelijkheden](../dependencies.md) tussen TickTick-taken worden alleen in Mitra bewaard. Ze gaan verloren als je de verbinding met het account verbreekt. De bovenliggende taak van een subtaak wordt op beide plekken bewaard, zolang die een taak van hetzelfde TickTick-account is.

## Wat TickTick niet kan bevatten

- Alleen taken, dus geen afspraken en geen [beschikbaarheid](../availability.md).
- Een taak is open, afgerond of niet doen, dus er is geen status **Bezig**.
- Je kunt een taak vanuit Mitra niet laten terugkeren.
- Een taak heeft in Mitra geen einde, geschatte duur, vervaldatum, locatie, deelnemers, bijlagen, voortgang, keuze tussen bezet en vrij of zichtbaarheid.

Mitra verbergt deze velden bij TickTick-taken, zodat niets wat je daar invult bij de volgende synchronisatie verdwijnt. Wil je items die deze velden gebruiken naar TickTick verplaatsen, lees dan [Alle items naar een andere agenda verplaatsen of kopiëren](../calendars.md#move-or-copy-every-entry-to-another-calendar). Daar zie je eerst wat niet mee zou komen.

## Probleemoplossing

- Meldt Mitra dat TickTick het API-token heeft geweigerd, maak dan een nieuw token aan via **Instellingen** → **Account** → **API-token**, open daarna in Mitra **⋯ → Bewerken** bij het account en plak het.
- Ontbreekt een lijst, dan is hij misschien gearchiveerd of een notitielijst. Haal hem in TickTick uit het archief, open daarna in Mitra **⋯ → Bewerken** bij het account en klik op **Vernieuwen**.
