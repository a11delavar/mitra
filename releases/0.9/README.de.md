---
title: Live-Markdown-Editor, Benachrichtigungsdienste und Webhooks, Kalendergruppen und TickTick
---
Mit Mitra 0.9 lassen sich Beschreibungen leichter schreiben und Erinnerungen leichter empfangen. Die Seitenleiste gruppiert Kalender jetzt so, wie du über sie denkst, Mitra fragt erst nach, bevor du eine Aufgabe abhakst, die noch blockiert ist, und Daten folgen deinem Gebietsschema bis hin zu den Ziffern. Außerdem spricht Mitra jetzt Japanisch, Koreanisch und Vietnamesisch.

## Warum Mitra
Letztes Release des (gregorianischen) Jahres!

Mitra begann früher in diesem Jahr aus dem Wunsch nach einem Kalender, bei dem man sich nicht entscheiden muss, ob er viel kann oder einem selbst gehört. In den Monaten seither ist es zu dem Kalender geworden, den ich mir immer gewünscht habe. Es ist ruhig, ihn jeden Morgen zu öffnen, verlässlich genug, um nicht weiter darüber nachdenken zu müssen, und inzwischen der Ort, an dem Mitras eigene Releases geplant werden.

Wenn ich darauf zurückblicke, wo es vor ein paar Monaten angefangen hat und wo es heute steht, bin ich stolz darauf, wie weit es gekommen ist. Danke an alle, die es genutzt, Fehler gemeldet, sich an den Diskussionen beteiligt und Pull Requests beigesteuert haben. Für das kommende Jahr ist noch einiges geplant, also machen wir es zu einem guten.

[@a11delavar](https://github.com/a11delavar)

## Live-Markdown-Editor
Die Beschreibung eines Eintrags ist jetzt ein einziger Editor: Überschriften, Listen, Links, Hinweisboxen und Tabellen sehen schon beim Schreiben formatiert aus, und nur die Zeile, in der du gerade bist, zeigt ihr Markdown. Hake einen Punkt der Checkliste direkt dort ab, wo er steht, und setze Text mit Strg+B und Strg+I fett oder kursiv (⌘B und ⌘I auf dem Mac).

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="Die Beschreibung einer Aufgabe mit Überschrift, Checkliste, Hinweisbox und Tabelle, eine Zeile zeigt ihr Markdown">
</picture>

## Benachrichtigungsdienste und Webhooks
Erinnerungen erreichen dein Telefon über ntfy oder über Telegram, Gotify, E-Mail und die vielen anderen Dienste, mit denen Apprise spricht, ohne dass Mitra dort installiert ist. Ein Webhook sagt deinen eigenen Automatisierungen, etwa Home Assistant, wann eine Erinnerung fällig wird und wann du einen Eintrag erstellst, änderst oder löschst oder eine Aufgabe erledigst. Jede Anfrage ist signiert, damit sich erkennen lässt, dass sie von deinem Mitra kommt.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="Die Einstellungen, offen bei Benachrichtigungen: die Standarderinnerungen, darunter unter Geräte und Dienste ein ntfy-Thema und ein Familienchat über Apprise, dann zwei Webhooks, einer für Home Assistant und einer, der nur von erledigten Aufgaben erfährt">
</picture>

Doku: [Benachrichtigungsdienste](../../docs/notifications.md)

## Eigene Kalendergruppen
Gruppiere die Kalender in der Seitenleiste auf deine eigene Weise, neben der Gruppierung nach Integration, und blende eine ganze Gruppe auf einmal aus oder ein. Zieh Kalender aus beliebigen Integrationen in eine Gruppe, und sie behalten ihre Reihenfolge, wie auch immer du gruppierst.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="Die Seitenleiste mit Personal und Hobbies oben, darunter die Gruppe Career und die Gruppe Family, die Partner und School aus einem geteilten Konto mit Upkeep vereint, am Ende der Liste Neue Gruppe und der Gruppierungsknopf, sein Menü offen mit Eigene Gruppen gewählt">
</picture>

## Warnung bei blockierten Aufgaben
Hakst du eine Aufgabe ab, die noch auf eine andere wartet, fragt Mitra erst nach. Die andere ist auch fertig und du hast nur vergessen, sie abzuhaken? **Alle als erledigt markieren** schließt beide zusammen ab. Du machst es absichtlich in anderer Reihenfolge? **Nur diese** erledigt nur diese Aufgabe. Mitra stellt sich dir nie in den Weg, es sorgt nur dafür, dass es kein Versehen war.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="Die Frage Noch blockiert über einer Aufgabe, die auf eine andere wartet, mit Alle als erledigt markieren und Nur diese">
</picture>

## Erweitertes Gebietsschema
Mitra schreibt Daten so, wie es deine Sprache und Region tun, und jetzt kannst du jeden Teil einzeln ändern. Öffne **Erweitert** unter der Sprache und wähle die Region, den Kalender, eine 12- oder 24-Stunden-Uhr, den Tag, mit dem deine Woche beginnt, und die Ziffern. Jede Option zeigt ein Beispiel, so siehst du vor dem Wählen, was du bekommst.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="Die Einstellungen auf „Allgemein“: die erweiterte Ansicht der Sprache mit je einer Zeile für Region, Kalender, Uhr, ersten Tag der Woche und Ziffern, und darunter Datum, Wochenende, Zahlen und Zeitzonennamen, die sich daraus ergeben">
</picture>

## TickTick
Verbinde dein TickTick-Konto, und dein Eingang und deine Listen stehen auf derselben Zeitleiste wie deine Termine, in beide Richtungen synchronisiert.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="Der Dialog „Integration hinzufügen“, der Zeiger auf TickTick zwischen den anderen Anbietern">
</picture>

Doku: [TickTick](../../docs/integrations/ticktick.md)

## Mehr Sprachen
Mitra spricht jetzt Japanisch, Koreanisch und Vietnamesisch, jede Sprache vollständig übersetzt, die Dokumentation und die Website eingeschlossen. Japanisch und Koreanisch stehen in Schriften, die für sie gemacht sind.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="japanese-week-dark.webp">
	<img src="japanese-week-light.webp" alt="Die Woche auf Japanisch, mit einem wiederkehrenden Termin offen im Editor">
</picture>

## Mitwirkende
- [@a11delavar](https://github.com/a11delavar)
- [@Mugwort150](https://github.com/Mugwort150)
- [@d8monx](https://github.com/d8monx)
- [@jkngale](https://github.com/jkngale)
