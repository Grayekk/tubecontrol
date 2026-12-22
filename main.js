// Działa w świecie strony (MAIN), żeby mieć dostęp do API odtwarzacza YouTube.
(() => {
  'use strict';

  // Firefox po przeładowaniu wtyczki wstrzykuje skrypty także do już otwartych kart,
  // a poprzednia kopia nadal w nich działa – druga dublowałaby przyciski i obsługę zdarzeń.
  if (window.__tubecontrol) return;
  Object.defineProperty(window, '__tubecontrol', { value: true });

  const DEFAULTS = {
    speed: 1.5,
    speedEnabled: false,
    blockAutoplay: false,
    blockScope: 'newtab',
    theater: false,
    bigTheater: false,
    mastheadMode: 'scroll',
    playerButton: false,
    scrollMode: 'off',
    miniSize: 480,
    channelSpeeds: {},
    quality: 'auto',
    hideShortsHome: false,
    hideShortsSearch: false,
    hideShortsWatch: false,
    hideShortsMenu: false,
    hideComments: false,
    hideRelated: false,
    hideEndCards: false,
    miniPos: 'tr',
    startDim: false,
    startDimLevel: 40,
    gridHomeVideos: 0,
    gridHomeShorts: 0,
    gridChannelVideos: 0,
    gridChannelShorts: 0,
    hideGames: false,
    gridHomeGames: 0,
    pauseOnHide: false,
    resumeOnReturn: false,
    pauseOnBlur: false,
    singlePlayback: false,
    newVideoMode: 'play',
    commentsNewest: false,
    exactDate: false,
    exactDateFormat: 'datetime',
    blockedChannels: {},
    blockedWords: [],
    hideChat: false,
    hideMerch: false,
    hideChips: false,
    hideBtnShare: false,
    hideBtnSave: false,
    hideBtnClip: false,
    hideBtnDownload: false,
    hideBtnThanks: false,
    hideBtnHype: false,
    themeEnabled: false,
    colors: {},
    themeBg: '#000000',
    themeSurface: '#161616',
    themeText: '#f1f1f1',
    themeAccent: '#ff0033',
    liveLayout: false,
    liveMode: 'normal',
    liveChatDefault: 'top',
    liveChatWidth: 340,
    liveChatSide: 'right',
    liveHideMasthead: false,
    uiLang: 'auto',
    showDislikes: false
  };
  // Ile sekund po zakończeniu filmu nowy film liczy się jako „z autoodtwarzania".
  const AUTOPLAY_WINDOW_MS = 25000;
  // Ile ms po kliknięciu/klawiszu w odtwarzaczu start liczy się jako ręczny.
  const USER_INTENT_MS = 1500;

  const root = document.documentElement;
  let S = { ...DEFAULTS };

  // --- stan ---
  let lastEndedAt = 0;      // kiedy skończył się poprzedni film
  let userIntentAt = 0;     // ostatnia interakcja użytkownika z odtwarzaczem
  let decidedFor = null;    // dla jakiego ID filmu podjęto decyzję o blokadzie
  let blocked = false;      // czy aktualny film ma być wstrzymany
  let speedFor = null;      // dla jakiego ID ustawiono już prędkość
  let speedSetAt = 0;
  let theaterFor = null;    // dla jakiego ID wymuszono już tryb kinowy
  let theaterTries = 0;

  // --- ustawienia ---
  function loadSettings() {
    try {
      const raw = root.getAttribute('data-ytcp-settings');
      if (raw) S = { ...DEFAULTS, ...JSON.parse(raw) };
    } catch (_) { /* zostają domyślne */ }
    // ukrywanie elementów strony – sterowane atrybutami na <html> (reguły w styles.css)
    const flags = {
      'ytcp-hs-home': S.hideShortsHome, 'ytcp-hs-search': S.hideShortsSearch,
      'ytcp-hs-watch': S.hideShortsWatch, 'ytcp-hs-menu': S.hideShortsMenu,
      'ytcp-hide-comments': S.hideComments, 'ytcp-hide-related': S.hideRelated,
      'ytcp-hide-endcards': S.hideEndCards, 'ytcp-hide-games': S.hideGames,
      'ytcp-hide-chat': S.hideChat, 'ytcp-hide-merch': S.hideMerch, 'ytcp-hide-chips': S.hideChips,
      'ytcp-hb-share': S.hideBtnShare, 'ytcp-hb-save': S.hideBtnSave, 'ytcp-hb-clip': S.hideBtnClip,
      'ytcp-hb-download': S.hideBtnDownload, 'ytcp-hb-thanks': S.hideBtnThanks, 'ytcp-hb-hype': S.hideBtnHype
    };
    for (const [a, on] of Object.entries(flags)) root.toggleAttribute(a, !!on);
    // własne kolory YouTube – każdy element osobno; brak koloru = jak YouTube
    const COLOR_KEYS = ['bg', 'surface', 'text', 'text2', 'link', 'divider', 'masthead', 'logoBg', 'logoPlay',
      'logoText', 'searchBg', 'searchText', 'icons', 'guideBg', 'guideActive', 'chipBg', 'chipText',
      'chipActiveBg', 'chipActiveText', 'subBg', 'subText', 'progress', 'scrubber', 'buffer', 'controls',
      'volume', 'thumbProgress'];
    // zgodność z v3.0 (4 ogólne kolory)
    const legacy = (!S.colors || !Object.keys(S.colors).length) && S.themeBg
      ? { bg: S.themeBg, surface: S.themeSurface, text: S.themeText, progress: S.themeAccent, thumbProgress: S.themeAccent }
      : {};
    const colors = { ...legacy, ...(S.colors || {}) };
    for (const k of COLOR_KEYS) {
      const v = colors[k];
      const on = !!S.themeEnabled && /^#[0-9a-f]{6}$/i.test(v || '');
      root.toggleAttribute('ytcp-c-' + k, on);
      if (on) root.style.setProperty('--ytcp-c-' + k, v); else root.style.removeProperty('--ytcp-c-' + k);
    }
    const lvl = Math.min(90, Math.max(0, Number(S.startDimLevel) || 0));
    root.style.setProperty('--ytcp-dim', String(lvl / 100));
    const dimEl = document.getElementById('ytcp-dim');
    const startEl = document.getElementById('ytcp-start');
    if (dimEl) dimEl.toggleAttribute('hidden', !S.startDim || !startEl || startEl.hidden);
    // układ siatki: liczba kafelków w rzędzie (0 = jak YouTube)
    const grids = { 'ytcp-g-hv': S.gridHomeVideos, 'ytcp-g-hs': S.gridHomeShorts,
                    'ytcp-g-cv': S.gridChannelVideos, 'ytcp-g-cs': S.gridChannelShorts,
                    'ytcp-g-hg': S.gridHomeGames };
    for (const [a, n] of Object.entries(grids)) {
      const k = Math.round(Number(n) || 0);
      if (k > 0) { root.setAttribute(a, ''); root.style.setProperty('--' + a, String(k)); }
      else { root.removeAttribute(a); root.style.removeProperty('--' + a); }
    }
    root.setAttribute('ytcp-mini-pos', ['tr', 'tl', 'br', 'bl'].includes(S.miniPos) ? S.miniPos : 'tr');
    if (S.theater) {
      // YouTube czyta to ciasteczko przy ładowaniu strony -> od razu tryb kinowy
      document.cookie = 'wide=1; domain=.youtube.com; path=/; max-age=31536000; SameSite=Lax';
    }
  }
  loadSettings();
  window.addEventListener('ytcp-settings', () => {
    const oldSpeed = S.speed;
    const oldSpeedOn = S.speedEnabled;
    const oldRules = JSON.stringify(S.channelSpeeds || {});
    const oldQuality = S.quality;
    loadSettings();
    if (S.quality !== oldQuality) qualityFor = null;
    theaterFor = null;
    theaterTries = 0;
    liveSig = 'x';
    restoreAncestors(); miniHost = null; miniActive = false; // przelicz miniodtwarzacz z nowymi ustawieniami
    document.querySelectorAll('[ytcp-mini-on]').forEach((n) => n.removeAttribute('ytcp-mini-on'));
    if (S.speed !== oldSpeed || S.speedEnabled !== oldSpeedOn ||
        JSON.stringify(S.channelSpeeds || {}) !== oldRules) {
      speedFor = null;
      const v = mainVideo();
      if (v && !isAd()) applySpeed(v);
    }
    tick();
  });


  // ===== Tłumaczenia tekstów wstawianych na YouTube =====
  const UI_LANGS = ['pl', 'en', 'de', 'es', 'fr', 'pt', 'it', 'uk', 'ru'];
  const UI_LOCALES = { pl: 'pl-PL', en: 'en-GB', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', pt: 'pt-BR', it: 'it-IT', uk: 'uk-UA', ru: 'ru-RU' };
  const UI_DICT = {"en": {"Odtwórz": "Play", "Ustaw film na cały ekran": "Bring the video back to full screen", "Film": "Video", "Pauza / odtwarzaj": "Pause / play", "Wróć do filmu": "Back to the video", "Zamknij podgląd": "Close preview", "Włącz układ jak na Twitchu": "Turn on Twitch-style layout", "Wyłącz układ jak na Twitchu": "Turn off Twitch-style layout", "Tryb zwykły (jak na Twitchu)": "Normal mode (like Twitch)", "Tryb teatru (jak na Twitchu)": "Theater mode (like Twitch)", "Pokaż czat": "Show chat", "Zwiń czat": "Collapse chat", "Dokładna data publikacji (TubeControl)": "Exact upload date (TubeControl)"}, "de": {"Odtwórz": "Abspielen", "Ustaw film na cały ekran": "Video wieder bildschirmfüllend", "Film": "Video", "Pauza / odtwarzaj": "Pause / Wiedergabe", "Wróć do filmu": "Zurück zum Video", "Zamknij podgląd": "Vorschau schließen", "Włącz układ jak na Twitchu": "Twitch-Layout einschalten", "Wyłącz układ jak na Twitchu": "Twitch-Layout ausschalten", "Dokładna data publikacji (TubeControl)": "Genaues Veröffentlichungsdatum (TubeControl)", "Tryb zwykły (jak na Twitchu)": "Normaler Modus (wie Twitch)", "Tryb teatru (jak na Twitchu)": "Kinomodus (wie Twitch)", "Pokaż czat": "Chat anzeigen", "Zwiń czat": "Chat einklappen"}, "es": {"Odtwórz": "Reproducir", "Ustaw film na cały ekran": "Volver a poner el vídeo en grande", "Film": "Vídeo", "Pauza / odtwarzaj": "Pausa / reproducir", "Wróć do filmu": "Volver al vídeo", "Zamknij podgląd": "Cerrar vista previa", "Włącz układ jak na Twitchu": "Activar diseño estilo Twitch", "Wyłącz układ jak na Twitchu": "Desactivar diseño estilo Twitch", "Dokładna data publikacji (TubeControl)": "Fecha exacta de publicación (TubeControl)", "Tryb zwykły (jak na Twitchu)": "Modo normal (como Twitch)", "Tryb teatru (jak na Twitchu)": "Modo cine (como Twitch)", "Pokaż czat": "Mostrar chat", "Zwiń czat": "Contraer chat"}, "fr": {"Odtwórz": "Lire", "Ustaw film na cały ekran": "Remettre la vidéo en grand", "Film": "Vidéo", "Pauza / odtwarzaj": "Pause / lecture", "Wróć do filmu": "Retour à la vidéo", "Zamknij podgląd": "Fermer l'aperçu", "Włącz układ jak na Twitchu": "Activer la disposition façon Twitch", "Wyłącz układ jak na Twitchu": "Désactiver la disposition façon Twitch", "Dokładna data publikacji (TubeControl)": "Date exacte de publication (TubeControl)", "Tryb zwykły (jak na Twitchu)": "Mode normal (comme Twitch)", "Tryb teatru (jak na Twitchu)": "Mode cinéma (comme Twitch)", "Pokaż czat": "Afficher le chat", "Zwiń czat": "Réduire le chat"}, "pt": {"Odtwórz": "Reproduzir", "Ustaw film na cały ekran": "Voltar o vídeo para a tela toda", "Film": "Vídeo", "Pauza / odtwarzaj": "Pausar / reproduzir", "Wróć do filmu": "Voltar ao vídeo", "Zamknij podgląd": "Fechar prévia", "Włącz układ jak na Twitchu": "Ativar layout estilo Twitch", "Wyłącz układ jak na Twitchu": "Desativar layout estilo Twitch", "Dokładna data publikacji (TubeControl)": "Data exata de publicação (TubeControl)", "Tryb zwykły (jak na Twitchu)": "Modo normal (como na Twitch)", "Tryb teatru (jak na Twitchu)": "Modo teatro (como na Twitch)", "Pokaż czat": "Mostrar chat", "Zwiń czat": "Recolher chat"}, "it": {"Odtwórz": "Riproduci", "Ustaw film na cały ekran": "Riporta il video a tutto schermo", "Film": "Video", "Pauza / odtwarzaj": "Pausa / riproduci", "Wróć do filmu": "Torna al video", "Zamknij podgląd": "Chiudi anteprima", "Włącz układ jak na Twitchu": "Attiva layout stile Twitch", "Wyłącz układ jak na Twitchu": "Disattiva layout stile Twitch", "Dokładna data publikacji (TubeControl)": "Data esatta di pubblicazione (TubeControl)", "Tryb zwykły (jak na Twitchu)": "Modalità normale (come Twitch)", "Tryb teatru (jak na Twitchu)": "Modalità cinema (come Twitch)", "Pokaż czat": "Mostra chat", "Zwiń czat": "Comprimi chat"}, "uk": {"Odtwórz": "Відтворити", "Ustaw film na cały ekran": "Повернути відео на весь екран", "Film": "Відео", "Pauza / odtwarzaj": "Пауза / відтворення", "Wróć do filmu": "Повернутися до відео", "Zamknij podgląd": "Закрити попередній перегляд", "Włącz układ jak na Twitchu": "Увімкнути макет як на Twitch", "Wyłącz układ jak na Twitchu": "Вимкнути макет як на Twitch", "Dokładna data publikacji (TubeControl)": "Точна дата публікації (TubeControl)", "Tryb zwykły (jak na Twitchu)": "Звичайний режим (як на Twitch)", "Tryb teatru (jak na Twitchu)": "Режим кінотеатру (як на Twitch)", "Pokaż czat": "Показати чат", "Zwiń czat": "Згорнути чат"}, "ru": {"Odtwórz": "Воспроизвести", "Ustaw film na cały ekran": "Вернуть видео на весь экран", "Film": "Видео", "Pauza / odtwarzaj": "Пауза / воспроизведение", "Wróć do filmu": "Вернуться к видео", "Zamknij podgląd": "Закрыть превью", "Włącz układ jak na Twitchu": "Включить макет как на Twitch", "Wyłącz układ jak na Twitchu": "Выключить макет как на Twitch", "Dokładna data publikacji (TubeControl)": "Точная дата публикации (TubeControl)", "Tryb zwykły (jak na Twitchu)": "Обычный режим (как на Twitch)", "Tryb teatru (jak na Twitchu)": "Режим кинотеатра (как на Twitch)", "Pokaż czat": "Показать чат", "Zwiń czat": "Свернуть чат"}};
  function uiLang() {
    if (S.uiLang && S.uiLang !== 'auto' && UI_LANGS.includes(S.uiLang)) return S.uiLang;
    const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return UI_LANGS.includes(nav) ? nav : 'en';
  }
  const tt = (s) => (UI_DICT[uiLang()] && UI_DICT[uiLang()][s]) || s;

  // --- pomocnicze ---
  const isWatch = () => location.pathname === '/watch';
  const videoId = () => (isWatch() ? new URLSearchParams(location.search).get('v') : null);
  const player = () => document.getElementById('movie_player');
  const isAd = () => !!player()?.classList.contains('ad-showing');
  const flexy = () => document.querySelector('ytd-watch-flexy');

  function mainVideo() {
    return document.querySelector('#movie_player video.html5-main-video') ||
           document.querySelector('#movie_player video');
  }
  function isMainVideo(el) {
    return el instanceof HTMLVideoElement && isWatch() && !!el.closest('#movie_player');
  }
  function isTyping(e) {
    const t = e.composedPath ? e.composedPath()[0] : e.target;
    return !!(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '')));
  }

  // --- blokada autostartu ---
  const initialVid = videoId();   // film, z którym karta została otwarta
  let initialConsumed = false;

  function decide(vid) {
    if (vid === decidedFor) return;
    decidedFor = vid;
    speedFor = null;
    const inPlaylist = new URLSearchParams(location.search).has('list');
    const fromAutoplay = Date.now() - lastEndedAt < AUTOPLAY_WINDOW_MS;
    const userStarted = Date.now() - userIntentAt < USER_INTENT_MS;
    // „tylko nowa karta": blokujemy wyłącznie pierwszy film, z którym karta się otworzyła
    const isTabStart = vid === initialVid && !initialConsumed;
    initialConsumed = true;
    const inScope = S.blockScope === 'all' || isTabStart;
    // „jeden film naraz" w trybie „czekaj": gdy w innej karcie coś gra, nowy film nie rusza sam
    const othersBusy = S.singlePlayback && S.newVideoMode === 'wait' &&
                       root.getAttribute('data-ytcp-others') === '1';
    blocked = (S.blockAutoplay && inScope && !inPlaylist && !fromAutoplay && !userStarted) ||
              (othersBusy && !fromAutoplay && !userStarted);
    lastEndedAt = 0;
    if (!blocked) hideStartOverlay();
  }

  function pauseNow(v) {
    const p = player();
    const doPause = () => {
      try { p && typeof p.pauseVideo === 'function' ? p.pauseVideo() : v.pause(); }
      catch (_) { v.pause(); }
    };
    doPause();
    showStartOverlay();
    setTimeout(() => { if (blocked && !v.paused) doPause(); }, 60);
    setTimeout(() => { if (blocked && !v.paused) doPause(); }, 400);
  }

  function markUserIntent(e) {
    if (!e.isTrusted) return;
    userIntentAt = Date.now();
    blocked = false; // użytkownik sam chce odtworzyć
  }

  // --- duży przycisk „Odtwórz" na środku zablokowanego filmu ---
  function startPlayback() {
    userIntentAt = Date.now();
    blocked = false;
    hideStartOverlay();
    const p = player();
    const v = mainVideo();
    try { p.playVideo(); } catch (_) { v?.play(); }
  }
  function showStartOverlay() {
    const p = player();
    if (!p) return;
    let o = document.getElementById('ytcp-start');
    if (!o) {
      o = document.createElement('button');
      o.id = 'ytcp-start';
      o.type = 'button';
      o.title = tt('Odtwórz');
      o.setAttribute('aria-label', tt('Odtwórz'));
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', 'M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z');
      path.setAttribute('fill', 'currentColor');
      svg.appendChild(path);
      const ring = document.createElement('span');
      ring.className = 'ytcp-start-ring';
      ring.appendChild(svg);
      const label = document.createElement('span');
      label.className = 'ytcp-start-label';
      label.textContent = tt('Odtwórz');
      o.append(ring, label);
      o.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); startPlayback(); });
      // nie przepuszczaj kliknięcia do odtwarzacza (YouTube by przełączył pauzę drugi raz)
      ['mousedown', 'mouseup', 'dblclick'].forEach((t) => o.addEventListener(t, (e) => e.stopPropagation()));
    }
    // przyciemnienie samego obrazu (pod paskiem kontrolek, nie blokuje kliknięć)
    let dim = document.getElementById('ytcp-dim');
    if (!dim) {
      dim = document.createElement('div');
      dim.id = 'ytcp-dim';
    }
    if (dim.parentElement !== p) p.appendChild(dim);
    if (o.parentElement !== p) p.appendChild(o);
    o.removeAttribute('hidden');
    dim.toggleAttribute('hidden', !S.startDim);
  }
  function hideStartOverlay() {
    document.getElementById('ytcp-start')?.setAttribute('hidden', '');
    document.getElementById('ytcp-dim')?.setAttribute('hidden', '');
  }

  // Kliknięcie w odtwarzacz = zgoda na odtwarzanie
  window.addEventListener('pointerdown', (e) => {
    const t = e.composedPath ? e.composedPath()[0] : e.target;
    if (t instanceof Element && t.closest('#movie_player')) markUserIntent(e);
  }, true);

  // Klawisze play/pause
  window.addEventListener('keydown', (e) => {
    if (!e.isTrusted || isTyping(e)) return;
    if ([' ', 'k', 'K', 'MediaPlayPause', 'MediaPlay'].includes(e.key)) markUserIntent(e);
  }, true);

  // Ręczne kliknięcie w link do innego filmu -> to NIE jest autoodtwarzanie
  window.addEventListener('click', (e) => {
    if (!e.isTrusted) return;
    const t = e.composedPath ? e.composedPath()[0] : e.target;
    const a = t instanceof Element ? t.closest('a[href*="/watch"]') : null;
    if (a && !a.closest('#movie_player')) lastEndedAt = 0;
  }, true);

  // Zdarzenia mediów nie bąbelkują, ale faza capture na document je łapie
  document.addEventListener('play', (e) => {
    const v = e.target;
    if (!isMainVideo(v)) return;
    const vid = videoId();
    if (!vid) return;
    decide(vid);
    if (blocked) { pauseNow(v); return; }
    if (!isAd()) applySpeed(v);
  }, true);

  document.addEventListener('playing', (e) => {
    const v = e.target;
    if (!isMainVideo(v)) return;
    const vid = videoId();
    if (vid) decide(vid);
    if (blocked) { pauseNow(v); return; }
    hideStartOverlay();
    if (!isAd()) { applySpeed(v); applyQuality(); }
  }, true);

  document.addEventListener('loadedmetadata', (e) => {
    const v = e.target;
    if (!isMainVideo(v) || isAd()) return;
    const vid = videoId();
    if (vid) decide(vid);
    applySpeed(v, true);
    applyQuality();
    publishChannel();
  }, true);

  // Przy przejściu na film w tej samej karcie YouTube używa tego samego elementu <video>
  // i nie zawsze wysyła 'play' – pilnujemy więc też samego postępu odtwarzania.
  document.addEventListener('timeupdate', (e) => {
    const v = e.target;
    if (!isMainVideo(v) || v.paused) return;
    const vid = videoId();
    if (!vid) return;
    decide(vid);
    if (blocked) pauseNow(v);
  }, true);

  document.addEventListener('ended', (e) => {
    if (!isMainVideo(e.target) || isAd()) return;
    lastEndedAt = Date.now();
  }, true);

  // YouTube czasem nadpisuje prędkość tuż po starcie – przywróć ją
  document.addEventListener('ratechange', (e) => {
    const v = e.target;
    if (!isMainVideo(v) || isAd()) return;
    const recentlySet = Date.now() - speedSetAt < 2500;
    const userTouched = Date.now() - userIntentAt < USER_INTENT_MS;
    if (lastTarget !== null && recentlySet && !userTouched && Math.abs(v.playbackRate - lastTarget) > 0.001) {
      setRate(v, lastTarget);
    }
  }, true);

  // --- prędkość ---
  function setRate(v, rate) {
    const p = player();
    try {
      const avail = p?.getAvailablePlaybackRates?.() || [];
      if (avail.includes(rate)) p.setPlaybackRate(rate);
    } catch (_) {}
    // dla wartości spoza listy YouTube (np. 1.3 albo 3x) ustaw bezpośrednio
    if (Math.abs(v.playbackRate - rate) > 0.001) v.playbackRate = rate;
  }

  // --- kanał bieżącego filmu (z odtwarzacza, więc zawsze zgodny z filmem) ---
  function currentChannel() {
    const vid = videoId();
    if (!vid) return null;
    try {
      const vd = player()?.getPlayerResponse?.()?.videoDetails;
      if (vd && vd.videoId === vid && vd.channelId) {
        const url = player()?.getPlayerResponse?.()?.microformat?.playerMicroformatRenderer?.ownerProfileUrl || '';
        const m = url.match(/\/(@[^/?#]+)/);
        return { id: vd.channelId, name: vd.author || vd.channelId, handle: m ? decodeURIComponent(m[1]) : '' };
      }
    } catch (_) {}
    return null;
  }
  // udostępnij kanał okienku wtyczki (czyta go bridge.js)
  function publishChannel() {
    const ch = currentChannel();
    const val = ch ? JSON.stringify(ch) : '';
    if (root.getAttribute('data-ytcp-channel') !== val) root.setAttribute('data-ytcp-channel', val);
  }

  // Jaka prędkość ma obowiązywać: najpierw reguła kanału, potem domyślna.
  // undefined = jeszcze nie wiadomo (dane kanału się ładują), null = nie ruszaj.
  let lastTarget = null;
  function targetSpeed() {
    const rules = S.channelSpeeds || {};
    const hasRules = Object.keys(rules).length > 0;
    const ch = currentChannel();
    if (hasRules && !ch) return undefined;
    if (ch) {
      if (rules[ch.id]) return Number(rules[ch.id].speed);
      // reguły dodane ręcznie: po @nazwie albo nazwie kanału
      const low = (x) => (x || '').toLocaleLowerCase('pl').trim();
      const hit = Object.values(rules).find((r) =>
        (r.handle && ch.handle && low(r.handle) === low(ch.handle)) ||
        (r.manual && r.name && low(r.name) === low(ch.name)));
      if (hit) return Number(hit.speed);
    }
    return S.speedEnabled ? S.speed : null;
  }

  function applySpeed(v, soft = false) {
    const vid = videoId();
    if (!vid || speedFor === vid) return;
    const t = targetSpeed();
    if (t === undefined) return;               // spróbujemy ponownie za chwilę
    if (t === null) { speedFor = vid; lastTarget = null; return; }
    setRate(v, t);
    lastTarget = t;
    speedSetAt = Date.now();
    if (!soft) speedFor = vid; // po 'playing' uznajemy, że ustawione na dobre
  }

  // --- domyślna jakość ---
  const QUALITY_ORDER = ['highres', 'hd2160', 'hd1440', 'hd1080', 'hd720', 'large', 'medium', 'small', 'tiny'];
  const QUALITY_MAP = { '4320': 'highres', '2160': 'hd2160', '1440': 'hd1440', '1080': 'hd1080',
                        '720': 'hd720', '480': 'large', '360': 'medium' };
  let qualityFor = null;
  function applyQuality() {
    if (!S.quality || S.quality === 'auto' || isAd()) return;
    const vid = videoId();
    if (!vid || qualityFor === vid) return;
    const p = player();
    let levels = [];
    try { levels = (p?.getAvailableQualityLevels?.() || []).filter((q) => q !== 'auto'); } catch (_) {}
    if (!levels.length) return;                 // lista jeszcze pusta – ponowimy w tick()
    let pick;
    if (S.quality === 'highest') {
      pick = QUALITY_ORDER.find((q) => levels.includes(q)) || levels[0];
    } else {
      const want = QUALITY_MAP[S.quality];
      // wybrana albo najbliższa niższa dostępna
      pick = QUALITY_ORDER.slice(QUALITY_ORDER.indexOf(want)).find((q) => levels.includes(q)) ||
             levels[levels.length - 1];
    }
    try {
      p.setPlaybackQualityRange?.(pick, pick);
      p.setPlaybackQuality?.(pick);
    } catch (_) {}
    qualityFor = vid;
  }

  // --- nawigacja SPA YouTube ---
  let playingBeforeNav = null; // ID filmu, który grał w chwili rozpoczęcia nawigacji
  function currentPlayerVid() {
    try { return player()?.getVideoData?.()?.video_id || null; } catch (_) { return null; }
  }
  window.addEventListener('yt-navigate-start', () => {
    const v = mainVideo();
    playingBeforeNav = v && !v.paused && !v.ended ? currentPlayerVid() : null;
    decidedFor = null;
    qualityFor = null;
    commentsFor = null;
    commentsTries = 0;
    theaterFor = null;
    theaterTries = 0;
    hideStartOverlay();
  });

  window.addEventListener('yt-navigate-finish', () => {
    // powrót z miniodtwarzacza: film już gra – nie blokuj go
    const v = mainVideo();
    const vid = videoId();
    // tylko gdy to TEN SAM film, który grał przed nawigacją (np. rozwinięty miniodtwarzacz)
    if (v && vid && !v.paused && !v.ended && decidedFor !== vid && vid === playingBeforeNav) {
      decidedFor = vid;
      blocked = false;
    }
    tick();
  });

  // --- tryb kinowy ---
  function ensureTheater() {
    if (!S.theater || !isWatch()) return;
    if (S.liveLayout && isLivePage()) return; // układ live sam decyduje o trybie YouTube
    const vid = videoId();
    if (!vid || theaterFor === vid) return;
    if (document.fullscreenElement) return;
    const f = flexy();
    if (!f) return;
    if (f.hasAttribute('theater')) { theaterFor = vid; return; }
    const btn = document.querySelector('#movie_player .ytp-size-button');
    if (!btn || btn.offsetParent === null) {
      // wąskie okno – YouTube i tak pokazuje odtwarzacz na pełną szerokość
      if (f.hasAttribute('is-single-column')) theaterFor = vid;
      return;
    }
    if (theaterTries++ > 6) { theaterFor = vid; return; }
    btn.click();
  }

  // --- powiększony tryb kinowy (CSS sterowany atrybutami na <html>) ---
  function updateLayoutFlags() {
    const f = flexy();
    const want = S.bigTheater && isWatch() && !!f && !document.fullscreenElement && !liveOn &&
                 (f.hasAttribute('theater') || f.hasAttribute('full-bleed-player'));
    const had = root.hasAttribute('ytcp-big');
    root.toggleAttribute('ytcp-big', want);
    const mode = S.mastheadMode === 'hover' ? 'hover' : 'scroll';
    const oldMode = root.getAttribute('ytcp-mh');
    if (want) root.setAttribute('ytcp-mh', mode); else root.removeAttribute('ytcp-mh');
    if (want && oldMode && oldMode !== mode) {
      hideFor = null; // przy zmianie trybu ustaw film od nowa
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    }
    if (want !== had) {
      // niech odtwarzacz przeliczy swój rozmiar
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
      setTimeout(() => window.dispatchEvent(new Event('resize')), 300);
      if (want) scheduleHideMasthead();
    }
  }

  // --- przewinięcie strony tak, by pasek był tuż poza ekranem ---
  let hideFor = null;       // dla jakiego filmu już schowano pasek
  let hideUntil = 0;        // do kiedy wolno jeszcze poprawiać przewinięcie

  function cancelHide(e) { if (e.isTrusted) hideUntil = 0; }
  window.addEventListener('wheel', cancelHide, { passive: true, capture: true });
  window.addEventListener('touchmove', cancelHide, { passive: true, capture: true });
  window.addEventListener('keydown', (e) => {
    if (!isTyping(e) && ['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'].includes(e.key)) cancelHide(e);
  }, true);

  // Pozycja przewinięcia, przy której film wypełnia ekran
  function playerTarget() {
    const f = flexy();
    if (!f) return null;
    const big = f.hasAttribute('theater') || f.hasAttribute('full-bleed-player');
    return big ? document.getElementById('full-bleed-container')
               : (document.getElementById('player') || document.getElementById('movie_player'));
  }
  function playerScrollTop() {
    const el = playerTarget();
    if (!el) return null;
    let top = el.getBoundingClientRect().top + window.scrollY;
    // w zwykłym widoku (nie powiększonym) zostaw miejsce na przyklejony pasek
    if (!root.hasAttribute('ytcp-big')) {
      top -= document.getElementById('masthead-container')?.offsetHeight || 56;
    }
    return Math.max(0, Math.round(top));
  }

  function hideMasthead() {
    if (liveOn || !root.hasAttribute('ytcp-big') || Date.now() > hideUntil) return;
    if (root.getAttribute('ytcp-mh') === 'hover') return; // pasek wysuwany – nic do przewijania
    const mh = document.getElementById('masthead-container')?.offsetHeight || 56;
    if (Math.abs(window.scrollY - mh) > 1 && window.scrollY < mh) {
      window.scrollTo({ top: mh, behavior: 'instant' });
    }
  }

  // --- przycisk „wycentruj film" ---
  // YouTube wymusza Trusted Types – innerHTML jest zablokowane, więc ikonę
  // budujemy przez createElementNS.
  const ICON_PATH = 'M3 5a2 2 0 0 1 2-2h4v2H5v4H3V5zm16-2a2 2 0 0 1 2 2v4h-2V5h-4V3h4zM3 15h2v4h4v2H5a2 2 0 0 1-2-2v-4zm16 0h2v4a2 2 0 0 1-2 2h-4v-2h4v-4zM10 8.5v7l6-3.5-6-3.5z';
  function makeIcon(size) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    svg.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('fill', 'currentColor');
    p.setAttribute('d', ICON_PATH);
    svg.appendChild(p);
    return svg;
  }

  function scrollToPlayer() {
    const top = playerScrollTop();
    if (top !== null) window.scrollTo({ top, behavior: 'smooth' });
  }

  let centerBtn = null;
  function makeCenterBtn() {
    if (centerBtn || !document.body) return centerBtn;
    centerBtn = document.createElement('button');
    centerBtn.id = 'ytcp-center-btn';
    centerBtn.type = 'button';
    centerBtn.title = tt('Ustaw film na cały ekran');
    centerBtn.appendChild(makeIcon(22));
    const label = document.createElement('span');
    label.textContent = tt('Film');
    centerBtn.appendChild(label);
    centerBtn.addEventListener('click', scrollToPlayer);
    document.body.appendChild(centerBtn);
    return centerBtn;
  }

  // --- przycisk na pasku odtwarzacza (obok ustawień / trybu kinowego) ---
  function ensurePlayerBtn() {
    const existing = document.getElementById('ytcp-player-btn');
    if (!S.playerButton || !isWatch() || document.documentElement.hasAttribute('ytcp-live')) { existing?.remove(); return; }
    const sizeBtn = document.querySelector('#movie_player .ytp-size-button') || document.querySelector('.ytp-right-controls .ytp-size-button');
    const right = sizeBtn?.parentElement || document.querySelector('#movie_player .ytp-right-controls') || document.querySelector('.ytp-right-controls');
    if (!right) return;
    if (existing && existing.parentElement === right) return;
    existing?.remove();
    const b = document.createElement('button');
    b.id = 'ytcp-player-btn';
    b.type = 'button';
    b.className = 'ytp-button';
    b.title = tt('Ustaw film na cały ekran');
    b.setAttribute('aria-label', tt('Ustaw film na cały ekran'));
    b.appendChild(makeIcon(24));
    b.addEventListener('click', (e) => { e.stopPropagation(); scrollToPlayer(); });
    if (sizeBtn) right.insertBefore(b, sizeBtn); else right.prepend(b);
  }
  function updateCenterBtn() {
    const show = (() => {
      if (S.scrollMode !== 'button' || !isWatch() || document.documentElement.hasAttribute('ytcp-live') || document.fullscreenElement) return false;
      const top = playerScrollTop();
      return top !== null && Math.abs(window.scrollY - top) > 80;
    })();
    // gdy widać miniodtwarzacz, ma on własny przycisk powrotu
    const finalShow = show && !miniActive;
    if (finalShow) makeCenterBtn();
    if (centerBtn) centerBtn.toggleAttribute('data-show', finalShow);
  }

  // --- miniodtwarzacz przy przewijaniu ---
  let miniActive = false;
  let miniDismissed = false; // zamknięty krzyżykiem – wróci po przewinięciu do filmu
  let miniHost = null;       // element YouTube, który przypinamy w rogu
  let miniBar = null;
  let miniPlayBtn = null;

  const PLAY_D = 'M8 5v14l11-7z';
  const PAUSE_D = 'M6 5h4v14H6zm8 0h4v14h-4z';
  function iconBtn(d, title, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.title = title;
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('fill', 'currentColor');
    p.setAttribute('d', d);
    svg.appendChild(p);
    b.appendChild(svg);
    b.addEventListener('click', (e) => { e.stopPropagation(); onClick(b); });
    return b;
  }
  function makeMiniBar() {
    if (miniBar || !document.body) return miniBar;
    miniBar = document.createElement('div');
    miniBar.id = 'ytcp-mini-bar';
    miniPlayBtn = iconBtn(PAUSE_D, tt('Pauza / odtwarzaj'), () => {
      const p = player();
      const v = mainVideo();
      if (!v) return;
      userIntentAt = Date.now();
      blocked = false;
      try { v.paused ? p.playVideo() : p.pauseVideo(); }
      catch (_) { v.paused ? v.play() : v.pause(); }
    });
    const back = iconBtn(ICON_PATH, tt('Wróć do filmu'), scrollToPlayer);
    const close = iconBtn('M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7l-1.4-1.4L9.2 12 2.9 5.7l1.4-1.4 6.3 6.3 6.3-6.3z',
      tt('Zamknij podgląd'), () => { miniDismissed = true; updateMini(); });
    const title = document.createElement('span');
    title.className = 'ytcp-mini-title';
    miniBar.append(miniPlayBtn, title, back, close);
    document.body.appendChild(miniBar);
    return miniBar;
  }
  function setPlayIcon() {
    if (!miniPlayBtn) return;
    const v = mainVideo();
    miniPlayBtn.querySelector('path').setAttribute('d', v && !v.paused ? PAUSE_D : PLAY_D);
  }
  ['play', 'pause', 'playing'].forEach((t) =>
    document.addEventListener(t, (e) => { if (isMainVideo(e.target)) setPlayIcon(); }, true));

  // Element z position:fixed „przykleja się" do ekranu tylko wtedy, gdy żaden
  // z jego przodków nie ma transform / filter / contain / will-change itp.
  // Inaczej przykleja się do tego przodka i ucieka razem ze stroną.
  // Do tego przodkowie muszą być nad komentarzami (z-index), żeby okienka nie zasłaniały.
  let patched = []; // [element, właściwość, stara wartość, stary priorytet] – miniodtwarzacz
  let livePatched = []; // to samo dla układu live
  let patchList = patched;
  let patchZ = '2150'; // na jaką warstwę podnosić przodków (null = nie podnosić)
  function patch(el, prop, val) {
    patchList.push([el, prop, el.style.getPropertyValue(prop), el.style.getPropertyPriority(prop)]);
    el.style.setProperty(prop, val, 'important');
  }
  function unclipAncestors(host) {
    restoreAncestors();
    patchList = patched;
    unclipFrom(host);
  }
  function unclipFrom(host) {
    const stopAt = document.querySelector('ytd-app') || document.body;
    for (let el = host.parentElement; el && el !== document.documentElement; el = el.parentElement) {
      const cs = getComputedStyle(el);
      if (cs.transform !== 'none') patch(el, 'transform', 'none');
      if (cs.translate && cs.translate !== 'none') patch(el, 'translate', 'none');
      if (cs.scale && cs.scale !== 'none') patch(el, 'scale', 'none');
      if (cs.rotate && cs.rotate !== 'none') patch(el, 'rotate', 'none');
      if (cs.filter !== 'none') patch(el, 'filter', 'none');
      if (cs.backdropFilter && cs.backdropFilter !== 'none') patch(el, 'backdrop-filter', 'none');
      if (cs.perspective !== 'none') patch(el, 'perspective', 'none');
      if (/transform|filter|perspective/.test(cs.willChange)) patch(el, 'will-change', 'auto');
      if (/paint|layout|strict|content/.test(cs.contain)) patch(el, 'contain', 'none');
      if (cs.containerType && cs.containerType !== 'normal') patch(el, 'container-type', 'normal');
      if (cs.contentVisibility && cs.contentVisibility !== 'visible') patch(el, 'content-visibility', 'visible');
      // podnieś warstwę nad resztę strony (tylko elementy pozycjonowane tworzą warstwy)
      if (patchZ && cs.position !== 'static') patch(el, 'z-index', patchZ);
      if (el === stopAt) break;
    }
  }
  function restoreList(list) {
    for (const [el, prop, old, prio] of list.reverse()) {
      if (old) el.style.setProperty(prop, old, prio); else el.style.removeProperty(prop);
    }
    list.length = 0;
  }
  function restoreAncestors() { restoreList(patched); }

  // ===== Układ transmisji na żywo jak na Twitchu =====
  // „zwykły”: górny pasek, odtwarzacz na górze (przewija się), pod nim opis i proponowane w siatce,
  //            czat przypięty na stałe po prawej.
  // „teatr”:   odtwarzacz na całą wysokość ekranu, czat obok, strona się nie przewija.
  let liveOn = false, liveHost = null, liveChat = null, liveSig = '';
  let liveFor = null;
  let liveTheaterOverride = null; // przełącznik na pasku odtwarzacza (na czas sesji)
  let liveChatHidden = false;      // czat zwinięty przyciskiem (pamiętane w tej karcie)
  try {
    const t = sessionStorage.getItem('tc-live-theater');
    if (t !== null) liveTheaterOverride = t === '1';
    liveChatHidden = sessionStorage.getItem('tc-live-chat-hidden') === '1';
  } catch (_) {}
  let liveUserOff = false; // zgodność wstecz (nieużywane)
  function liveChatEl() { return document.querySelector('ytd-live-chat-frame#chat'); }
  function isLivePage() {
    const f = flexy();
    const chat = liveChatEl();
    return isWatch() && !!f && !!chat && (f.hasAttribute('should-stamp-chat') ||
      f.hasAttribute('live-chat-present') || f.hasAttribute('live-chat-present-and-expanded'));
  }
  const liveTheater = () => (liveTheaterOverride !== null ? liveTheaterOverride : S.liveMode === 'theater');
  const mastheadH = () => {
    const m = document.getElementById('masthead-container');
    return m ? m.offsetHeight : 56; // ukryty pasek = 0 (nie 56)
  };

  function updateLive() {
    const vid = videoId();
    if (vid !== liveFor) { liveFor = vid; liveChatDone = false; liveChatTries = 0; }
    const want = !!S.liveLayout && isLivePage() && !document.fullscreenElement;
    const theater = liveTheater();
    const host = document.querySelector('ytd-player#ytd-player')?.parentElement || null;
    const chat = liveChatEl();
    const chatExists = !!chat && !S.hideChat;
    const chatShown = chatExists && !liveChatHidden && !chat.hasAttribute('collapsed');
    const w = Math.min(600, Math.max(240, Number(S.liveChatWidth) || 340));
    const sig = [want, theater, chatShown, chatExists, w, S.liveChatSide, S.liveHideMasthead].join('|');
    ensureLiveBtn();
    ensureChatToggle(want && chatExists);
    if (want) { layoutLivePlayer(chatShown ? w : 0, theater); exitYtTheater(); }
    if (want) pickLiveChat();
    if (want === liveOn && host === liveHost && chat === liveChat && sig === liveSig) return;
    liveSig = sig;
    liveHost?.removeAttribute('ytcp-live-player');
    liveChat?.removeAttribute('ytcp-live-chat');
    restoreList(livePatched);
    liveOn = want && !!host;
    liveHost = host;
    liveChat = chat;
    root.toggleAttribute('ytcp-live', liveOn);
    root.toggleAttribute('ytcp-live-theater', liveOn && theater);
    // oba tryby przewijają się w dół do opisu i proponowanych; teatr = film na całą wysokość ekranu
    root.toggleAttribute('ytcp-live-normal', liveOn);
    root.toggleAttribute('ytcp-live-left', liveOn && S.liveChatSide === 'left');
    root.toggleAttribute('ytcp-live-nomh', liveOn && theater && !!S.liveHideMasthead);
    root.toggleAttribute('ytcp-live-chathidden', liveOn && chatExists && !chatShown);
    root.style.setProperty('--ytcp-live-chat-w', (liveOn && chatShown ? w : 0) + 'px');
    if (liveOn) {
      host.setAttribute('ytcp-live-player', '');
      patchList = livePatched;
      // teatr: odtwarzacz i czat nad resztą strony (czat wyżej, żeby nic go nie zasłaniało)
      // zwykły: bez podnoszenia – górny pasek YouTube ma zostać nad odtwarzaczem przy przewijaniu
      patchZ = null;
      unclipFrom(host);
      if (chat && chatShown) {
        chat.setAttribute('ytcp-live-chat', '');
        patchZ = null;
        unclipFrom(chat);
      }
      patchZ = '2150';
      patchList = patched;
      // strona od samej góry
      if (!wasLiveNormal) window.scrollTo({ top: 0, behavior: 'instant' });
      lpW = 0;
      layoutLivePlayer(chatShown ? w : 0, theater);
    }
    wasLiveNormal = liveOn;
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    setTimeout(() => window.dispatchEvent(new Event('resize')), 300);
  }

  let exitTries = 0, exitFor = null;
  function exitYtTheater() {
    const f = flexy();
    if (!f || !f.hasAttribute('theater')) return;
    const vid = videoId();
    if (exitFor !== vid) { exitFor = vid; exitTries = 0; }
    if (exitTries++ > 4) return;
    const btn = document.querySelector('#movie_player .ytp-size-button') || document.querySelector('.ytp-right-controls .ytp-size-button');
    btn?.click();
  }

  // tryb zwykły: rozmiar i położenie odtwarzacza (przewija się razem ze stroną)
  let lpW = 0, lpH = 0;
  let wasLiveNormal = false;
  function layoutLivePlayer(chatW, theater) {
    const avail = Math.max(320, document.documentElement.clientWidth - chatW);
    let h;
    if (theater) {
      h = Math.max(240, window.innerHeight - mastheadH()); // teatr: film na cały ekran, opis po przewinięciu
    } else {
      h = Math.round(avail * 9 / 16);
      const maxH = Math.max(240, window.innerHeight - mastheadH() - 110); // jak na Twitchu: tytuł widać pod filmem
      if (h > maxH) h = maxH;
    }
    if (avail !== lpW || h !== lpH) {
      lpW = avail; lpH = h;
      root.style.setProperty('--ytcp-lp-w', avail + 'px');
      root.style.setProperty('--ytcp-lp-h', h + 'px');
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    }
  }
  window.addEventListener('resize', () => { if (root.hasAttribute('ytcp-live-normal')) { lpW = 0; liveSig = ''; } });

  // domyślny czat: „Najlepsze” (Top chat) albo „Na żywo” (Live chat)
  let liveChatDone = false, liveChatTries = 0;
  function pickLiveChat() {
    if (S.liveChatDefault !== 'live' || liveChatDone) return;
    const frame = document.querySelector('ytd-live-chat-frame#chat iframe#chatframe');
    let doc = null;
    try { doc = frame && frame.contentDocument; } catch (_) { doc = null; }
    if (!doc || !doc.body) return;
    const items = doc.querySelectorAll('yt-live-chat-header-renderer tp-yt-paper-listbox a, #view-selector tp-yt-paper-listbox a');
    if (items.length < 2) return;
    const live = items[1];
    if (live.getAttribute('aria-selected') === 'true' || live.classList.contains('iron-selected')) { liveChatDone = true; return; }
    if (liveChatTries++ > 5) { liveChatDone = true; return; }
    if (liveChatTries > 2) doc.querySelector('yt-live-chat-header-renderer #label, #view-selector #label')?.click();
    live.click();
    live.querySelector('tp-yt-paper-item')?.click();
  }

  function svgIcon(d, size = 24, doc = document) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = doc.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    svg.setAttribute('aria-hidden', 'true');
    const p = doc.createElementNS(NS, 'path');
    p.setAttribute('fill', 'currentColor');
    p.setAttribute('d', d);
    svg.appendChild(p);
    return svg;
  }

  // skrót „T” (tryb kinowy YouTube) jest wyłączony w układzie live – inaczej układ się rozjeżdża
  window.addEventListener('keydown', (e) => {
    if (!liveOn || e.ctrlKey || e.metaKey || e.altKey || isTyping(e)) return;
    if (e.key === 't' || e.key === 'T') { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);

  // przycisk na pasku odtwarzacza: tryb zwykły ⇄ teatr (jak na Twitchu)
  // ikony jak na Twitchu: obrys ekranu z paskiem czatu po prawej; w teatrze pole filmu wypełnione
  const LIVE_ICON_ON = 'M5 4h8v16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM14.5 4H19a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4.5V4z';
  const LIVE_ICON_OFF = 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM5 6v12h7.75V6H5zm9.25 0v12H19V6h-4.75z';
  function ensureLiveBtn() {
    const existing = document.getElementById('ytcp-live-btn');
    if (!S.liveLayout || !isLivePage()) { existing?.remove(); return; }
    const sizeBtn = document.querySelector('#movie_player .ytp-size-button') || document.querySelector('.ytp-right-controls .ytp-size-button');
    const right = sizeBtn?.parentElement || document.querySelector('#movie_player .ytp-right-controls') || document.querySelector('.ytp-right-controls');
    if (!right) return;
    let b = existing;
    if (!b) {
      b = document.createElement('button');
      b.id = 'ytcp-live-btn';
      b.type = 'button';
      b.className = 'ytp-button';
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        liveTheaterOverride = !liveTheater();
        try { sessionStorage.setItem('tc-live-theater', liveTheaterOverride ? '1' : '0'); } catch (_) {}
        liveSig = ''; lpW = 0;
        updateLive();
      });
    }
    const label = tt(liveTheater() ? 'Tryb zwykły (jak na Twitchu)' : 'Tryb teatru (jak na Twitchu)');
    b.title = label;
    b.setAttribute('aria-label', label);
    b.toggleAttribute('data-on', liveTheater());
    const state = liveTheater() ? 'on' : 'off';
    if (b.dataset.icon !== state) {
      b.dataset.icon = state;
      b.textContent = '';
      const ico = svgIcon(state === 'on' ? LIVE_ICON_ON : LIVE_ICON_OFF, 24);
      ico.querySelector('path').setAttribute('fill-rule', 'evenodd');
      b.appendChild(ico);
    }
    if (b.parentElement !== right) { if (sizeBtn) right.insertBefore(b, sizeBtn); else right.prepend(b); }
  }

  // przycisk zwijania czatu (jak „Collapse Chat” na Twitchu) i strzałka do jego przywrócenia
  const CHAT_HIDE_ICON = 'M4 4h2v16H4V4zm4.6 8L14 6.6 15.4 8l-3 3H20v2h-7.6l3 3-1.4 1.4L8.6 12z';
  const CHAT_SHOW_ICON = 'M18 4h2v16h-2V4zm-2.6 8L10 17.4 8.6 16l3-3H4v-2h7.6l-3-3L10 6.6l5.4 5.4z';
  function toggleLiveChat() {
    liveChatHidden = !liveChatHidden;
    try { sessionStorage.setItem('tc-live-chat-hidden', liveChatHidden ? '1' : '0'); } catch (_) {}
    liveSig = ''; lpW = 0;
    updateLive();
  }
  // przycisk w nagłówku czatu (obok „Top chat”) – jak „Collapse Chat” na Twitchu
  function chatHeaderButton(show) {
    const frame = document.querySelector('ytd-live-chat-frame#chat iframe#chatframe');
    let doc = null;
    try { doc = frame && frame.contentDocument; } catch (_) { doc = null; }
    if (!doc || !doc.body) return false;
    let b = doc.getElementById('tc-chat-collapse');
    if (!show) { b?.remove(); return true; }
    const header = doc.querySelector('yt-live-chat-header-renderer');
    if (!header) return false;
    if (!b) {
      b = doc.createElement('button');
      b.id = 'tc-chat-collapse';
      b.type = 'button';
      b.style.cssText = 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;' +
        'margin:0 6px 0 -6px;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;cursor:pointer;';
      b.addEventListener('mouseenter', () => { b.style.background = 'rgba(128,128,128,.25)'; });
      b.addEventListener('mouseleave', () => { b.style.background = 'transparent'; });
      b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); toggleLiveChat(); });
      b.appendChild(svgIcon(S.liveChatSide === 'left' ? CHAT_SHOW_ICON : CHAT_HIDE_ICON, 20, doc));
      header.insertBefore(b, header.firstChild);
    }
    const label = tt('Zwiń czat');
    b.title = label;
    b.setAttribute('aria-label', label);
    return true;
  }
  function ensureChatToggle(show) {
    // gdy czat widać: przycisk w jego nagłówku; gdy schowany: strzałka przy krawędzi ekranu
    const inHeader = show && !liveChatHidden && chatHeaderButton(true);
    if (!show || liveChatHidden) chatHeaderButton(false);
    let b = document.getElementById('ytcp-chat-toggle');
    const floating = show && (liveChatHidden || !inHeader);
    if (!floating) { b?.remove(); return; }
    if (!b) {
      b = document.createElement('button');
      b.id = 'ytcp-chat-toggle';
      b.type = 'button';
      b.addEventListener('click', toggleLiveChat);
      document.body.appendChild(b);
    }
    const hidden = liveChatHidden;
    if (b.dataset.state !== String(hidden)) {
      b.dataset.state = String(hidden);
      b.textContent = '';
      const left = S.liveChatSide === 'left';
      b.appendChild(svgIcon(hidden !== left ? CHAT_SHOW_ICON : CHAT_HIDE_ICON, 20));
    }
    const label = tt(hidden ? 'Pokaż czat' : 'Zwiń czat');
    b.title = label;
    b.setAttribute('aria-label', label);
    b.toggleAttribute('data-hidden', hidden);
  }


  function updateMini() {
    const el = playerTarget();
    let want = false;
    if (S.scrollMode === 'mini' && isWatch() && el && !document.fullscreenElement && !liveOn) {
      const r = el.getBoundingClientRect();
      const outOfView = r.bottom < Math.min(window.innerHeight * 0.35, r.height * 0.5);
      if (!outOfView) miniDismissed = false; // film znów widoczny – reset zamknięcia
      want = outOfView && !miniDismissed;
    }
    const host = document.querySelector('ytd-player#ytd-player')?.parentElement || null;
    if (want === miniActive && host === miniHost) {
      if (want) setPlayIcon();
      return;
    }
    // zdejmij ze starego elementu
    if (miniHost && (miniHost !== host || !want)) miniHost.removeAttribute('ytcp-mini-on');
    restoreAncestors();
    miniActive = want && !!host;
    miniHost = host;
    root.toggleAttribute('ytcp-mini', miniActive);
    root.style.setProperty('--ytcp-mini-w', (S.miniSize || 480) + 'px');
    // w zwykłym widoku pasek YouTube jest przyklejony u góry – okienko pod nim
    const mhVisible = !root.hasAttribute('ytcp-big');
    const mhH = document.getElementById('masthead-container')?.offsetHeight || 56;
    root.style.setProperty('--ytcp-mini-top', (mhVisible ? mhH + 12 : 12) + 'px');
    if (miniActive) {
      host.setAttribute('ytcp-mini-on', '');
      unclipAncestors(host);
      makeMiniBar();
      const t = document.querySelector('ytd-watch-metadata #title h1, h1.ytd-watch-metadata');
      miniBar.querySelector('.ytcp-mini-title').textContent = t ? t.textContent.trim() : '';
      setPlayIcon();
    } else if (host) {
      host.removeAttribute('ytcp-mini-on');
    }
    miniBar?.toggleAttribute('data-show', miniActive);
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    setTimeout(() => window.dispatchEvent(new Event('resize')), 250);
    updateCenterBtn();
  }

  window.addEventListener('scroll', () => { updateMini(); updateCenterBtn(); }, { passive: true });
  window.addEventListener('yt-navigate-start', () => { miniDismissed = false; });

  function scheduleHideMasthead() {
    const vid = videoId();
    if (!vid || hideFor === vid) return;
    hideFor = vid;
    // YouTube potrafi sam przewinąć stronę na górę tuż po załadowaniu,
    // więc poprawiamy pozycję kilka razy przez ~3 s (chyba że sam przewiniesz).
    hideUntil = Date.now() + 3000;
    [0, 100, 300, 600, 1000, 1600, 2400].forEach((t) => setTimeout(hideMasthead, t));
  }

  // ===== Pauza przy zmianie karty / jeden film naraz =====
  function pausePlayer(v) {
    const p = player();
    try { p.pauseVideo(); } catch (_) {}
    // gdy API odtwarzacza jeszcze nie gotowe albo zignorowało polecenie – pauzujemy sam element wideo
    try { if (!v.paused) v.pause(); } catch (_) {}
    setTimeout(() => { try { if (!v.paused) v.pause(); } catch (_) {} }, 60);
  }
  function playPlayer(v) {
    userIntentAt = Date.now();
    blocked = false;
    hideStartOverlay();
    const p = player();
    try { p.playVideo(); } catch (_) { v.play(); }
  }
  let pausedByHide = false;
  let pausedByOther = false;
  // Wykrywanie, że karty nie widać – trzy niezależne sposoby, bo YouTube i Brave
  // potrafią przechwycić albo „udawać” zdarzenie visibilitychange:
  //  1) visibilitychange przechwycone jako pierwsze (faza capture na window),
  //  2) pagehide,
  //  3) strażnik klatek: w niewidocznej karcie przeglądarka nie rysuje klatek animacji.
  // Dodatkowo (opcja): utrata fokusu okna, czyli przejście do innego programu.
  let pageHidden = false, pausedByBlur = false;
  function pauseForAway(byBlur) {
    const v = mainVideo();
    if (!v || v.paused || v.ended || document.pictureInPictureElement) return;
    pausePlayer(v);
    if (byBlur) pausedByBlur = true; else pausedByHide = true;
  }
  function resumeAfterAway() {
    const v = mainVideo();
    const was = pausedByHide || pausedByBlur;
    pausedByHide = false;
    pausedByBlur = false;
    // wznawiamy tylko, jeśli w międzyczasie inna karta nie przejęła odtwarzania
    if (was && S.resumeOnReturn && v && v.paused && !pausedByOther) playPlayer(v);
  }
  function onPageHidden() {
    if (pageHidden) return;
    pageHidden = true;
    if (S.pauseOnHide) pauseForAway(false);
  }
  function onPageVisible() {
    if (!pageHidden) return;
    pageHidden = false;
    if (pausedByHide && !(S.pauseOnBlur && !document.hasFocus())) resumeAfterAway();
  }
  const visCheck = () => {
    if (document.visibilityState === 'hidden' || document.hidden) onPageHidden(); else onPageVisible();
  };
  window.addEventListener('visibilitychange', visCheck, true);
  document.addEventListener('visibilitychange', visCheck, true);
  window.addEventListener('pagehide', onPageHidden, true);
  let lastFrame = performance.now();
  (function frame() { lastFrame = performance.now(); requestAnimationFrame(frame); })();
  setInterval(() => {
    if (performance.now() - lastFrame > 2000) onPageHidden();
    else if (document.visibilityState !== 'hidden') onPageVisible();
  }, 700);

  // przejście do innego programu (okno traci fokus); kliknięcie w czat (ramkę) się nie liczy
  window.addEventListener('blur', () => {
    if (!S.pauseOnHide || !S.pauseOnBlur) return;
    setTimeout(() => {
      if (document.hasFocus()) return;
      const ae = document.activeElement;
      if (ae && ae.tagName === 'IFRAME') return;
      pauseForAway(true);
    }, 150);
  }, true);
  window.addEventListener('focus', () => {
    if (pausedByBlur && !pageHidden) resumeAfterAway();
  }, true);

  // stan odtwarzania tej karty -> bridge.js -> tło wtyczki (do „jeden film naraz")
  function reportState() {
    const v = mainVideo();
    const playing = !!(v && !v.paused && !v.ended);
    const val = playing ? '1' : '0';
    if (root.getAttribute('data-ytcp-playing') !== val) {
      root.setAttribute('data-ytcp-playing', val);
      window.dispatchEvent(new Event('ytcp-state'));
    }
  }
  ['playing', 'pause', 'ended', 'emptied'].forEach((t) =>
    document.addEventListener(t, (e) => {
      if (!(e.target instanceof HTMLVideoElement) || !e.target.closest('#movie_player')) return;
      if (t === 'playing') pausedByOther = false;
      setTimeout(reportState, 0);
    }, true));
  // inna karta zaczęła grać -> zatrzymaj tę
  window.addEventListener('ytcp-remote-pause', () => {
    const v = mainVideo();
    if (v && !v.paused && !v.ended) {
      pausePlayer(v);
      pausedByOther = true;
    }
  });

  // ===== Komentarze od najnowszych =====
  let commentsFor = null;
  let commentsTries = 0;
  function sortComments() {
    if (!S.commentsNewest || !isWatch()) return;
    const vid = videoId();
    if (!vid || commentsFor === vid) return;
    const items = document.querySelectorAll('ytd-comments #sort-menu tp-yt-paper-listbox a');
    if (items.length < 2) return;               // komentarze jeszcze się nie wczytały
    const newest = items[1];
    if (newest.getAttribute('aria-selected') === 'true' || newest.classList.contains('iron-selected')) {
      commentsFor = vid;
      return;
    }
    if (commentsTries++ > 4) { commentsFor = vid; return; }
    if (commentsTries > 2) document.querySelector('ytd-comments #sort-menu #label')?.click();
    newest.click();
    newest.querySelector('tp-yt-paper-item')?.click();
  }

  // ===== Dokładna data publikacji =====
  function exactDateText() {
    const vid = videoId();
    try {
      const pr = player()?.getPlayerResponse?.();
      if (!pr || pr.videoDetails?.videoId !== vid) return null;
      const mf = pr.microformat?.playerMicroformatRenderer || {};
      const raw = mf.publishDate || mf.uploadDate;
      if (!raw) return null;
      const hasTime = /T\d/.test(raw);
      const d = new Date(raw);
      if (isNaN(d)) return null;
      const opt = { day: '2-digit', month: '2-digit', year: 'numeric' };
      if (hasTime && S.exactDateFormat === 'datetime') { opt.hour = '2-digit'; opt.minute = '2-digit'; }
      if (S.exactDateFormat === 'long') { opt.month = 'long'; opt.day = 'numeric'; if (hasTime) { opt.hour = '2-digit'; opt.minute = '2-digit'; } }
      return new Intl.DateTimeFormat(UI_LOCALES[uiLang()], opt).format(d);
    } catch (_) { return null; }
  }
  function showExactDate() {
    const old = document.getElementById('ytcp-date');
    if (!S.exactDate || !isWatch()) { old?.remove(); return; }
    const box = document.querySelector('ytd-watch-metadata ytd-watch-info-text #info-container') ||
                document.querySelector('ytd-watch-metadata #info-container');
    const text = exactDateText();
    if (!box || !text) return;
    let el = old;
    if (!el) {
      el = document.createElement('span');
      el.id = 'ytcp-date';
    }
    el.textContent = text;
    el.title = tt('Dokładna data publikacji (TubeControl)');
    if (el.parentElement !== box) box.appendChild(el);
  }

  // Półka Shorts na głównej wczytuje tylko tyle kafelków, ile YouTube uzna za jeden rząd.
  // Podpowiadamy jej naszą liczbę (jeśli YouTube udostępnia tę właściwość).
  function syncShelves() {
    if (location.pathname !== '/') return;
    const sets = [
      [Math.round(Number(S.gridHomeShorts) || 0), 'ytd-rich-shelf-renderer[is-shorts]'],
      [Math.round(Number(S.gridHomeGames) || 0), 'ytd-rich-shelf-renderer:has(ytd-mini-game-card-view-model)']
    ];
    for (const [n, sel] of sets) {
      if (!n) continue;
      document.querySelectorAll('ytd-browse[page-subtype="home"] ' + sel).forEach((el) => {
        for (const t of [el, el.polymerController, el.inst]) {
          try {
            if (t && typeof t.elementsPerRow === 'number' && t.elementsPerRow !== n) t.elementsPerRow = n;
          } catch (_) {}
        }
      });
    }
  }

  function tick() {
    syncShelves();
    sortComments();
    showExactDate();
    reportState();
    ensureTheater();
    updateLayoutFlags();
    if (root.hasAttribute('ytcp-big')) scheduleHideMasthead();
    hideMasthead();
    updateLive();
    updateMini();
    updateCenterBtn();
    ensurePlayerBtn();
    publishChannel();
    const v = mainVideo();
    if (v && isWatch() && !isAd() && !blocked && !v.paused) {
      applySpeed(v);
      applyQuality();
    }
  }

  setInterval(tick, 500);
  document.addEventListener('fullscreenchange', tick);
})();
