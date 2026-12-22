# Lista zmian

Wszystkie ważniejsze zmiany w TubeControl. Format oparty na [Keep a Changelog](https://keepachangelog.com/pl/1.1.0/).

> **Jak dopisywać:** zmiany zapisuj w sekcji **[Nieopublikowane]**. Przy wydaniu zmień jej nagłówek na `## [X.Y] – RRRR-MM-DD`
> (taki sam numer jak `"version"` w `manifest.json`) i dodaj nad nią nową, pustą sekcję **[Nieopublikowane]**.
> Opis z tej sekcji trafi automatycznie do wydania na GitHubie.
>
> Kategorie: **Dodano** · **Zmieniono** · **Naprawiono** (w tym „YouTube zmienił stronę”) · **Usunięto**.

## [Nieopublikowane]

## [4.8] – 2026-12-22

### Dodano
- **Obsługa Firefoksa** (128 lub nowszy) – ta sama paczka co dla Brave, Chrome i Edge. Instrukcja w README.
- Zgłoszenie problemu wpisuje też wersję Firefoksa.

### Zmieniono
- Jeden wspólny README zamiast osobnych plików PL/EN – po polsku, z krótkim streszczeniem po angielsku na końcu.
- GIF-y w README: okienko wtyczki, wyszukiwarka ustawień, zmiana języka.

## [4.7] – 2026-12-03

### Dodano
- **Samo-przeładowanie:** wtyczka wgrana z folderu co pół minuty sprawdza `manifest.json` na dysku. Gdy wersja jest inna (rozpakowana nowa paczka, zmiany autora), przeładowuje się sama – bez klikania ↻.
- Zrzuty ekranu w README (PL i EN).

### Zmieniono
- W małym okienku status wersji to sam znaczek (✓ albo czerwona kropka), żeby nie wypychał przycisku „Pełne ustawienia”. Pełny opis w dymku i w pełnych ustawieniach.
- Instrukcja w pasku „Dostępna nowa wersja” nie każe już klikać ↻.

## [4.6] – 2026-12-03

### Dodano
- **Status wersji w nagłówku okienka**, obok numeru wersji: zielone **✓ Aktualna** albo czerwone **● Nowa wersja vX.Y**. Kliknięcie sprawdza ponownie (albo przewija do paska z pobieraniem).

### Naprawiono
- Gdy sprawdzenie aktualizacji się nie uda (brak internetu, limit GitHuba), wtyczka pokazuje „Nie sprawdzono” zamiast udawać, że wersja jest aktualna.

## [4.5] – 2026-12-03

### Dodano
- **Powiadomienie o nowej wersji:** wtyczka co kilka godzin sprawdza wydania na GitHubie. Gdy jest nowsza wersja, na ikonie pojawia się **NEW**, a w okienku pasek z przyciskami **Pobierz**, **Co nowego** i **Strona rozszerzeń**.
- Przycisk **„Sprawdź aktualizacje”** na dole okienka.
- Link **„Coś nie działa? Zgłoś problem”** na dole okienka wtyczki – otwiera formularz na GitHubie z wpisaną wersją wtyczki i przeglądarki.
- Szablony zgłoszeń w Issues: „Coś przestało działać” i „Pomysł na funkcję”.
- Ten plik z listą zmian; wydania na GitHubie biorą opis stąd.

### Zmieniono
- Nowe uprawnienie `alarms` – do okresowego sprawdzania aktualizacji.

## [4.4] – 2026-12-02

Pierwsza wersja opublikowana na GitHubie. Wcześniejsze wersje (1.0–4.3) powstawały lokalnie, bez publicznej historii zmian.

### Funkcje w tej wersji
- **Odtwarzanie:** domyślna prędkość i prędkość dla kanału, domyślna jakość, blokada autostartu (z wyjątkami dla playlist), pauza po przełączeniu karty i wznowienie po powrocie, jeden film naraz, przyciemnienie zatrzymanego filmu.
- **Widok:** zawsze tryb kinowy i powiększony tryb kinowy, miniodtwarzacz (5 rozmiarów, 4 położenia), transmisje na żywo w układzie jak na Twitchu, układ siatki.
- **Łapki i informacje:** łapki w dół (Return YouTube Dislike), własne kolory łapek, komentarze od najnowszych, dokładna data publikacji.
- **Czarna lista i ukrywanie:** blokowanie kanałów i słów w tytułach, ukrywanie Shorts, gier, komentarzy, proponowanych, ekranów końcowych, czatu, przycisków pod filmem i innych elementów.
- **Kolory YouTube:** własny kolor dla każdego elementu i gotowe zestawy.
- **Ustawienia:** szybkie okienko i pełny panel z wyszukiwarką, eksport/import, przywracanie domyślnych, 9 języków.

[Nieopublikowane]: https://github.com/Grayekk/tubecontrol/compare/v4.8...HEAD
[4.8]: https://github.com/Grayekk/tubecontrol/compare/v4.7...v4.8
[4.7]: https://github.com/Grayekk/tubecontrol/compare/v4.6...v4.7
[4.6]: https://github.com/Grayekk/tubecontrol/compare/v4.5...v4.6
[4.5]: https://github.com/Grayekk/tubecontrol/compare/v4.4...v4.5
[4.4]: https://github.com/Grayekk/tubecontrol/releases/tag/v4.4
