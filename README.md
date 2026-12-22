<div align="center">

<img src="icons/icon128.png" width="96" alt="TubeControl">

# TubeControl

**Pełna kontrola nad YouTube – w jednej lekkiej wtyczce.**

Prędkość i jakość, blokada autostartu, tryb kinowy, miniodtwarzacz, układ transmisji jak na Twitchu, łapki w dół, czarna lista, ukrywanie elementów i własne kolory.

[![Wersja](https://img.shields.io/github/v/release/Grayekk/tubecontrol?label=wersja&color=ff4e45)](https://github.com/Grayekk/tubecontrol/releases/latest)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4)
![Przeglądarki](https://img.shields.io/badge/Brave%20%7C%20Chrome%20%7C%20Edge%20%7C%20Firefox-obsługiwane-2ea44f)
![Języki](https://img.shields.io/badge/języki-9-blueviolet)

[**⬇️ Pobierz najnowszą wersję**](https://github.com/Grayekk/tubecontrol/releases/latest) · [Instalacja](#-instalacja) · [Lista zmian](CHANGELOG.md) · [Zgłoś problem](https://github.com/Grayekk/tubecontrol/issues/new?template=bug_report.yml)

<br>

<img src="docs/gifs/popup.gif" width="300" alt="Okienko wtyczki: zmiana prędkości i przełączanie opcji">

<sub>Szybkie okienko – prędkość jednym kliknięciem, zmiany działają od razu, bez odświeżania YouTube</sub>

</div>

---

## ✨ Funkcje

### ▶️ Odtwarzanie
- **Domyślna prędkość** – każdy film startuje z wybraną prędkością (szybkie przyciski w okienku).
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

## 📸 Jak to wygląda

### Pełny panel ustawień z wyszukiwarką
Wpisz słowo – zostają tylko pasujące opcje.

<p align="center"><img src="docs/gifs/search.gif" width="820" alt="Wyszukiwanie ustawień: czat, kolor"></p>

<p align="center"><img src="docs/screenshots/settings-pl.png" width="820" alt="Pełny panel ustawień"></p>

### Powiadomienie o nowej wersji i 9 języków

<table align="center">
  <tr>
    <td align="center"><img src="docs/screenshots/update-pl.png" width="300" alt="Pasek z nową wersją"></td>
    <td align="center"><img src="docs/gifs/lang.gif" width="300" alt="Zmiana języka: polski, angielski, niemiecki, ukraiński"></td>
  </tr>
  <tr>
    <td align="center"><sub>Gdy na GitHubie jest nowsza wersja</sub></td>
    <td align="center"><sub>Język ustawisz na dole okienka</sub></td>
  </tr>
</table>

<details>
<summary><b>Całe okienko wtyczki (zrzut)</b></summary>
<p align="center"><img src="docs/screenshots/popup-pl.png" width="320" alt="Całe okienko wtyczki"></p>
</details>

---

## 📦 Instalacja

Ta sama paczka działa we wszystkich przeglądarkach.

### Brave, Chrome, Edge
1. Pobierz najnowszy plik **`tubecontrol-vX.Y.zip`** z zakładki [**Releases**](https://github.com/Grayekk/tubecontrol/releases/latest) i rozpakuj go do folderu.
2. Otwórz stronę rozszerzeń:
   - Brave: `brave://extensions`
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
3. Włącz **Tryb programisty** (prawy górny róg).
4. Kliknij **Załaduj rozpakowane** i wskaż rozpakowany folder.
5. Gotowe – przypnij ikonę TubeControl na pasku i otwórz dowolny film na YouTube.

> 💡 Możesz też sklonować repozytorium (`git clone https://github.com/Grayekk/tubecontrol.git`) i załadować folder bezpośrednio.

### Firefox (128 lub nowszy)
1. Pobierz i rozpakuj paczkę tak jak wyżej.
2. Wpisz w pasku adresu `about:debugging#/runtime/this-firefox`.
3. Kliknij **Tymczasowo wczytaj dodatek…** i wskaż plik `manifest.json` z rozpakowanego folderu.
4. Gotowe – ikonę TubeControl znajdziesz pod przyciskiem rozszerzeń (puzzel) na pasku.

> ⚠️ Zwykły Firefox usuwa tak wgraną wtyczkę po zamknięciu przeglądarki – po ponownym uruchomieniu powtórz kroki 2–3 (ustawienia zostają). Na stałe można zainstalować tylko wtyczkę podpisaną przez Mozillę, a TubeControl nie ma jeszcze takiego podpisu.

### Aktualizacja
1. Gdy wyjdzie nowa wersja, na ikonie pojawi się **NEW**, a w okienku pasek z przyciskiem **Pobierz**.
2. Rozpakuj pobraną paczkę **do tego samego folderu** i podmień pliki.
3. To wszystko – wtyczka zauważy nowe pliki i **przeładuje się sama** w ciągu pół minuty. Ustawienia zostają zachowane.

> Otwarte karty YouTube działają na starej wersji do odświeżenia (F5). Wersje starsze niż 4.7 trzeba jednorazowo przeładować ręcznie (↻ na stronie rozszerzeń). W Firefoksie samo-przeładowanie działa do zamknięcia przeglądarki.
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
| `background.js` | Tło wtyczki (service worker, w Firefoksie skrypt tła): API łapek, „jeden film naraz”, sprawdzanie aktualizacji, samo-przeładowanie |
| `popup.html` / `popup.js` | Okienko i pełny panel ustawień |
| `i18n.js`, `_locales/` | Tłumaczenia |
| `styles.css` | Style wstrzykiwane na YouTube |
| `CHANGELOG.md` | Lista zmian w kolejnych wersjach |
| `docs/` | Zrzuty ekranu i GIF-y do tego opisu |
| `.github/` | Automatyczne wydania (Actions) i szablony zgłoszeń |

---

## 🚀 Dla autora: publikowanie zmian

Po wprowadzeniu poprawek kliknij dwukrotnie **`aktualizuj.bat`** – skrypt pokaże zmienione pliki, zapyta o krótki opis i wyśle wszystko na GitHub.

Gdy dodatkowo podbijesz `"version"` w `manifest.json`, GitHub Actions **samo utworzy nowe wydanie** z gotową paczką `.zip`.
Opis wydania jest brany z sekcji o tym numerze w [`CHANGELOG.md`](CHANGELOG.md) – dopisuj tam zmiany na bieżąco w sekcji „Nieopublikowane”.

Wtyczka wgrana z tego folderu **przeładuje się u Ciebie sama** w ciągu pół minuty od zmiany `"version"` – nie trzeba klikać ↻. Drobne poprawki bez zmiany wersji nadal wymagają ↻.

---

<details>
<summary><b>🇬🇧 In English</b></summary>

<br>

**TubeControl** is a lightweight YouTube extension for Brave, Chrome, Edge and Firefox 128+ (Manifest V3). The interface is available in 9 languages, including English – pick it at the bottom of the popup.

**Features:** default and per-channel speed, default quality, autoplay blocking, pause on tab switch, one video at a time, always/enlarged theater mode, mini player, Twitch-style live layout, dislikes (Return YouTube Dislike), newest comments first, exact upload date, channel and keyword blocklist, hiding Shorts and other elements, custom YouTube colors, grid layout, settings export/import, update notifications and self-reload.

**Install:** download `tubecontrol-vX.Y.zip` from [Releases](https://github.com/Grayekk/tubecontrol/releases/latest), unzip it, open `brave://extensions` / `chrome://extensions` / `edge://extensions`, turn on **Developer mode** and click **Load unpacked**.

**Firefox:** unzip the same package, open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on…** and pick `manifest.json`. Firefox removes temporary add-ons when it closes, so repeat this after a restart (your settings stay).

**Update:** when the icon shows **NEW**, click **Download** in the popup and unzip the package into the same folder – the extension reloads itself within half a minute.

**Privacy:** no data is collected. The only external requests are dislike counts (video ID only, when enabled) and a version check on GitHub every few hours.

**Something broken?** Click **“Something broken? Report a problem”** in the popup or [open an issue](https://github.com/Grayekk/tubecontrol/issues/new?template=bug_report.yml) – English is fine.

</details>

---

<div align="center">

Dane o łapkach w dół: [Return YouTube Dislike](https://returnyoutubedislike.com/) · TubeControl nie jest powiązany z YouTube ani Google.

</div>
