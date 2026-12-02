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
