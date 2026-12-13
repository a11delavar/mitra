---
title: Webhooki
description: Powiadamiaj swoje automatyzacje, gdy nadchodzą przypomnienia i zmieniają się wpisy.
---

Webhook to twój adres, któremu Mitra mówi, co się dzieje: narzędzie do automatyzacji, Home Assistant albo twój własny skrypt. Każde zdarzenie przychodzi jako `POST` z JSON-em i jest podpisane, więc możesz sprawdzić, że pochodzi z twojej Mitry. Aby dostawać przypomnienia na telefon albo w aplikacji powiadomień, użyj zamiast tego [usług powiadomień](notifications.md).

## Dodawanie webhooka

Otwórz **Ustawienia → Powiadomienia**, wybierz **Dodaj** w sekcji **Webhooki**, wpisz adres i wybierz zdarzenia, o których ma się dowiadywać. Na początku wszystkie są włączone. Wybierz **Dodaj**, a potem skopiuj sekret podpisu: Mitra pokazuje go tylko ten jeden raz.

Menu **⋯** webhooka pozwala zmienić jego nazwę, wysłać mu przypomnienie testowe albo go usunąć. Pod jego nazwą lista pokazuje zdarzenia, o których się dowiaduje, i kiedy ostatnio dotarło żądanie albo dlaczego ostatnie nie dotarło, na przykład `HTTP 401`.

> [!CAUTION]
> Webhook dostaje tytuły, godziny i miejsca twoich wpisów, a także ich opisy.

## Zdarzenia

| Zdarzenie | Kiedy |
| --- | --- |
| `reminder.due` | Nadchodzi przypomnienie. |
| `entry.created` | Tworzysz wpis w Mitrze. |
| `entry.updated` | Zmieniasz wpis w Mitrze. |
| `entry.deleted` | Usuwasz wpis w Mitrze. |
| `task.completed` | Oznaczasz zadanie w Mitrze jako gotowe. |

Zmiany, które synchronizacja przynosi z innej aplikacji kalendarza, nie są wysyłane. Zmiana jednej daty powtarzającego się wpisu zmienia serię i robi z tej daty osobny wpis, więc wysyła `entry.updated` i `entry.created`.

### Przypomnienia

Każde przypomnienie przychodzi tak, napisane w języku i strefie czasowej przeglądarki, w której dodano webhook:

```json
{
	"type": "reminder.due",
	"timestamp": "2026-10-12T13:00:00.000Z",
	"data": {
		"title": "Dentist",
		"body": "15:30 · Main St 4",
		"url": "https://mitra.example.com/?date=2026-10-12&selected=123",
		"kind": "event",
		"minutesBefore": 30,
		"entry": {
			"@type": "Entry",
			"id": "123",
			"sourceId": "456",
			"heading": "Dentist",
			"description": "Bring the X-rays",
			"location": "Main St 4",
			"start": "2026-10-12T13:30:00.000Z",
			"end": "2026-10-12T14:30:00.000Z",
			"allDay": false,
			"timeZone": "Europe/Berlin",
			"reminders": [30],
			"type": "event"
		}
	}
}
```

`entry` to wpis w postaci, w jakiej zapisuje go API, razem z opisem, z początkiem i końcem terminu, którego dotyczy to przypomnienie. Powtarzający się wpis ma też `occurrence`, pierwotny początek, który wskazuje ten termin. Przypomnienie testowe nie ma żadnego.

### Zmiany wpisów

Pozostałe zdarzenia zawierają `title` wpisu, jego `kind` (`event` lub `task`), `url`, który otwiera go w Mitrze, chyba że został usunięty, oraz `entry` w takiej postaci, w jakiej zapisuje go API.

## Sprawdzanie podpisu

Mitra podpisuje każde żądanie tak, jak opisuje to [Standard Webhooks](https://www.standardwebhooks.com), sekretem pokazanym przy dodawaniu webhooka. Sprawdzanie jest opcjonalne, ale daje pewność, że żądanie naprawdę przyszło z twojej Mitry:

1. Weź nagłówki `webhook-id` i `webhook-timestamp` oraz niezmienioną treść i połącz je kropkami: `id.timestamp.body`.
2. Oblicz z tego HMAC-SHA256, z bajtami sekretu jako kluczem: base64 po `whsec_`.
3. Porównaj jego base64 z nagłówkiem `webhook-signature`, który zawiera `v1,` i podpis.

Biblioteki Standard Webhooks dla większości języków wykonują te kroki za ciebie. Ponowiona próba zachowuje swój `webhook-id`, więc żądanie już obsłużone możesz pominąć.

## Gdy żądanie nie dociera

Jeśli webhook nie odpowiada albo odpowiada błędem serwera, Mitra próbuje ponownie po 5 sekundach, 30 sekundach i 2 minutach: przy przypomnieniu nigdy później niż pięć minut po początku wpisu, przy zmianie nigdy później niż pięć minut po niej. Odpowiedzi takie jak `401` czy `404` nie są ponawiane, bo same się nie naprawią; lista pokazuje je, dopóki nie poprawisz adresu. Mitra nie podąża za przekierowaniami, więc podaj adres, pod którym odpowiada twój webhook.

## Na serwerze

Linki potrzebują publicznego adresu Mitry, [`MITRA_URL`](configuration.md#set-the-public-url). Bez niego Mitra używa adresu, pod którym ostatnio ją otwarto, a dopóki nikt jej nie otworzył, wysyła zdarzenia bez linków.

Webhook może być w twojej własnej sieci, na przykład Home Assistant pod `http://192.168.1.20:8123`. Na serwerze, na który mogą się logować obce osoby, [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) ogranicza webhooki do publicznych adresów na standardowych portach. Publiczne demo nie ma webhooków.
