// Pobiera liczbę łapek w dół z publicznego API Return YouTube Dislike.
// Robimy to w tle (service worker), żeby ograniczenia strony YouTube nie blokowały zapytania.
const cache = new Map(); // videoId -> { data, at }
const TTL = 10 * 60 * 1000;

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'ytcp-dislikes' || !/^[\w-]{11}$/.test(msg.videoId || '')) return;
  const hit = cache.get(msg.videoId);
  if (hit && Date.now() - hit.at < TTL) {
    sendResponse({ ok: true, data: hit.data });
    return;
  }
  fetch('https://returnyoutubedislikeapi.com/votes?videoId=' + encodeURIComponent(msg.videoId))
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
    .then((data) => {
      const clean = { likes: data.likes, dislikes: data.dislikes };
      cache.set(msg.videoId, { data: clean, at: Date.now() });
      if (cache.size > 300) cache.delete(cache.keys().next().value);
      sendResponse({ ok: true, data: clean });
    })
    .catch((err) => sendResponse({ ok: false, error: String(err) }));
  return true; // odpowiedź przyjdzie asynchronicznie
});


// ===== Jeden film naraz =====
// Pamiętamy, które karty YouTube grają (w storage.session, bo tło MV3 bywa usypiane).
async function getPlaying() {
  const { ytcpPlaying = {} } = await chrome.storage.session.get('ytcpPlaying');
  return ytcpPlaying;
}
async function setPlaying(map) {
  await chrome.storage.session.set({ ytcpPlaying: map });
}
function send(tabId, msg) {
  return chrome.tabs.sendMessage(tabId, msg).catch(() => 'gone');
}
async function broadcastOthers(map) {
  // każdej karcie mówimy, czy gra coś w INNEJ karcie
  for (const id of Object.keys(map)) {
    const othersPlaying = Object.entries(map).some(([k, v]) => k !== id && v);
    const r = await send(Number(id), { type: 'ytcp-others', playing: othersPlaying });
    if (r === 'gone') delete map[id];
  }
  await setPlaying(map);
}

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type !== 'ytcp-state' || !sender.tab || sender.tab.id == null) return;
  (async () => {
    const tabId = String(sender.tab.id);
    const map = await getPlaying();
    map[tabId] = !!msg.playing;
    if (msg.playing) {
      const { singlePlayback } = await chrome.storage.sync.get({ singlePlayback: false });
      if (singlePlayback) {
        for (const [id, on] of Object.entries(map)) {
          if (id !== tabId && on) {
            const r = await send(Number(id), { type: 'ytcp-pause' });
            if (r === 'gone') delete map[id]; else map[id] = false;
          }
        }
      }
    }
    await broadcastOthers(map);
  })();
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const map = await getPlaying();
  if (String(tabId) in map) {
    delete map[String(tabId)];
    await broadcastOthers(map);
  }
});


// ===== Sprawdzanie aktualizacji (GitHub Releases) =====
// Wtyczka wgrana z folderu nie aktualizuje się sama, więc raz na kilka godzin pytamy GitHuba
// o numer najnowszego wydania. Wysyłane jest tylko zwykłe zapytanie o publiczne dane repozytorium.
const RELEASES_API = 'https://api.github.com/repos/Grayekk/tubecontrol/releases/latest';
const UPDATE_EVERY = 12 * 60 * 60 * 1000;

function isNewer(remote, local) {
  const a = String(remote).replace(/^v/i, '').split('.').map(Number);
  const b = String(local).split('.').map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] || 0, y = b[i] || 0;
    if (Number.isNaN(x)) return false;
    if (x !== y) return x > y;
  }
  return false;
}

async function showUpdateBadge() {
  const { tcUpdate } = await chrome.storage.local.get('tcUpdate');
  const has = !!(tcUpdate && isNewer(tcUpdate.version, chrome.runtime.getManifest().version));
  await chrome.action.setBadgeText({ text: has ? 'NEW' : '' });
  if (has) await chrome.action.setBadgeBackgroundColor({ color: '#d42f26' });
  if (has && chrome.action.setBadgeTextColor) await chrome.action.setBadgeTextColor({ color: '#ffffff' });
  await chrome.action.setTitle({ title: has ? 'TubeControl – dostępna wersja ' + tcUpdate.version : 'TubeControl' });
}

async function checkUpdate(force) {
  const { tcUpdateAt = 0 } = await chrome.storage.local.get('tcUpdateAt');
  if (!force && Date.now() - tcUpdateAt < UPDATE_EVERY) return showUpdateBadge();
  try {
    const r = await fetch(RELEASES_API, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const rel = await r.json();
    const zip = (rel.assets || []).find((a) => /\.zip$/i.test(a.name));
    await chrome.storage.local.set({
      tcUpdateAt: Date.now(),
      tcUpdateErr: false,
      tcUpdate: {
        version: String(rel.tag_name || '').replace(/^v/i, ''),
        page: rel.html_url,
        zip: zip ? zip.browser_download_url : rel.html_url
      }
    });
  } catch (_) {
    // brak sieci / limit GitHuba – spróbujemy przy następnej okazji
    await chrome.storage.local.set({ tcUpdateAt: Date.now() - UPDATE_EVERY + 60 * 60 * 1000, tcUpdateErr: true });
  }
  return showUpdateBadge();
}

// ===== Samo-przeładowanie wtyczki wgranej z folderu =====
// Gdy w folderze wtyczki pojawi się inna wersja w manifest.json (rozpakowana nowa paczka, git pull,
// zmiany autora), wtyczka przeładowuje się sama – bez klikania ↻ na stronie rozszerzeń.
// Działa tylko dla wtyczek wgranych przez „Załaduj rozpakowane” (tylko one czytają pliki prosto z dysku).
async function reloadIfFolderChanged() {
  try {
    const self = await chrome.management.getSelf();
    if (self.installType !== 'development') return;
    const r = await fetch(chrome.runtime.getURL('manifest.json') + '?t=' + Date.now(), { cache: 'no-store' });
    const disk = await r.json();
    if (disk.version && disk.version !== chrome.runtime.getManifest().version) chrome.runtime.reload();
  } catch (_) {
    // plik w trakcie podmiany albo chwilowo nieczytelny – spróbujemy przy następnym sprawdzeniu
  }
}

function setupAlarms() {
  chrome.alarms.create('tc-update', { periodInMinutes: 6 * 60 });
  chrome.alarms.create('tc-selfreload', { periodInMinutes: 0.5 });
}
chrome.runtime.onInstalled.addListener(() => {
  setupAlarms();
  checkUpdate(true);
});
chrome.runtime.onStartup.addListener(() => {
  setupAlarms();
  checkUpdate(false);
  reloadIfFolderChanged();
});
chrome.alarms.onAlarm.addListener((a) => {
  if (a.name === 'tc-update') checkUpdate(false);
  else if (a.name === 'tc-selfreload') reloadIfFolderChanged();
});
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'tc-check-update') return;
  reloadIfFolderChanged();
  checkUpdate(!!msg.force).then(async () => {
    const { tcUpdate, tcUpdateErr } = await chrome.storage.local.get(['tcUpdate', 'tcUpdateErr']);
    const has = !!(tcUpdate && isNewer(tcUpdate.version, chrome.runtime.getManifest().version));
    // ok = wiemy na pewno (ostatnie sprawdzenie się udało albo znamy już nowszą wersję)
    sendResponse({ ok: has || (!!tcUpdate && !tcUpdateErr), update: has ? tcUpdate : null });
  });
  return true;
});
