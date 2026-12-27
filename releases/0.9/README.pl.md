---
title: Edytor Markdown na żywo, usługi powiadomień i webhooki, grupowanie kalendarzy i TickTick
---
Z Mitrą 0.9 łatwiej pisać opisy i odbierać przypomnienia. Pasek boczny grupuje teraz kalendarze tak, jak o nich myślisz, Mitra pyta, zanim odhaczysz zadanie, które wciąż jest zablokowane, a daty trzymają się twoich ustawień regionalnych aż po cyfry. Do tego Mitra mówi teraz po japońsku, koreańsku i wietnamsku.

## Dlaczego Mitra
Ostatnie wydanie roku (gregoriańskiego)!

Mitra zaczęła się wcześniej w tym roku od pragnienia kalendarza, który nie każe wybierać między dużymi możliwościami a tym, że należy do ciebie. Przez kolejne miesiące stała się kalendarzem, jaki zawsze chciałem mieć. Spokojnie otwiera się go każdego ranka, jest wystarczająco niezawodny, by przestać o nim myśleć, a dziś jest też miejscem, w którym planowane są kolejne wydania samej Mitry.

Patrząc na to, gdzie zaczynała kilka miesięcy temu i gdzie jest teraz, jestem dumny z tego, jak daleko zaszła. Dziękuję wszystkim, którzy z niej korzystali, zgłaszali błędy, dołączali do dyskusji i wysyłali pull requesty. Na nadchodzący rok zaplanowane jest jeszcze sporo, więc zróbmy z niego dobry rok.

[@a11delavar](https://github.com/a11delavar)

## Edytor Markdown na żywo
Opis wpisu to teraz jeden edytor: nagłówki, listy, linki, ramki i tabele wyglądają na sformatowane już w trakcie pisania, a tylko wiersz, w którym jesteś, pokazuje swój Markdown. Odhacz punkt listy kontrolnej tam, gdzie stoi, a tekst pogrub lub pochyl skrótami Ctrl+B i Ctrl+I (⌘B i ⌘I na Macu).

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="Opis zadania z nagłówkiem, listą kontrolną, ramką i tabelą, jeden wiersz pokazuje swój Markdown">
</picture>

## Usługi powiadomień i webhooki
Przypomnienia docierają na twój telefon przez ntfy albo przez Telegram, Gotify, e-mail i wiele innych usług, z którymi rozmawia Apprise, bez instalowania tam Mitry. Webhook informuje twoje własne automatyzacje, takie jak Home Assistant, gdy nadchodzi przypomnienie oraz gdy tworzysz, zmieniasz lub usuwasz wpis albo oznaczasz zadanie jako gotowe, a każde żądanie jest podpisane, więc można sprawdzić, że pochodzi z twojej Mitry.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="Ustawienia otwarte na Powiadomieniach: domyślne przypomnienia, potem w sekcji Urządzenia i usługi temat ntfy i czat rodzinny przez Apprise, a dalej dwa webhooki, jeden dla Home Assistant i drugi, który dowiaduje się tylko o gotowych zadaniach">
</picture>

Dokumentacja: [Usługi powiadomień](../../docs/notifications.md)

## Własne grupowanie kalendarzy
Grupuj kalendarze na pasku bocznym po swojemu, obok grupowania według integracji, i ukrywaj lub pokazuj całą grupę naraz. Przeciągaj do grupy kalendarze z dowolnych integracji, a zachowają swoją kolejność bez względu na sposób grupowania.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="Pasek boczny z kalendarzami Personal i Hobbies na górze, potem grupa Career i grupa Family, która łączy Partner i School ze wspólnego konta z Upkeep, a na końcu listy Nowa grupa i przycisk grupowania, z otwartym menu i wybraną opcją Własne">
</picture>

## Ostrzeżenie przy zablokowanych zadaniach
Odhacz zadanie, które wciąż czeka na inne, a Mitra najpierw zapyta. Tamto też jest gotowe, tylko zapomniałeś je odhaczyć? **Oznacz wszystkie jako gotowe** zamyka je razem. Celowo robisz coś poza kolejnością? **Tylko to** kończy tylko to zadanie. Mitra nigdy cię nie blokuje, upewnia się tylko, że to nie była pomyłka.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="Pytanie Wciąż zablokowane nad zadaniem, które czeka na inne, z Oznacz wszystkie jako gotowe i Tylko to">
</picture>

## Zaawansowane ustawienia regionalne
Mitra zapisuje daty tak, jak robią to twój język i region, a teraz możesz zmienić każdą część osobno. Otwórz **Zaawansowane** pod językiem, aby wybrać region, kalendarz, zegar 12- lub 24-godzinny, dzień, od którego zaczyna się twój tydzień, i cyfry. Każda opcja pokazuje przykład, więc widzisz efekt, zanim wybierzesz.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="Ustawienia otwarte na stronie Ogólne: zaawansowany widok języka z wierszem dla regionu, kalendarza, zegara, pierwszego dnia tygodnia i cyfr, a niżej data, weekend, liczby i nazwy stref czasowych, które z nich wynikają">
</picture>

## TickTick
Połącz swoje konto TickTick, a twoja skrzynka odbiorcza i listy znajdą się na tej samej osi czasu co twoje wydarzenia i będą synchronizowane w obie strony.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="Okno Dodaj integrację z kursorem na TickTick wśród innych dostawców">
</picture>

Dokumentacja: [TickTick](../../docs/integrations/ticktick.md)

## Więcej języków
Mitra mówi teraz po japońsku, koreańsku i wietnamsku, a każdy z tych języków jest przetłumaczony w całości, razem z dokumentacją i stroną internetową. Japoński i koreański mają kroje pisma stworzone dla nich.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="japanese-week-dark.webp">
	<img src="japanese-week-light.webp" alt="Tydzień po japońsku, z powtarzającym się wydarzeniem otwartym w edytorze">
</picture>

## Współtwórcy
- [@a11delavar](https://github.com/a11delavar)
- [@Mugwort150](https://github.com/Mugwort150)
- [@d8monx](https://github.com/d8monx)
- [@jkngale](https://github.com/jkngale)
