---
title: Usługi powiadomień
description: Wysyłaj przypomnienia do ntfy lub Apprise.
---

Oprócz przeglądarek, które pokazują twoje [przypomnienia](reminders.md), Mitra może wysyłać je do usługi, którą prowadzisz albo której już używasz: do tematu [ntfy](https://ntfy.sh) lub do API [Apprise](https://github.com/caronc/apprise-api). Tak przypomnienia trafiają do twojego własnego łańcucha powiadomień albo na telefon, na którym Mitra nie jest zainstalowana.

Aby powiadamiać swoje automatyzacje, gdy nadchodzą przypomnienia i zmieniają się wpisy, dodaj [webhook](webhooks.md).

## Dodawanie usługi

Otwórz **Ustawienia → Powiadomienia**, wybierz **Dodaj** w sekcji **Urządzenia i usługi**, a potem usługę. Wpisz jej adres i wybierz **Dodaj**. Mitra od razu wysyła przypomnienie testowe, więc lista od razu pokazuje, czy dotarło.

Usługa dostaje każde przypomnienie, tak jak każde urządzenie, napisane w języku i strefie czasowej przeglądarki, w której ją dodano. Pojawia się na tej samej liście co twoje urządzenia, gdzie jej menu **⋯** pozwala zmienić nazwę, wysłać kolejny test albo ją usunąć. Pod jej nazwą lista pokazuje, kiedy ostatnio dotarło przypomnienie albo dlaczego ostatnie nie dotarło, na przykład `HTTP 401`.

> [!CAUTION]
> Usługa dostaje tytuły, godziny i miejsca twoich wpisów. Na publicznym ntfy.sh temat nie ma hasła: każdy, kto zna lub zgadnie jego nazwę, może przeczytać każde wysłane tam przypomnienie. Wybierz długą, losową nazwę albo użyj własnego serwera, który wymaga tokenu dostępu.

## ntfy

Wpisz adres tematu, na przykład `https://ntfy.sh/moje-przypomnienia`, albo ten sam na własnym serwerze. Jeśli temat jest chroniony, podaj token dostępu (`tk_…`) lub `użytkownik:hasło`.

Stuknięcie powiadomienia otwiera wpis.

Na iOS ntfy dostarcza natychmiast tylko przez ntfy.sh. Jeśli prowadzisz własny serwer ntfy, ustaw w jego `server.yml` `upstream-base-url: "https://ntfy.sh"`, bo inaczej przypomnienia mogą docierać z wielogodzinnym opóźnieniem.

## Apprise

Wpisz adres swojego API Apprise, na przykład `http://apprise:8000`. Potem albo:

- podaj **Klucz konfiguracji** zapisanej tam konfiguracji, a opcjonalnie **Tag**, żeby trafić tylko do niektórych jej usług, albo
- zostaw klucz pusty i podaj **Adresy URL Apprise** usług do powiadomienia, rozdzielone spacjami.

Jeśli twoje API Apprise wymaga hasła, podaj je jako `użytkownik:hasło` w polu **Dane logowania**. Apprise nie ma przycisków, więc link do wpisu jest ostatnim wierszem wiadomości.

## Automatyzacje i API

Tam, gdzie się [logujesz](sso.md), token dostępu z **Ustawienia → AI** działa dla całego API, nie tylko dla [narzędzi AI](ai-connectors.md). Wysyłaj go jako `Authorization: Bearer mitra_…`; token tylko do odczytu może tylko czytać. Bez logowania API nie potrzebuje tokenu.

## Gdy przypomnienie nie dociera

Jeśli usługa nie odpowiada albo odpowiada błędem serwera, Mitra próbuje ponownie po 5 sekundach, 30 sekundach i 2 minutach, ale nigdy później niż pięć minut po początku wpisu: przypomnienie, które przychodzi po wydarzeniu, jest gorsze niż żadne. Odpowiedzi takie jak `401` czy `404` nie są ponawiane, bo same się nie naprawią; lista pokazuje je, dopóki nie poprawisz usługi albo jej adresu. Mitra nigdy sama nie usuwa usługi.

Mitra nie podąża za przekierowaniami, więc podaj adres, pod którym usługa odpowiada.

## Na serwerze

Linki potrzebują publicznego adresu Mitry, [`MITRA_URL`](configuration.md#set-the-public-url). Bez niego Mitra używa adresu, pod którym ostatnio ją otwarto, a dopóki nikt jej nie otworzył, wysyła przypomnienia bez linków.

Usługa może być w twojej własnej sieci, na przykład ntfy pod `http://192.168.1.20`. Na serwerze, na który mogą się logować obce osoby, [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) ogranicza usługi do publicznych adresów na standardowych portach. Publiczne demo w ogóle nie wysyła niczego do usług.
