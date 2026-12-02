// Czarna lista kanałów i słów: ukrywa kafelki filmów na całym YouTube
// (poza stroną samego kanału). Działa w izolowanym świecie rozszerzenia.
(() => {
  'use strict';

  let channels = [];   // [{ id, name, handle }] – małe litery do porównań
  let words = [];      // ['słowo', ...] – małe litery
  let version = 0;     // zmienia się przy każdej zmianie listy -> ponowne sprawdzenie kafelków

  const TILES = [
    'ytd-rich-item-renderer', 'ytd-video-renderer', 'ytd-compact-video-renderer',
    'ytd-grid-video-renderer', 'ytd-playlist-video-renderer', 'ytd-reel-item-renderer',
    'yt-lockup-view-model', 'ytm-shorts-lockup-view-model-v2', 'ytm-shorts-lockup-view-model'
  ].join(',');

  const norm = (s) => (s || '').toLocaleLowerCase('pl').replace(/\s+/g, ' ').trim();

  function load() {
    chrome.storage.sync.get({ blockedChannels: {}, blockedWords: [] }, (s) => {
      channels = Object.entries(s.blockedChannels || {}).map(([id, c]) => ({
        id: norm(id), name: norm(c && c.name), handle: norm(c && c.handle)
      }));
      words = (Array.isArray(s.blockedWords) ? s.blockedWords : []).map(norm).filter(Boolean);
      version++;
      scan(true);
    });
  }

  // na stronie kanału nie ukrywamy jego filmów (inaczej byłaby pusta)
  const onChannelPage = () => /^\/(@|channel\/|c\/|user\/)/.test(location.pathname);

  function tileInfo(el) {
    const a = el.querySelector('a[href^="/@"]');
    const handle = a ? norm(decodeURIComponent(a.getAttribute('href').split(/[/?#]/)[1] || '')) : '';
    const c = el.querySelector('a[href^="/channel/"]');
    const id = c ? norm(c.getAttribute('href').split('/')[2]) : '';
    const nameEl = el.querySelector('ytd-channel-name #text, ytd-channel-name a, .ytContentMetadataViewModelMetadataText');
    const name = norm(nameEl ? nameEl.textContent : '');
    const titleEl = el.querySelector('h3[title], #video-title, .ytLockupMetadataViewModelTitle, .shortsLockupViewModelHostMetadataTitle, h3');
    const title = norm(titleEl ? (titleEl.getAttribute('title') || titleEl.textContent) : '');
    return { handle, id, name, title };
  }

  function isBlocked(info) {
    for (const ch of channels) {
      if (ch.handle && info.handle && ch.handle === info.handle) return true;
      if (ch.id && info.id && ch.id === info.id) return true;
      if (ch.name && info.name && ch.name === info.name) return true;
    }
    if (info.title) for (const w of words) if (info.title.includes(w)) return true;
    return false;
  }

  function scan(force) {
    const active = (channels.length || words.length) && !onChannelPage();
    if (!active) {
      document.querySelectorAll('[ytcp-blocked]').forEach((n) => n.removeAttribute('ytcp-blocked'));
      return;
    }
    for (const el of document.querySelectorAll(TILES)) {
      // kafelek zewnętrzny (np. ytd-rich-item-renderer) ukrywa całość z odstępami
      const target = el.parentElement?.closest('ytd-rich-item-renderer') || el;
      const info = tileInfo(el);
      if (!info.title && !info.name && !info.handle) continue; // jeszcze się nie wczytał
      const sig = version + '|' + info.title + '|' + info.name + '|' + info.handle;
      if (!force && el.dataset.ytcpSig === sig) continue;
      el.dataset.ytcpSig = sig;
      target.toggleAttribute('ytcp-blocked', isBlocked(info));
    }
  }

  // YouTube dokleja kafelki przy przewijaniu – sprawdzamy na bieżąco (z ograniczeniem częstotliwości)
  let pending = false;
  new MutationObserver(() => {
    if (pending) return;
    pending = true;
    setTimeout(() => { pending = false; scan(false); }, 250);
  }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('yt-navigate-finish', () => scan(true));

  load();
  chrome.storage.onChanged.addListener((ch, area) => {
    if (area === 'sync' && (ch.blockedChannels || ch.blockedWords)) load();
  });
})();
