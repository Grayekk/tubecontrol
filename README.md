<div align="center">

<img src="icons/icon128.png" width="96" alt="TubeControl">

# TubeControl

**Pełna kontrola nad YouTube – w jednej lekkiej wtyczce.**

Prędkość i jakość, blokada autostartu, tryb kinowy, miniodtwarzacz, układ transmisji jak na Twitchu, łapki w dół, czarna lista, ukrywanie elementów i własne kolory.

[![Wersja](https://img.shields.io/github/v/release/Grayekk/tubecontrol?label=wersja&color=ff4e45)](https://github.com/Grayekk/tubecontrol/releases/latest)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4)
![Przeglądarki](https://img.shields.io/badge/Brave%20%7C%20Chrome%20%7C%20Edge-obsługiwane-2ea44f)
![Języki](https://img.shields.io/badge/języki-9-blueviolet)

**🇵🇱 Polski** · [🇬🇧 English](README.en.md)

</div>

---

## 📸 Zrzuty ekranu

<p align="center">
  <img src="docs/screenshots/popup-pl.png" width="300" alt="Okienko wtyczki">
  &nbsp;&nbsp;
  <img src="docs/screenshots/update-pl.png" width="300" alt="Powiadomienie o nowej wersji">
</p>

<p align="center"><img src="docs/screenshots/settings-pl.png" width="900" alt="Pełny panel ustawień"></p>

<p align="center"><sub>Od lewej: szybkie okienko · powiadomienie o nowej wersji · pełny panel ustawień z wyszukiwarką</sub></p>

---

## ✨ Funkcje

### ▶️ Odtwarzanie
- **Domyślna prędkość** – każdy film startuje z wybraną prędkością (szybkie przyciski w okienku wtyczki).
- **Prędkość dla kanału** – osobna prędkość dla wybranych kanałów; ma pierwszeństwo przed domyślną.
- **Domyślna jakość** – np. zawsze 1080p, a gdy jej brak – najbliższa niższa.
- **Blokada autostartu** – nowe filmy nie ruszają same (z wyjątkami dla playlist i autoodtwarzania).
- **Pauza po przełączeniu karty** i **wznowienie po powrocie**.
- **Jeden film naraz** – włączenie filmu w innej karcie zatrzymuje poprzedni.
- **Przyciemnienie zatrzymanego filmu**.

### 🖥️ Widok
- **Zawsze tryb kinowy** oraz **powiększony tryb kinowy** – film na całą wysokość okna.
- **Miniodtwarzacz** w rogu ekranu przy przewijaniu w dół (5 rozmiarów, 4 położenia).
- **Transmisje na żywo jak na Twitchu** – film na pełną wysokość, czat w pasie obok, przycisk zwijania czatu.
- **Układ siatki** – ile filmów, Shorts i gier w rzędzie na stronie głównej i na kanałach.

### 👍 Łapki, komentarze, informacje
- **Łapki w dół** – szacunkowe dane z [Return YouTube Dislike](https://returnyoutubedislike.com/).
- **Własne kolory łapek** w górę i w dół.
- **Komentarze od najnowszych** – sortowanie przełącza się samo.
- **Dokładna data publikacji** pod tytułem filmu.

### 🚫 Czarna lista i ukrywanie
- **Blokowanie kanałów** jednym kliknięciem oraz **słów w tytułach** – filmy znikają z głównej, wyszukiwania, subskrypcji i proponowanych.
- **Ukrywanie elementów**: Shorts, gry (Playables), komentarze, proponowane, ekrany końcowe, czat, sklep twórcy, przyciski pod filmem (Udostępnij, Klip, Pobierz, Thanks, Hype…), filtry tematów.

### 🎨 Kolory YouTube
- Własny kolor dla **każdego elementu osobno**: tło, tekst, linki, górny pasek, logo, wyszukiwarka, menu boczne, przyciski, odtwarzacz, pasek postępu…
- **Gotowe zestawy**: OLED czarny, Grafit, Granat, Fiolet, Las, Sepia, Czerwień.

### ⚙️ Wygodne ustawienia
- Szybkie okienko + **pełny panel ustawień** z wyszukiwarką i zwijanymi sekcjami.
- Zmiany działają **od razu** na otwartych kartach – bez odświeżania.
- **Eksport / import** ustawień do pliku i **przywracanie domyślnych**.
- **9 języków**: polski, angielski, niemiecki, hiszpański, francuski, portugalski, włoski, ukraiński, rosyjski.

### 🔄 Aktualizacje i zgłoszenia
- **Status wersji w nagłówku** – zielone **✓ Aktualna** albo czerwona kropka, gdy na GitHubie jest nowsza wersja (wtedy też **NEW** na ikonie).
- **Pasek „Dostępna nowa wersja”** z przyciskami *Pobierz*, *Co nowego* i *Strona rozszerzeń*.
- **Samo-przeładowanie** – gdy w folderze wtyczki pojawią się nowe pliki z wyższą wersją, wtyczka przeładuje się sama w ciągu pół minuty.
- **„Coś nie działa? Zgłoś problem”** – formularz na GitHubie z wpisaną wersją wtyczki i przeglądarki.

---

## 📦 Instalacja

1. Pobierz najnowszy plik **`tubecontrol-vX.Y.zip`** z zakładki [**Releases**](https://github.com/Grayekk/tubecontrol/releases/latest) i rozpakuj go do folderu.
2. Otwórz stronę rozszerzeń:
   - Brave: `brave://extensions`
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
3. Włącz **Tryb programisty** (prawy górny róg).
4. Kliknij **Załaduj rozpakowane** i wskaż rozpakowany folder.
5. Gotowe – przypnij ikonę TubeControl na pasku i otwórz dowolny film na YouTube.

> 💡 Możesz też sklonować repozytorium (`git clone https://github.com/Grayekk/tubecontrol.git`) i załadować folder bezpośrednio.

### Aktualizacja
1. Gdy wyjdzie nowa wersja, na ikonie pojawi się **NEW**, a w okienku pasek z przyciskiem **Pobierz** (wtyczka sprawdza GitHub sama, od wersji 4.5).
2. Rozpakuj pobraną paczkę **do tego samego folderu** i podmień pliki.
3. To wszystko – od wersji 4.7 wtyczka zauważy nowe pliki i **przeładuje się sama** w ciągu pół minuty. Ustawienia zostają zachowane.

> Otwarte karty YouTube działają na starej wersji do odświeżenia (F5). Wersje sprzed 4.7 trzeba jednorazowo przeładować ręcznie (↻ na stronie rozszerzeń).
> W pełni automatyczna aktualizacja (bez pobierania) jest możliwa tylko dla wtyczek ze sklepu Chrome Web Store.

---

## 🐞 Coś przestało działać?

YouTube często zmienia swoją stronę, więc funkcje mogą nagle przestać działać. Kliknij **„Coś nie działa? Zgłoś problem”** na dole okienka wtyczki – otworzy się [formularz zgłoszenia](https://github.com/Grayekk/tubecontrol/issues/new?template=bug_report.yml) z wpisaną wersją wtyczki i przeglądarki. Co się zmieniło w kolejnych wersjach – zobacz [**CHANGELOG.md**](CHANGELOG.md).

---

## 🔒 Prywatność

- Wtyczka **nie zbiera żadnych danych** i nie wysyła ich nigdzie.
- Ustawienia trzymane są w pamięci przeglądarki (`chrome.storage`).
- Zewnętrzne zapytania są tylko dwa:
  - liczba łapek w dół z publicznego API Return YouTube Dislike (tylko identyfikator filmu, tylko gdy funkcja jest włączona),
  - numer najnowszej wersji z GitHuba (`api.github.com`, mniej więcej co 6–12 godzin) – nie jest przy tym wysyłane nic o Tobie ani o oglądanych filmach.
- Uprawnienia: `storage`, `alarms` (okresowe sprawdzanie aktualizacji) oraz dostęp do `youtube.com` i `returnyoutubedislikeapi.com`.

---

## 🗂️ Struktura projektu

| Plik | Rola |
|---|---|
| `manifest.json` | Opis wtyczki (Manifest V3) |
| `main.js` | Logika na stronie YouTube: prędkość, jakość, autostart, tryby widoku, miniodtwarzacz, układ live |
| `filter.js` | Czarna lista kanałów i słów |
| `dislikes.js` | Wyświetlanie łapek w dół |
| `bridge.js` | Most między ustawieniami a stroną YouTube |
| `background.js` | Service worker: API łapek, „jeden film naraz”, sprawdzanie aktualizacji, samo-przeładowanie |
| `popup.html` / `popup.js` | Okienko i pełny panel ustawień |
| `i18n.js`, `_locales/` | Tłumaczenia |
| `styles.css` | Style wstrzykiwane na YouTube |
| `CHANGELOG.md` | Lista zmian w kolejnych wersjach |
| `docs/screenshots/` | Zrzuty ekranu do README |
| `.github/` | Automatyczne wydania (Actions) i szablony zgłoszeń |

---

## 🚀 Dla autora: publikowanie zmian

Po wprowadzeniu poprawek kliknij dwukrotnie **`aktualizuj.bat`** – skrypt pokaże zmienione pliki, zapyta o krótki opis i wyśle wszystko na GitHub.

Gdy dodatkowo podbijesz `"version"` w `manifest.json`, GitHub Actions **samo utworzy nowe wydanie** z gotową paczką `.zip`.
Opis wydania jest brany z sekcji o tym numerze w [`CHANGELOG.md`](CHANGELOG.md) – dopisuj tam zmiany na bieżąco w sekcji „Nieopublikowane”.

Wtyczka wgrana z tego folderu **przeładuje się u Ciebie sama** w ciągu pół minuty od zmiany `"version"` – nie trzeba klikać ↻. Drobne poprawki bez zmiany wersji nadal wymagają ↻.

---

<div align="center">

Dane o łapkach w dół: [Return YouTube Dislike](https://returnyoutubedislike.com/) · TubeControl nie jest powiązany z YouTube ani Google.

</div>
