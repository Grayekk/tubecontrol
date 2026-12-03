<div align="center">

<img src="icons/icon128.png" width="96" alt="TubeControl">

# TubeControl

**Full control over YouTube – in one lightweight extension.**

Speed and quality, autoplay blocking, theater mode, mini player, Twitch-style live layout, dislikes, blocklist, hiding elements and custom colors.

[![Version](https://img.shields.io/github/v/release/Grayekk/tubecontrol?label=version&color=ff4e45)](https://github.com/Grayekk/tubecontrol/releases/latest)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4)
![Browsers](https://img.shields.io/badge/Brave%20%7C%20Chrome%20%7C%20Edge-supported-2ea44f)
![Languages](https://img.shields.io/badge/languages-9-blueviolet)

[🇵🇱 Polski](README.md) · **🇬🇧 English**

</div>

---

## 📸 Screenshots

<p align="center">
  <img src="docs/screenshots/popup-en.png" width="300" alt="Extension popup">
  &nbsp;&nbsp;
  <img src="docs/screenshots/update-en.png" width="300" alt="New version notice">
</p>

<p align="center"><img src="docs/screenshots/settings-en.png" width="900" alt="Full settings page"></p>

<p align="center"><sub>Left to right: quick popup · new version notice · full settings page with search</sub></p>

---

## ✨ Features

### ▶️ Playback
- **Default speed** – every video starts at your chosen speed (quick preset buttons in the popup).
- **Per-channel speed** – a separate speed for selected channels; takes priority over the default.
- **Default quality** – e.g. always 1080p, falling back to the nearest lower one.
- **Autoplay blocking** – new videos don't start on their own (with exceptions for playlists and autoplay).
- **Pause when switching tabs** and **resume when you come back**.
- **One video at a time** – starting a video in another tab pauses the previous one.
- **Dim the paused video**.

### 🖥️ View
- **Always theater mode** and **enlarged theater mode** – the video fills the window height.
- **Mini player** in a corner when you scroll down (5 sizes, 4 positions).
- **Twitch-style live streams** – full-height video, chat in a column beside it, collapsible chat.
- **Grid layout** – how many videos, Shorts and games per row on Home and channel pages.

### 👍 Likes, comments, info
- **Dislikes** – estimated data from [Return YouTube Dislike](https://returnyoutubedislike.com/).
- **Custom like/dislike colors**.
- **Newest comments first** – sorting switches automatically.
- **Exact upload date** below the video title.

### 🚫 Blocklist and hiding
- **Block channels** with one click and **words in titles** – videos disappear from Home, search, subscriptions and recommendations.
- **Hide elements**: Shorts, games (Playables), comments, recommendations, end screens, live chat, creator store, buttons below the video (Share, Clip, Download, Thanks, Hype…), topic filters.

### 🎨 YouTube colors
- A custom color for **each element separately**: background, text, links, top bar, logo, search box, side menu, buttons, player, progress bar…
- **Presets**: OLED black, Graphite, Navy, Violet, Forest, Sepia, Red.

### ⚙️ Convenient settings
- Quick popup + **full settings page** with search and collapsible sections.
- Changes apply **instantly** to open tabs – no refresh needed.
- **Export / import** settings to a file and **restore defaults**.
- **9 languages**: Polish, English, German, Spanish, French, Portuguese, Italian, Ukrainian, Russian.

### 🔄 Updates and bug reports
- **Version status in the header** – a green **✓ Up to date** or a red dot when GitHub has a newer version (plus **NEW** on the icon).
- **“New version available” bar** with *Download*, *What's new* and *Extensions page* buttons.
- **Self-reload** – when newer files appear in the extension folder, the extension reloads itself within half a minute.
- **“Something broken? Report a problem”** – a GitHub form with the extension and browser version filled in.

---

## 📦 Installation

1. Download the latest **`tubecontrol-vX.Y.zip`** from [**Releases**](https://github.com/Grayekk/tubecontrol/releases/latest) and unzip it into a folder.
2. Open the extensions page:
   - Brave: `brave://extensions`
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
3. Turn on **Developer mode** (top right corner).
4. Click **Load unpacked** and select the unzipped folder.
5. Done – pin the TubeControl icon to the toolbar and open any YouTube video.

> 💡 You can also clone the repository (`git clone https://github.com/Grayekk/tubecontrol.git`) and load the folder directly.

### Updating
1. When a new version is out, the icon shows **NEW** and the popup shows a bar with a **Download** button (the extension checks GitHub on its own since 4.5).
2. Unzip the package **into the same folder**, replacing the files.
3. That's it – since 4.7 the extension notices the new files and **reloads itself** within half a minute. Your settings are kept.

> Open YouTube tabs keep running the old version until you refresh them (F5). Versions before 4.7 need one manual reload (↻ on the extensions page).
> Fully automatic updates (no download) are only possible for extensions from the Chrome Web Store.

---

## 🐞 Something stopped working?

YouTube changes its site often, so features can break overnight. Click **“Something broken? Report a problem”** at the bottom of the extension popup – it opens a [report form](https://github.com/Grayekk/tubecontrol/issues/new?template=bug_report.yml) with the extension and browser version already filled in. See [**CHANGELOG.md**](CHANGELOG.md) for what changed in each version.

---

## 🔒 Privacy

- The extension **collects no data** and sends nothing anywhere.
- Settings are stored in the browser (`chrome.storage`).
- There are only two external requests:
  - dislike counts from the public Return YouTube Dislike API (video ID only, and only when the feature is on),
  - the latest version number from GitHub (`api.github.com`, roughly every 6–12 hours) – nothing about you or the videos you watch is sent.
- Permissions: `storage`, `alarms` (periodic update check) plus access to `youtube.com` and `returnyoutubedislikeapi.com`.

---

## 🗂️ Project structure

| File | Purpose |
|---|---|
| `manifest.json` | Extension manifest (Manifest V3) |
| `main.js` | Logic on YouTube: speed, quality, autoplay, view modes, mini player, live layout |
| `filter.js` | Channel and word blocklist |
| `dislikes.js` | Dislike display |
| `bridge.js` | Bridge between settings and the YouTube page |
| `background.js` | Service worker: dislikes API, “one video at a time”, update check, self-reload |
| `popup.html` / `popup.js` | Popup and full settings page |
| `i18n.js`, `_locales/` | Translations |
| `styles.css` | Styles injected into YouTube |
| `CHANGELOG.md` | What changed in each version (Polish) |
| `docs/screenshots/` | README screenshots |
| `.github/` | Automatic releases (Actions) and issue templates |

---

## 🚀 For the author: publishing changes

After making changes, double-click **`aktualizuj.bat`** – it shows the changed files, asks for a short description and pushes everything to GitHub.

If you also bump `"version"` in `manifest.json`, GitHub Actions **automatically creates a new release** with a ready-to-install `.zip`. The release notes come from that version's section in [`CHANGELOG.md`](CHANGELOG.md).

An extension loaded from this folder **reloads itself** within half a minute after `"version"` changes – no need to click ↻. Small fixes without a version bump still need ↻.

---

<div align="center">

Dislike data: [Return YouTube Dislike](https://returnyoutubedislike.com/) · TubeControl is not affiliated with YouTube or Google.

</div>
