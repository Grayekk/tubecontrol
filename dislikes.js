// Pokazuje liczbę łapek w dół obok przycisku „Nie podoba mi się" pod filmem.
(() => {
  'use strict';

  let enabled = false;
  let uiLang = 'pl';
  const DL_WORDS = {"pl": "łapek w dół (szacunek Return YouTube Dislike)", "en": "dislikes (Return YouTube Dislike estimate)", "de": "Dislikes (Schätzung von Return YouTube Dislike)", "es": "«no me gusta» (estimación de Return YouTube Dislike)", "fr": "« je n'aime pas » (estimation Return YouTube Dislike)", "pt": "“não gostei” (estimativa do Return YouTube Dislike)", "it": "«non mi piace» (stima di Return YouTube Dislike)", "uk": "дизлайків (оцінка Return YouTube Dislike)", "ru": "дизлайков (оценка Return YouTube Dislike)"};
  const counts = new Map();   // videoId -> liczba łapek w dół
  const pending = new Set();  // trwające zapytania


  const videoId = () =>
    location.pathname === '/watch' ? new URLSearchParams(location.search).get('v') : null;

  function dislikeButton() {
    return document.querySelector(
      'ytd-watch-metadata dislike-button-view-model button, ' +
      '#top-level-buttons-computed dislike-button-view-model button, ' +
      'ytd-watch-metadata #segmented-dislike-button button'
    );
  }

  function format(n) {
    const lang = document.documentElement.lang || navigator.language || 'pl';
    try {
      return new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits: 1 }).format(n);
    } catch (_) {
      return String(n);
    }
  }

  // YouTube używa dwóch zestawów nazw klas (stary i nowy) – obsługujemy oba.
  const ICON_ONLY = ['ytSpecButtonShapeNextIconButton', 'yt-spec-button-shape-next--icon-button'];
  const ICON_LEAD = ['ytSpecButtonShapeNextIconLeading', 'yt-spec-button-shape-next--icon-leading'];

  function show(btn, vid, n) {
    let el = btn.querySelector('.ytcp-dislike-count');
    if (!el) {
      el = document.createElement('div');
      el.className = 'ytcp-dislike-count ytSpecButtonShapeNextButtonTextContent ' +
                     'ytSpecButtonShapeNextElevatedContent yt-spec-button-shape-next__button-text-content';
      btn.appendChild(el);
    }
    // gdy sam klikniesz łapkę w dół, doliczamy Twój głos
    const pressed = btn.getAttribute('aria-pressed') === 'true';
    const text = format(n + (pressed ? 1 : 0));
    if (el.textContent !== text) el.textContent = text;
    el.dataset.vid = vid;
    btn.classList.remove(...ICON_ONLY);
    btn.classList.add(...ICON_LEAD);
    btn.title = n.toLocaleString(document.documentElement.lang || undefined) + ' ' + (DL_WORDS[uiLang] || DL_WORDS.en);
  }

  function clear() {
    document.querySelectorAll('.ytcp-dislike-count').forEach((el) => {
      const btn = el.closest('button');
      el.remove();
      if (btn) {
        btn.classList.remove(...ICON_LEAD);
        btn.classList.add(...ICON_ONLY);
        btn.title = '';
      }
    });
  }

  function load(vid) {
    if (counts.has(vid) || pending.has(vid)) return;
    pending.add(vid);
    chrome.runtime.sendMessage({ type: 'ytcp-dislikes', videoId: vid }, (res) => {
      pending.delete(vid);
      if (chrome.runtime.lastError || !res?.ok || typeof res.data?.dislikes !== 'number') return;
      counts.set(vid, res.data.dislikes);
      tick();
    });
  }

  function tick() {
    const vid = videoId();
    if (!enabled || !vid) { clear(); return; }
    const btn = dislikeButton();
    // stara liczba z poprzedniego filmu – usuń, zanim przyjdzie nowa
    const old = btn?.querySelector('.ytcp-dislike-count');
    if (old && old.dataset.vid !== vid) clear();
    if (!counts.has(vid)) { load(vid); return; }
    if (btn) show(btn, vid, counts.get(vid));
  }

  window.addEventListener('yt-navigate-finish', () => setTimeout(tick, 50));
  document.addEventListener('click', () => setTimeout(tick, 50), true);
  setInterval(tick, 1000);

  // --- kolory łapek ---
  const COLOR_DEFAULTS = { likeColors: false, likeColor: '#2ba640', dislikeColor: '#ff4e45' };
  function applyColors(c) {
    const root = document.documentElement;
    root.toggleAttribute('ytcp-colors', !!c.likeColors);
    root.style.setProperty('--ytcp-like-color', c.likeColor);
    root.style.setProperty('--ytcp-dislike-color', c.dislikeColor);
  }

  function loadAll() {
    chrome.storage.sync.get({ showDislikes: false, uiLang: 'auto', ...COLOR_DEFAULTS }, (s) => {
      enabled = s.showDislikes;
      const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
      uiLang = s.uiLang && s.uiLang !== 'auto' ? s.uiLang : (DL_WORDS[nav] ? nav : 'en');
      applyColors(s);
      tick();
    });
  }
  loadAll();
  chrome.storage.onChanged.addListener((_ch, area) => { if (area === 'sync') loadAll(); });
})();
