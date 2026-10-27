---
title: TickTick
description: Hol deine TickTick-Listen als Aufgabenkalender in Mitra, die in beide Richtungen synchronisieren.
---

Mitra verbindet sich mit TickTick für Aufgaben. Dein Eingang und jede deiner TickTick-Listen werden in Mitra zu einem Kalender, der ihre Aufgaben enthält. Titel, Beschreibung, Datum, Erinnerungen und Status einer Aufgabe werden in beide Richtungen synchronisiert.

Du verbindest dich in der App mit einem API-Token. Auf dem Server musst du nichts einrichten.

## Ein Konto verbinden

1. Öffne in der Web-App von TickTick **Einstellungen** → **Konto** → **API-Schlüssel**, erstelle einen Schlüssel und kopiere ihn.
2. Wähle in Mitra unten in der Seitenleiste **Integration hinzufügen** und dann **TickTick**, und füge den Schlüssel bei **TickTick-API-Token** ein.
3. Drück auf **Verbinden**. Mitra listet zuerst deinen Eingang auf, dann deine Listen, jede in ihrer Farbe aus TickTick. Eine Liste in einem Ordner heißt nach beiden, etwa „Arbeit · Launch“.
4. Wähle die Listen, die du willst, und drück dann auf **Speichern**.

Du kannst mehr als ein TickTick-Konto verbinden. Notizlisten und geschlossene Listen werden nicht aufgelistet, und eine Liste, die mit dir nur zum Lesen oder Kommentieren geteilt ist, ist schreibgeschützt.

## Was synchronisiert wird

Titel, Beschreibung, Datum, Erinnerungen und Status werden in beide Richtungen synchronisiert:

| In TickTick | In Mitra |
| --- | --- |
| Datum | Der Zeitplan der Aufgabe: ein Tag oder eine Uhrzeit |
| Checklisten-Einträge | Kontrollkästchen in der Beschreibung |
| Unteraufgabe | Eine [Teilaufgabe](../subtasks.md) |
| Wird nicht erledigt | **Abgebrochen** |

Eine Aufgabe ohne Datum wartet in der Liste **Ohne Termin** im [Tab Planung](../planning.md#the-planning-tab). Aufgaben, die du in den letzten zwölf Wochen erledigt hast, kommen beim Verbinden mit, und danach jede Erledigung.

Eine TickTick-Aufgabe hat ein Datum, deshalb ist sie in Mitra ein Zeitpunkt oder ein einzelner Tag: Sie hat kein Ende, keine [Schätzung](../planning.md#set-an-estimate) und kein [Fälligkeitsdatum](../planning.md#set-a-due-date). Eine Uhrzeit bleibt entweder [überall dieselbe](../time-zones.md#same-time-everywhere), wenn sie in TickTick schwebend ist, oder behält ihre Zeitzone.

Mit TickTick Premium kann eine Aufgabe eine Dauer haben, von einem Beginn bis zu einem Ende. Mitra zeigt eine solche Aufgabe an ihrem Beginn. Verschiebst du sie in Mitra, verschiebt sich die ganze Dauer und behält ihre Länge, und wenn du etwas anderes änderst, bleibt die Dauer, wie sie ist. Um die Länge selbst zu ändern, bearbeite die Aufgabe in TickTick.

Die Einträge einer Checklisten-Aufgabe erscheinen als Kontrollkästchen unter ihrer Beschreibung, und wenn du einen in Mitra abhakst, wird er auch in TickTick abgehakt. In jeder anderen Aufgabe bleiben Kontrollkästchen Teil des Textes.

Mitra zeigt Priorität, Tags, Kommentare und Anhänge einer Aufgabe nicht an und lässt sie in TickTick, wie sie sind. Wenn du eine Aufgabe in einen anderen TickTick-Kalender verschiebst, landet sie in TickTick in dieser Liste, mit all dem.

Um eine Aufgabe in TickTick zu öffnen, wähle **In TickTick öffnen** im **⋯**-Menü des Editors. Wenn du eine Aufgabe in Mitra löschst, landet sie im Papierkorb von TickTick.

TickTick sagt Apps nicht, was sich geändert hat, deshalb liest Mitra jede Liste etwa einmal pro Minute neu (siehe [So funktioniert das Synchronisieren](README.md#how-syncing-works)).

## Wiederkehrende Aufgaben

Eine Aufgabe, die sich in TickTick wiederholt, erscheint wie in TickTick an ihrem nächsten Datum, ohne ihre Regel. Wenn du sie in Mitra erledigst, wird sie in TickTick erledigt, und TickTick rückt sie wie immer auf das folgende Datum vor und bewahrt die erledigte getrennt auf. Verschiebst du sie auf einen anderen Tag, ändert sich nur ihr nächstes Datum, und ihre Regel bleibt, wie sie ist. Die Regel selbst änderst du in TickTick.

## Was in Mitra bleibt

TickTick kennt keine Abhängigkeiten, deshalb bleiben die [Abhängigkeiten](../dependencies.md) zwischen TickTick-Aufgaben nur in Mitra. Sie gehen verloren, wenn du das Konto trennst. Die übergeordnete Aufgabe einer Teilaufgabe steht in beiden, solange sie eine Aufgabe desselben TickTick-Kontos ist.

## Was TickTick nicht speichern kann

- Es enthält nur Aufgaben, also keine Termine und keine [Verfügbarkeit](../availability.md).
- Eine Aufgabe ist offen, erledigt oder wird nicht erledigt, deshalb gibt es keinen Status **In Arbeit**.
- Du kannst eine Aufgabe in Mitra nicht wiederholen lassen.
- Eine Aufgabe hat in Mitra kein Ende, keine Schätzung, kein Fälligkeitsdatum, keinen Ort, keine Teilnehmenden, keine Anhänge, keinen Fortschritt, kein Beschäftigt oder Frei und keine Sichtbarkeit.

Mitra blendet diese Felder bei TickTick-Aufgaben aus, damit nichts, was du dort eingibst, bei der nächsten Synchronisierung verschwindet. Um Einträge, die sie verwenden, nach TickTick zu verschieben, siehe [Alle Einträge in einen anderen Kalender verschieben oder kopieren](../calendars.md#move-or-copy-every-entry-to-another-calendar), das zuerst zeigt, was nicht mitkäme.

## Fehlerbehebung

- Wenn Mitra meldet, dass TickTick das API-Token abgelehnt hat, erstelle einen neuen Schlüssel unter **Einstellungen** → **Konto** → **API-Schlüssel**, öffne dann in Mitra **⋯ → Bearbeiten** des Kontos und füge ihn ein.
- Wenn eine Liste fehlt, ist sie vielleicht geschlossen oder eine Notizliste. Öffne sie in TickTick wieder, öffne dann in Mitra **⋯ → Bearbeiten** des Kontos und drück auf **Aktualisieren**.
- Ein kostenloses TickTick-Konto fasst neun Listen. Eine zehnte lehnt TickTick ab, ohne zu sagen, warum, also lösche oder schließe in TickTick eine Liste, bevor du eine neue anlegst.
