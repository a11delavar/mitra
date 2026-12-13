---
title: Benachrichtigungsdienste
description: Sende deine Erinnerungen an ntfy oder Apprise.
---

Neben den Browsern, die deine [Erinnerungen](reminders.md) anzeigen, kann Mitra sie an einen Dienst senden, den du selbst betreibst oder schon nutzt: ein [ntfy](https://ntfy.sh)-Thema oder eine [Apprise](https://github.com/caronc/apprise-api)-API. So erreichen Erinnerungen eine eigene Benachrichtigungskette oder ein Telefon, auf dem Mitra nicht installiert ist.

Um deinen Automatisierungen zu sagen, wann Erinnerungen fällig werden und sich Einträge ändern, füge stattdessen einen [Webhook](webhooks.md) hinzu.

## Einen Dienst hinzufügen

Öffne **Einstellungen → Benachrichtigungen**, wähle unter **Geräte und Dienste** **Hinzufügen** und dann den Dienst. Gib seine Adresse ein und wähle **Hinzufügen**. Mitra schickt sofort eine Test-Erinnerung, sodass die Liste gleich zeigt, ob sie angekommen ist.

Ein Dienst bekommt jede Erinnerung, genau wie jedes Gerät, in der Sprache und Zeitzone des Browsers, in dem du ihn hinzugefügt hast. Er steht in derselben Liste wie deine Geräte, wo du ihn über sein **⋯**-Menü umbenennst, ihm einen weiteren Test sendest oder ihn entfernst. Unter seinem Namen zeigt die Liste, wann zuletzt eine Erinnerung angekommen ist oder warum die letzte nicht ankam, etwa `HTTP 401`.

> [!CAUTION]
> Ein Dienst bekommt die Titel, Zeiten und Orte deiner Einträge. Auf dem öffentlichen ntfy.sh hat ein Thema kein Passwort: Wer seinen Namen kennt oder errät, kann jede Erinnerung lesen, die dorthin geht. Wähle einen langen, zufälligen Namen oder nutze einen eigenen Server, der ein Zugriffstoken verlangt.

## ntfy

Gib die Adresse des Themas ein, etwa `https://ntfy.sh/meine-erinnerungen`, oder dieselbe auf deinem eigenen Server. Ist das Thema geschützt, gib ein Zugriffstoken (`tk_…`) oder `benutzer:passwort` an.

Ein Tippen auf die Benachrichtigung öffnet den Eintrag.

Unter iOS stellt ntfy nur über ntfy.sh sofort zu. Betreibst du einen eigenen ntfy-Server, setze in seiner `server.yml` `upstream-base-url: "https://ntfy.sh"`, sonst können Erinnerungen Stunden zu spät ankommen.

## Apprise

Gib die Adresse deiner Apprise-API ein, etwa `http://apprise:8000`. Dann entweder:

- gib den **Konfigurationsschlüssel** einer dort gespeicherten Konfiguration an, optional mit einem **Tag**, um nur einige ihrer Dienste zu erreichen, oder
- lass den Schlüssel leer und gib die **Apprise-URLs** der Dienste an, durch Leerzeichen getrennt.

Verlangt deine Apprise-API ein Passwort, gib es als `benutzer:passwort` unter **Zugangsdaten** an. Apprise hat keine Schaltflächen, deshalb steht der Link zum Eintrag in der letzten Zeile der Nachricht.

## Automatisierungen und die API

Wo man sich [anmeldet](sso.md), gilt ein Zugriffstoken aus **Einstellungen → KI** für die ganze API, nicht nur für [KI-Werkzeuge](ai-connectors.md). Sende es als `Authorization: Bearer mitra_…`; ein Token nur zum Lesen kann nur lesen. Ohne Anmeldung braucht die API kein Token.

## Wenn eine Erinnerung nicht ankommt

Antwortet ein Dienst nicht oder mit einem Serverfehler, versucht Mitra es nach 5 Sekunden, 30 Sekunden und 2 Minuten erneut, aber nie später als fünf Minuten nach Beginn des Eintrags: Eine Erinnerung, die nach dem Termin ankommt, ist schlechter als keine. Antworten wie `401` oder `404` werden nicht wiederholt, da sie sich nicht von selbst beheben; die Liste zeigt sie, bis du den Dienst oder seine Adresse korrigierst. Mitra entfernt einen Dienst nie von sich aus.

Mitra folgt keinen Weiterleitungen, gib also die Adresse an, unter der der Dienst antwortet.

## Auf dem Server

Links brauchen Mitras öffentliche Adresse, [`MITRA_URL`](configuration.md#set-the-public-url). Ohne sie nimmt Mitra die Adresse, unter der es zuletzt erreicht wurde, und solange es noch niemand geöffnet hat, sendet es Erinnerungen ohne Links.

Ein Dienst kann in deinem eigenen Netz liegen, etwa ntfy unter `http://192.168.1.20`. Auf einem Server, bei dem sich Fremde anmelden können, beschränkt [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) Dienste auf öffentliche Adressen mit den Standardports. Die öffentliche Demo sendet überhaupt nicht an Dienste.
