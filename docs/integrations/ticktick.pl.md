---
title: TickTick
description: Przenieś swoje listy z TickTick do aplikacji Mitra jako kalendarze zadań synchronizowane w obie strony.
---

Mitra korzysta z TickTick jako źródła zadań. Twoja skrzynka odbiorcza i każda twoja lista w TickTick stają się w aplikacji Mitra kalendarzem z ich zadaniami. Tytuł, opis, data, przypomnienia i status zadania synchronizują się w obie strony.

Łączysz się z poziomu aplikacji za pomocą tokenu API. Na serwerze nie trzeba niczego konfigurować.

## Połącz konto

1. W aplikacji webowej TickTick kliknij swój awatar, otwórz **Ustawienia** → **Konto** → **Token API**, a potem utwórz token i skopiuj go.
2. W aplikacji Mitra wybierz **Dodaj integrację** u dołu panelu bocznego, a potem **TickTick**, i wklej token w pole **Token API TickTick**.
3. Naciśnij **Połącz**. Mitra wyświetli najpierw twoją skrzynkę odbiorczą, a potem twoje listy, każdą w kolorze z TickTick. Lista umieszczona w folderze nosi nazwy obu, na przykład „Praca · Premiera”.
4. Wybierz listy, które chcesz, i naciśnij **Zapisz**.

Możesz połączyć więcej niż jedno konto TickTick. List notatek i zarchiwizowanych list nie ma na liście, a lista udostępniona ci tylko do odczytu lub komentowania jest tylko do odczytu.

## Co jest synchronizowane

Tytuł, opis, data, przypomnienia i status synchronizują się w obie strony:

| W TickTick | W aplikacji Mitra |
| --- | --- |
| Data | Zaplanowany czas zadania: dzień albo godzina |
| Elementy listy kontrolnej | Pola wyboru w opisie |
| Podzadanie | [Podzadanie](../subtasks.md) |
| Nie zrobię | **Anulowane** |

Zadanie bez daty czeka na liście **Niezaplanowane** na [karcie Planowanie](../planning.md#the-planning-tab). Zadania ukończone w ciągu ostatnich dwunastu tygodni trafiają do aplikacji Mitra przy łączeniu, a potem każde kolejne ukończenie.

Zadanie w TickTick ma jedną datę, więc w aplikacji Mitra jest momentem albo pojedynczym dniem: nie ma końca, [szacowanego czasu](../planning.md#set-an-estimate) ani [terminu](../planning.md#set-a-due-date). Godzina pozostaje [wszędzie taka sama](../time-zones.md#same-time-everywhere), jeśli w TickTick jest pływająca, albo zachowuje swoją strefę czasową.

TickTick Premium pozwala nadać zadaniu czas trwania, od początku do końca. Mitra pokazuje takie zadanie w chwili jego początku. Przeniesienie go w aplikacji Mitra przesuwa cały czas trwania i zachowuje jego długość, a zmiana czegokolwiek innego zostawia czas trwania bez zmian. Aby zmienić samą długość, edytuj zadanie w TickTick.

Elementy zadania z listą kontrolną są widoczne jako pola wyboru pod jego opisem, więc zaznaczenie jednego z nich w aplikacji Mitra zaznacza je w TickTick. W każdym innym zadaniu pola wyboru pozostają częścią tekstu.

Przypomnienie w sam dzień, na przykład o 9:00 w dniu zadania, zostaje w TickTick i nie jest widoczne w aplikacji Mitra.

Mitra nie pokazuje priorytetu, tagów, komentarzy ani załączników zadania i zostawia je w TickTick bez zmian. Przeniesienie zadania do innego kalendarza TickTick przenosi je do tamtej listy, a te dane zostają zachowane.

Aby otworzyć zadanie w TickTick, wybierz **Otwórz w aplikacji TickTick** w menu **⋯** edytora. Usunięcie zadania w aplikacji Mitra przenosi je do kosza w TickTick.

TickTick nie informuje aplikacji, co się zmieniło, dlatego Mitra odczytuje każdą listę od nowa mniej więcej raz na minutę (zobacz, [jak działa synchronizacja](README.md#how-syncing-works)).

## Zadania cykliczne

Zadanie, które powtarza się w TickTick, pojawia się pod swoją najbliższą datą, tak jak przechowuje je TickTick, bez reguły powtarzania. Gdy ukończysz je w aplikacji Mitra, zostaje ukończone w TickTick, a TickTick przesuwa je na kolejną datę i zachowuje zapis ukończonego wystąpienia. Przeniesienie go na inny dzień zmienia tylko jego najbliższą datę, a reguła pozostaje bez zmian. Aby zmienić samą regułę, edytuj zadanie w TickTick.

## Co zostaje w aplikacji Mitra

TickTick nie obsługuje zależności, więc [zależności](../dependencies.md) między zadaniami z TickTick są przechowywane tylko w aplikacji Mitra. Przepadają, gdy odłączysz konto. Zadanie nadrzędne podzadania zapisuje się w obu miejscach, o ile jest zadaniem z tego samego konta TickTick.

## Czego TickTick nie przechowuje

- Zawiera tylko zadania, więc nie ma w nim wydarzeń ani [dostępności](../availability.md).
- Zadanie jest otwarte, ukończone albo oznaczone jako „Nie zrobię”, więc nie ma statusu **W toku**.
- Z poziomu aplikacji Mitra nie można ustawić powtarzania zadania.
- Zadanie nie ma w aplikacji Mitra końca, szacowanego czasu, terminu, lokalizacji, uczestników, załączników, postępu, ustawienia „zajęty lub wolny” ani widoczności.

Mitra ukrywa te pola w zadaniach z TickTick, więc nic, co tam wpiszesz, nie zniknie przy następnej synchronizacji. Jeśli chcesz przenieść do TickTick wpisy, które z nich korzystają, zajrzyj do sekcji [Przenieś lub skopiuj wszystkie wpisy do innego kalendarza](../calendars.md#move-or-copy-every-entry-to-another-calendar): Mitra najpierw pokazuje tam, co nie przetrwa przeniesienia.

## Rozwiązywanie problemów

- Jeśli Mitra informuje, że TickTick odrzucił token API, utwórz nowy token w **Ustawienia** → **Konto** → **Token API**, a potem otwórz w aplikacji Mitra menu konta **⋯ → Edytuj** i wklej go.
- Jeśli brakuje listy, może być zarchiwizowana albo być listą notatek. Gdy przywrócisz ją z archiwum w TickTick, otwórz w aplikacji Mitra menu konta **⋯ → Edytuj** i naciśnij **Odśwież**.
