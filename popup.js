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
  showDislikes: false,
  likeColors: false,
  likeColor: '#2ba640',
  dislikeColor: '#ff4e45'
};
// język interfejsu: najpierw z pamięci podręcznej (bez mrugania), potem z ustawień
let cachedLang = 'auto';
try { cachedLang = localStorage.getItem('tc-lang') || 'auto'; } catch (_) {}
const LANG = TC_I18N.effective(cachedLang);
TC_I18N.apply(LANG);
(() => {
  const sel = document.getElementById('uiLang');
  const auto = document.createElement('option');
  auto.value = 'auto';
  auto.textContent = 'Automatycznie (jak przeglądarka)';
  sel.appendChild(auto);
  for (const l of TC_I18N.LANGS) {
    const o = document.createElement('option');
    o.value = l;
    o.textContent = TC_I18N.NAMES[l];
    sel.appendChild(o);
  }
  sel.value = cachedLang;
  // w małym okienku wybór języka jest na dole (w nagłówku brakuje miejsca)
  const shortLabels = () => {
    if (document.body.classList.contains('full')) return;
    document.getElementById('langRow').appendChild(sel);
  };
  sel.addEventListener('change', () => {
    try { localStorage.setItem('tc-lang', sel.value); } catch (_) {}
    chrome.storage.sync.set({ uiLang: sel.value }, () => location.reload());
  });
  setTimeout(shortLabels, 0);
})();
// przykładowe daty w języku interfejsu
(() => {
  const d = new Date(2026, 9, 23, 18, 0);
  const loc = TC_I18N.LOCALES[LANG];
  const fmt = (o) => new Intl.DateTimeFormat(loc, o).format(d);
  const opts = { datetime: { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' },
                 date: { day: '2-digit', month: '2-digit', year: 'numeric' },
                 long: { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' } };
  for (const o of document.querySelectorAll('#exactDateFormat option')) if (opts[o.value]) o.textContent = fmt(opts[o.value]);
})();

// tryb pełnego okna: osobne okno / karta ustawień / import
// (view=popup z manifestu = zawsze małe okienko, niezależnie od szerokości, jaką poda przeglądarka)
const isFull = !/view=popup/.test(location.search) &&
  (/view=full/.test(location.search) || /import/.test(location.hash) || window.innerWidth > 500);
const IS_FIREFOX = chrome.runtime.getURL('').startsWith('moz-extension:');
if (isFull) document.body.classList.add('full');
const PRESETS = [1, 1.25, 1.5, 1.75, 2, 2.5, 3];
const CH_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 3];
let rules = {};
let current = null; // { id, name, handle } kanału z aktywnej karty
let blocked = { channels: {}, words: [] };
let colors = {}; // własne kolory YouTube: { klucz: '#rrggbb' }
const $ = (id) => document.getElementById(id);
const fmt = (n) => (Math.round(n * 100) / 100).toString() + '×';

let savedTimer;
function save(patch) {
  chrome.storage.sync.set(patch, () => {
    $('saved').textContent = 'Zapisano ✓';
    clearTimeout(savedTimer);
    savedTimer = setTimeout(() => ($('saved').textContent = ''), 1200);
  });
}

function showSpeed(v) {
  $('speed').value = v;
  paintRange($('speed'));
  $('speedVal').textContent = fmt(v);
  document.querySelectorAll('#presets button').forEach((b) =>
    b.classList.toggle('on', Math.abs(+b.dataset.v - v) < 0.001));
}

PRESETS.forEach((p) => {
  const b = document.createElement('button');
  b.textContent = fmt(p);
  b.dataset.v = p;
  b.addEventListener('click', () => { showSpeed(p); save({ speed: p }); });
  $('presets').appendChild(b);
});

chrome.storage.sync.get(DEFAULTS, (s) => {
  if (s.uiLang !== cachedLang) {
    try { localStorage.setItem('tc-lang', s.uiLang); } catch (_) {}
    $('uiLang').value = s.uiLang;
    if (TC_I18N.effective(s.uiLang) !== LANG) { location.reload(); return; }
  }
  showSpeed(s.speed);
  for (const k of ['speedEnabled', 'blockAutoplay', 'theater', 'bigTheater', 'playerButton', 'showDislikes', 'likeColors',
                   'hideShortsHome', 'hideShortsSearch', 'hideShortsWatch', 'hideShortsMenu',
                   'hideComments', 'hideRelated', 'hideEndCards', 'startDim', 'hideGames',
                   'pauseOnHide', 'resumeOnReturn', 'pauseOnBlur', 'singlePlayback', 'commentsNewest', 'exactDate',
                   'hideChat', 'hideMerch', 'hideChips', 'hideBtnShare', 'hideBtnSave', 'hideBtnClip',
                   'hideBtnDownload', 'hideBtnThanks', 'hideBtnHype', 'themeEnabled',
                   'liveLayout', 'liveHideMasthead']) {
    $(k).checked = s[k];
    $(k).addEventListener('change', () => {
      save({ [k]: $(k).checked });
      syncSub();
    });
  }
  document.querySelectorAll('input[name=mastheadMode]').forEach((r) => {
    r.checked = r.value === s.mastheadMode;
    r.addEventListener('change', () => { if (r.checked) save({ mastheadMode: r.value }); });
  });
  $('scrollMode').value = s.scrollMode;
  $('scrollMode').addEventListener('change', () => { save({ scrollMode: $('scrollMode').value }); syncSub(); });
  $('blockScope').value = s.blockScope;
  $('blockScope').addEventListener('change', () => { save({ blockScope: $('blockScope').value }); syncSub(); });
  for (const k of ['likeColor', 'dislikeColor']) {
    $(k).value = s[k];
    $(k).addEventListener('input', () => save({ [k]: $(k).value }));
  }
  $('resetColors').addEventListener('click', () => {
    $('likeColor').value = DEFAULTS.likeColor;
    $('dislikeColor').value = DEFAULTS.dislikeColor;
    save({ likeColor: DEFAULTS.likeColor, dislikeColor: DEFAULTS.dislikeColor });
  });
  $('miniSize').value = String(s.miniSize);
  $('miniSize').addEventListener('change', () => save({ miniSize: +$('miniSize').value }));
  document.querySelectorAll('input[name=newVideoMode]').forEach((r) => {
    r.checked = r.value === s.newVideoMode;
    r.addEventListener('change', () => { if (r.checked) save({ newVideoMode: r.value }); });
  });
  colors = (s.colors && Object.keys(s.colors).length) ? { ...s.colors }
    : (s.themeBg && s.themeEnabled ? { bg: s.themeBg, surface: s.themeSurface, text: s.themeText, progress: s.themeAccent, thumbProgress: s.themeAccent } : {});
  renderColors();
  blocked = { channels: s.blockedChannels || {}, words: Array.isArray(s.blockedWords) ? s.blockedWords : [] };
  renderBlacklist();
  $('liveChatWidth').value = s.liveChatWidth;
  $('liveChatWidthVal').textContent = s.liveChatWidth + 'px';
  let lw;
  $('liveChatWidth').addEventListener('input', () => {
    $('liveChatWidthVal').textContent = $('liveChatWidth').value + 'px';
    clearTimeout(lw);
    lw = setTimeout(() => save({ liveChatWidth: +$('liveChatWidth').value }), 150);
  });
  for (const k of ['quality', 'miniPos', 'exactDateFormat', 'liveChatSide', 'liveMode', 'liveChatDefault']) {
    $(k).value = s[k];
    $(k).addEventListener('change', () => save({ [k]: $(k).value }));
  }
  for (const k of ['gridHomeVideos', 'gridHomeShorts', 'gridHomeGames', 'gridChannelVideos', 'gridChannelShorts']) {
    $(k).value = String(s[k]);
    $(k).addEventListener('change', () => save({ [k]: +$(k).value }));
  }
  $('startDimLevel').value = s.startDimLevel;
  $('dimVal').textContent = s.startDimLevel + '%';
  let dimTimer;
  $('startDimLevel').addEventListener('input', () => {
    $('dimVal').textContent = $('startDimLevel').value + '%';
    clearTimeout(dimTimer);
    dimTimer = setTimeout(() => save({ startDimLevel: +$('startDimLevel').value }), 150);
  });
  rules = s.channelSpeeds || {};
  renderChannels();
  syncSub();
});

// ===== Prędkość dla kanałów =====

CH_SPEEDS.forEach((v) => {
  const o = document.createElement('option');
  o.value = v; o.textContent = fmt(v);
  $('chSpeed').appendChild(o);
});

function speedSelect(value, onChange) {
  const s = document.createElement('select');
  for (const v of CH_SPEEDS) {
    const o = document.createElement('option');
    o.value = v; o.textContent = fmt(v);
    s.appendChild(o);
  }
  s.value = String(closest(+value || 1));
  if (onChange) s.addEventListener('change', () => onChange(+s.value));
  return s;
}
function xButton(title, onClick) {
  const x = document.createElement('button');
  x.type = 'button'; x.className = 'x-btn'; x.textContent = '✕'; x.title = title; x.setAttribute('aria-label', title);
  x.addEventListener('click', onClick);
  return x;
}
function saveRules() {
  save({ channelSpeeds: rules });
  renderChannels();
  renderOpenChannels();
}

function renderChannels() {
  const list = $('chList');
  list.textContent = '';
  const label = (r) => r.name || r.handle || '?';
  const entries = Object.entries(rules).sort((a, b) => label(a[1]).localeCompare(label(b[1]), 'pl'));
  if (!entries.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'Brak zapisanych kanałów.';
    list.appendChild(li);
  }
  for (const [id, r] of entries) {
    const li = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = label(r);
    name.title = [r.name, r.handle].filter(Boolean).join(' · ');
    const hd = document.createElement('span');
    hd.className = 'ch-hint';
    hd.textContent = r.manual ? 'ręcznie' : (r.handle && r.handle !== r.name ? r.handle : '');
    const sel = speedSelect(r.speed, (v) => { rules[id].speed = v; saveRules(); });
    li.append(name, hd, sel, xButton('Usuń', () => { delete rules[id]; saveRules(); }));
    list.appendChild(li);
  }
  if (current) {
    const r = rules[current.id];
    $('chSave').textContent = r ? 'Zmień' : 'Zapisz';
    if (r) $('chSpeed').value = String(r.speed);
  }
}

// kanały z otwartych kart YouTube (pełne ustawienia)
let openChannels = [];
function renderOpenChannels() {
  const list = $('chOpenList');
  list.textContent = '';
  if (!openChannels.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'Nie znaleziono otwartych filmów YouTube. Otwórz film w innej karcie i kliknij „Odśwież listę”.';
    list.appendChild(li);
    return;
  }
  for (const ch of openChannels) {
    const li = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = ch.name;
    name.title = [ch.name, ch.handle].filter(Boolean).join(' · ');
    const r = rules[ch.id];
    const sel = speedSelect(r ? r.speed : 1);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn ' + (r ? '' : 'primary') + ' small';
    btn.textContent = r ? 'Zmień' : 'Dodaj';
    btn.addEventListener('click', () => {
      rules[ch.id] = { name: ch.name, handle: ch.handle || '', speed: +sel.value };
      saveRules();
    });
    li.append(name, sel, btn);
    list.appendChild(li);
  }
}
function scanOpenTabs() {
  openChannels = [];
  renderOpenChannels();
  chrome.tabs.query({ url: ['*://www.youtube.com/*'] }, (tabs) => {
    for (const tab of tabs || []) {
      if (tab.id == null) continue;
      chrome.tabs.sendMessage(tab.id, { type: 'ytcp-get-channel' }, (res) => {
        if (chrome.runtime.lastError) return;
        const ch = res && res.channel;
        if (ch && ch.id && !openChannels.some((c) => c.id === ch.id)) {
          openChannels.push(ch);
          renderOpenChannels();
        }
      });
    }
  });
}
if (isFull) scanOpenTabs();
$('chRefresh').addEventListener('click', scanOpenTabs);

CH_SPEEDS.forEach((v) => {
  const o = document.createElement('option');
  o.value = v; o.textContent = fmt(v);
  $('chAddSpeed').appendChild(o);
});
$('chAddSpeed').value = '1.5';
function addChannelSpeedManual() {
  const raw = $('chAddInput').value.trim();
  if (!raw) return;
  const isHandle = raw.startsWith('@');
  rules['manual:' + raw.toLowerCase()] = {
    name: raw, handle: isHandle ? raw : '', speed: +$('chAddSpeed').value, manual: true
  };
  $('chAddInput').value = '';
  saveRules();
}
$('chAddBtn').addEventListener('click', addChannelSpeedManual);
$('chAddInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') addChannelSpeedManual(); });

$('chManage').addEventListener('click', () => {
  if (isFull && window.__showTab) window.__showTab('sec-chan');
  else openFullWindow('#tab=sec-chan');
});

$('chSave').addEventListener('click', () => {
  if (!current) return;
  rules[current.id] = { name: current.name, handle: current.handle || '', speed: +$('chSpeed').value };
  saveRules();
});

function showChannel(ch) {
  current = ch;
  $('chNow').style.display = ch ? '' : 'none';
  $('chActions').style.display = ch ? '' : 'none';
  if (ch) updateBlockBtn();
  $('chHint').style.display = ch ? 'none' : '';
  if (ch) {
    $('chName').textContent = ch.name;
    $('chName').title = ch.name;
    const r = rules[ch.id];
    $('chSpeed').value = String(r ? r.speed : ($('speedEnabled').checked ? closest(+$('speed').value) : 1));
    renderChannels();
  }
}
function closest(v) {
  return CH_SPEEDS.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
}
showChannel(null);
// W małym okienku: aktywna karta tego okna. W pełnym oknie: aktywne karty w zwykłych oknach przeglądarki.
chrome.tabs.query(isFull ? { active: true, windowType: 'normal' } : { active: true, currentWindow: true }, (tabs) => {
  for (const tab of tabs || []) {
    if (tab.id == null) continue;
    chrome.tabs.sendMessage(tab.id, { type: 'ytcp-get-channel' }, (res) => {
      if (chrome.runtime.lastError) return; // to nie jest karta YouTube
      if (res && res.channel && res.channel.id && !current) showChannel(res.channel);
    });
  }
});

// ===== Czarna lista =====
function updateBlockBtn() {
  if (!current) return;
  const on = !!blocked.channels[current.id];
  $('chBlockLabel').textContent = on ? 'Kanał zablokowany – odblokuj' : 'Zablokuj ten kanał';
  $('chBlock').setAttribute('aria-pressed', on ? 'true' : 'false');
}
function saveBlacklist() {
  save({ blockedChannels: blocked.channels, blockedWords: blocked.words });
  renderBlacklist();
  updateBlockBtn();
}
$('chBlock').addEventListener('click', () => {
  if (!current) return;
  if (blocked.channels[current.id]) delete blocked.channels[current.id];
  else blocked.channels[current.id] = { name: current.name, handle: current.handle || '' };
  saveBlacklist();
});
function renderBlacklist() {
  const list = $('blkChList');
  list.textContent = '';
  const entries = Object.entries(blocked.channels).sort((a, b) => (a[1].name || '').localeCompare(b[1].name || '', 'pl'));
  if (!entries.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'Brak zablokowanych kanałów. Najszybciej: otwórz film i w okienku wtyczki kliknij „Zablokuj ten kanał”.';
    list.appendChild(li);
  }
  for (const [id, c] of entries) {
    const li = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = c.name || c.handle || id;
    name.title = [c.name, c.handle].filter(Boolean).join(' · ');
    const hd = document.createElement('span');
    hd.className = 'ch-hint';
    hd.textContent = c.handle && c.handle !== c.name ? c.handle : '';
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'x-btn'; x.textContent = '✕'; x.title = 'Usuń z czarnej listy'; x.setAttribute('aria-label', 'Usuń z czarnej listy');
    x.addEventListener('click', () => { delete blocked.channels[id]; saveBlacklist(); });
    li.append(name, hd, x);
    list.appendChild(li);
  }
  const wl = $('blkWordList');
  wl.textContent = '';
  if (!blocked.words.length) {
    const e = document.createElement('span');
    e.className = 'empty';
    e.textContent = 'Brak słów.';
    wl.appendChild(e);
  }
  blocked.words.forEach((w, i) => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.append(w);
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'x-btn'; x.textContent = '✕';
    x.addEventListener('click', () => { blocked.words.splice(i, 1); saveBlacklist(); });
    chip.appendChild(x);
    wl.appendChild(chip);
  });
}
function addChannelManual() {
  const raw = $('blkChInput').value.trim();
  if (!raw) return;
  const isHandle = raw.startsWith('@');
  const key = 'manual:' + raw.toLowerCase();
  blocked.channels[key] = { name: isHandle ? '' : raw, handle: isHandle ? raw : '' };
  $('blkChInput').value = '';
  saveBlacklist();
}
function addWord() {
  const parts = $('blkWordInput').value.split(',').map((w) => w.trim()).filter(Boolean);
  for (const w of parts) if (!blocked.words.some((x) => x.toLowerCase() === w.toLowerCase())) blocked.words.push(w);
  $('blkWordInput').value = '';
  saveBlacklist();
}
$('blkChAdd').addEventListener('click', addChannelManual);
$('blkChInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') addChannelManual(); });
$('blkWordAdd').addEventListener('click', addWord);
$('blkWordInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') addWord(); });

// ===== Kolory YouTube: każdy element osobno =====
const COLOR_GROUPS = [
  ['Strona', [
    ['bg', 'Tło strony'], ['surface', 'Karty, menu i okienka', 'też opis pod filmem'],
    ['text', 'Tekst główny', 'tytuły'], ['text2', 'Tekst drugorzędny', 'wyświetlenia, daty, kanały'],
    ['link', 'Linki i hashtagi'], ['divider', 'Linie i obramowania']]],
  ['Górny pasek', [
    ['masthead', 'Tło paska'], ['logoBg', 'Logo – tło', 'domyślnie czerwone'], ['logoPlay', 'Logo – trójkąt'],
    ['logoText', 'Logo – napis „YouTube”'], ['searchBg', 'Wyszukiwarka – tło'], ['searchText', 'Wyszukiwarka – tekst'],
    ['icons', 'Ikony', 'menu, dzwonek, nagrywanie']]],
  ['Menu boczne', [
    ['guideBg', 'Tło menu'], ['guideActive', 'Zaznaczona pozycja']]],
  ['Przyciski i filtry', [
    ['chipBg', 'Przyciski i filtry – tło', 'Udostępnij, Zapisz, filtry tematów'], ['chipText', 'Przyciski i filtry – tekst'],
    ['chipActiveBg', 'Aktywny filtr – tło'], ['chipActiveText', 'Aktywny filtr – tekst'],
    ['subBg', 'Subskrybuj – tło'], ['subText', 'Subskrybuj – tekst']]],
  ['Odtwarzacz', [
    ['progress', 'Pasek postępu'], ['scrubber', 'Kropka przewijania'], ['buffer', 'Pasek wczytania'],
    ['controls', 'Ikony i czas na pasku'], ['volume', 'Suwak głośności'],
    ['thumbProgress', 'Pasek obejrzenia na miniaturkach']]]
];
const DEFAULT_PICK = { bg: '#0f0f0f', surface: '#212121', text: '#f1f1f1', text2: '#aaaaaa', link: '#3ea6ff',
  divider: '#3f3f3f', masthead: '#0f0f0f', logoBg: '#ff0033', logoPlay: '#ffffff', logoText: '#ffffff',
  searchBg: '#121212', searchText: '#f1f1f1', icons: '#f1f1f1', guideBg: '#0f0f0f', guideActive: '#272727',
  chipBg: '#272727', chipText: '#f1f1f1', chipActiveBg: '#f1f1f1', chipActiveText: '#0f0f0f', subBg: '#f1f1f1',
  subText: '#0f0f0f', progress: '#ff0033', scrubber: '#ff0033', buffer: '#888888', controls: '#ffffff',
  volume: '#ffffff', thumbProgress: '#ff0033' };
let colorTimer;
function saveColors() {
  clearTimeout(colorTimer);
  colorTimer = setTimeout(() => save({ colors }), 150);
}
const openColorGroups = new Set(['Strona']);
function renderColors() {
  const box = $('colorGroups');
  box.textContent = '';
  for (const [gname, items] of COLOR_GROUPS) {
    const g = document.createElement('details');
    g.className = 'grp';
    const setCount = items.filter(([k]) => colors[k]).length;
    g.open = openColorGroups.has(gname) || setCount > 0;
    g.addEventListener('toggle', () => { if (g.open) openColorGroups.add(gname); else openColorGroups.delete(gname); });
    g.appendChild(grpSummary(gname, setCount ? setCount + ' ustaw.' : '', items.length + ' elem.'));
    const body = document.createElement('div');
    body.className = 'grp-body';
    for (const [key, label, hint] of items) {
      const row = document.createElement('div');
      row.className = 'crow' + (colors[key] ? ' set' : '');
      const lab = document.createElement('span');
      lab.className = 'clabel';
      lab.textContent = label;
      if (hint) { const sm = document.createElement('small'); sm.textContent = hint; lab.appendChild(sm); }
      const sw = document.createElement('label');
      sw.className = 'cswatch';
      sw.title = 'Kliknij, żeby wybrać kolor';
      const fill = document.createElement('span');
      fill.className = 'fill';
      if (colors[key]) fill.style.background = colors[key];
      const inp = document.createElement('input');
      inp.type = 'color';
      inp.value = colors[key] || DEFAULT_PICK[key] || '#888888';
      const val = document.createElement('span');
      val.className = 'cval';
      val.textContent = colors[key] ? colors[key].toUpperCase() : 'jak YouTube';
      inp.addEventListener('input', () => {
        colors[key] = inp.value;
        fill.style.background = inp.value;
        val.textContent = inp.value.toUpperCase();
        row.classList.add('set');
        if (!$('themeEnabled').checked) { $('themeEnabled').checked = true; save({ themeEnabled: true }); syncSub(); }
        saveColors();
        refreshBadges();
      });
      sw.append(fill, inp);
      const x = document.createElement('button');
      x.type = 'button'; x.className = 'x-btn'; x.textContent = '✕'; x.title = 'Przywróć kolor YouTube'; x.setAttribute('aria-label', 'Przywróć kolor YouTube');
      x.addEventListener('click', () => { delete colors[key]; saveColors(); renderColors(); refreshBadges(); });
      row.append(lab, sw, val, x);
      body.appendChild(row);
    }
    g.appendChild(body);
    box.appendChild(g);
  }
}
$('colorsClear').addEventListener('click', () => { colors = {}; saveColors(); renderColors(); });

const THEME_PRESETS = [
  { name: 'OLED czarny', c: { bg: '#000000', surface: '#111111', masthead: '#000000', guideBg: '#000000', guideActive: '#1c1c1c', searchBg: '#0a0a0a', chipBg: '#1a1a1a' } },
  { name: 'Grafit', c: { bg: '#1b1d21', surface: '#262a30', text: '#e8e8e8', masthead: '#1b1d21', guideBg: '#1b1d21', guideActive: '#2f343b', searchBg: '#22252a', chipBg: '#2a2e35', link: '#4da3ff', logoBg: '#4da3ff', progress: '#4da3ff', scrubber: '#4da3ff', thumbProgress: '#4da3ff' } },
  { name: 'Granat', c: { bg: '#0d1b2a', surface: '#1b263b', text: '#e0e1dd', text2: '#9fb0c3', masthead: '#0d1b2a', guideBg: '#0d1b2a', guideActive: '#22324d', searchBg: '#13233a', chipBg: '#1b2a42', link: '#f2a65a', logoBg: '#f2a65a', logoPlay: '#0d1b2a', progress: '#f2a65a', scrubber: '#f2a65a', thumbProgress: '#f2a65a' } },
  { name: 'Fiolet', c: { bg: '#17111f', surface: '#241a33', text: '#efe7ff', text2: '#b8a9d1', masthead: '#17111f', guideBg: '#17111f', guideActive: '#2e2142', searchBg: '#1e1629', chipBg: '#2a1f3b', link: '#b388ff', logoBg: '#b388ff', progress: '#b388ff', scrubber: '#b388ff', thumbProgress: '#b388ff' } },
  { name: 'Las', c: { bg: '#0f1a14', surface: '#1a2b21', text: '#e3f2e8', text2: '#a3bfae', masthead: '#0f1a14', guideBg: '#0f1a14', guideActive: '#1f3428', searchBg: '#142219', chipBg: '#1c2f24', link: '#66bb6a', logoBg: '#4caf50', progress: '#4caf50', scrubber: '#4caf50', thumbProgress: '#4caf50' } },
  { name: 'Sepia', c: { bg: '#1e1912', surface: '#2b241a', text: '#f3e9d8', text2: '#c8b79b', masthead: '#1e1912', guideBg: '#1e1912', guideActive: '#3a3022', searchBg: '#241e15', chipBg: '#30281c', link: '#e0a458', logoBg: '#e0a458', logoPlay: '#1e1912', progress: '#e0a458', scrubber: '#e0a458', thumbProgress: '#e0a458' } },
  { name: 'Czerwień', c: { logoBg: '#ff0033', progress: '#ff0033', scrubber: '#ff0033', thumbProgress: '#ff0033', subBg: '#ff0033', subText: '#ffffff', chipActiveBg: '#ff0033', chipActiveText: '#ffffff' } }
];
for (const t of THEME_PRESETS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'preset';
  const sw = document.createElement('span');
  sw.className = 'sw';
  for (const k of ['bg', 'surface', 'text', 'progress']) {
    const i = document.createElement('i');
    i.style.background = t.c[k] || DEFAULT_PICK[k];
    sw.appendChild(i);
  }
  b.append(sw, t.name);
  b.addEventListener('click', () => {
    colors = { ...t.c };
    $('themeEnabled').checked = true;
    save({ themeEnabled: true, colors });
    renderColors();
    syncSub();
  });
  $('themePresets').appendChild(b);
}

// ===== Eksport / import =====
// pełny panel otwiera się w nowej karcie przeglądarki
const NAV_ICONS = {"sec-live": "M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-4.95-3.54 1.41 1.42a5 5 0 0 0 0 8.24l-1.41 1.42a7 7 0 0 1 0-11.08zm9.9 0a7 7 0 0 1 0 11.08l-1.41-1.42a5 5 0 0 0 0-8.24l1.41-1.42zM4.22 3.64l1.42 1.41a10 10 0 0 0 0 13.9l-1.42 1.41a12 12 0 0 1 0-16.72zm15.56 0a12 12 0 0 1 0 16.72l-1.42-1.41a10 10 0 0 0 0-13.9l1.42-1.41z", "all": "M4 4h7v7H4V4zm9 0h7v7h-7V4zM4 13h7v7H4v-7zm9 0h7v7h-7v-7z", "sec-play": "M8 5v14l11-7L8 5z", "sec-chan": "M12 4a8 8 0 1 0 8 8h-2a6 6 0 1 1-6-6V4zm1 3v5.6l3.7 2.2-1 1.7L11 13.7V7h2zm7-3l-4 1.2L19 8l1-4z", "sec-view": "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2v10h16V7H4z", "sec-thumb": "M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l.95-4.57L13.17 1 6.59 7.59C6.22 7.95 6 8.45 6 9v10a2 2 0 0 0 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z", "sec-info": "M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7l-4 4V6a2 2 0 0 1 1-2zm2 4v2h12V8H6zm0 4v2h8v-2H6z", "sec-black": "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 0 1 6.32 12.9L7.1 5.68A7.96 7.96 0 0 1 12 4zM4 12c0-1.85.63-3.55 1.68-4.9L16.9 18.32A8 8 0 0 1 4 12z", "sec-theme": "M12 3a9 9 0 0 0 0 18c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01a1.5 1.5 0 0 1 1.12-2.49H16a5 5 0 0 0 5-5c0-4.42-4.03-8-9-8zm-5.5 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3 4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z", "sec-grid": "M4 4h4v4H4V4zm6 0h4v4h-4V4zm6 0h4v4h-4V4zM4 10h4v4H4v-4zm6 0h4v4h-4v-4zm6 0h4v4h-4v-4zM4 16h4v4H4v-4zm6 0h4v4h-4v-4zm6 0h4v4h-4v-4z", "sec-hide": "M12 6a9.8 9.8 0 0 1 9 6 9.8 9.8 0 0 1-2.4 3.4l1.4 1.4-1.4 1.4L3.6 3.2 5 1.8l2.6 2.6A9.6 9.6 0 0 1 12 6zm-9 6a9.9 9.9 0 0 1 2.6-3.6l2.1 2.1A4 4 0 0 0 13.5 16.3l1.7 1.7A9.7 9.7 0 0 1 3 12z", "sec-save": "M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 2v4h8V5H7zm5 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"};

function openFullWindow(hash = '') {
  chrome.tabs.create({ url: chrome.runtime.getURL('popup.html?view=full' + hash) });
  window.close();
}
$('openFull').addEventListener('click', () => openFullWindow());
$('openFull2').addEventListener('click', () => openFullWindow());

// menu boczne w pełnym oknie: „Wszystkie" albo jedna wybrana sekcja
if (isFull) {
  const nav = $('nav');
  const secs = [...document.querySelectorAll('.section')];
  const items = [{ id: 'all', label: 'Wszystkie' }, ...secs.map((s) => ({ id: s.id, label: s.querySelector('h2').textContent }))];
  const show = (id) => {
    document.body.classList.toggle('single', id !== 'all');
    secs.forEach((s) => (s.hidden = id !== 'all' && s.id !== id));
    nav.querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.dataset.id === id));
    window.scrollTo({ top: 0 });
    window.__lastTab = id;
    document.querySelectorAll('.section.collapsed').forEach((s) => { if (id !== 'all' && s.id === id) s.classList.add('force-open'); });
    document.querySelectorAll('.section.force-open').forEach((s) => { if (id === 'all' || s.id !== id) s.classList.remove('force-open'); });
    try { sessionStorage.setItem('ytcp-tab', id); } catch (_) {}
  };
  for (const it of items) {
    const a = document.createElement('a');
    a.href = '#';
    a.dataset.id = it.id;
    const dot = document.createElement('span');
    dot.className = 'dot';
    const NS = 'http://www.w3.org/2000/svg';
    const ico = document.createElementNS(NS, 'svg');
    ico.setAttribute('viewBox', '0 0 24 24');
    ico.setAttribute('class', 'nav-ico');
    ico.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('fill', 'currentColor');
    path.setAttribute('d', NAV_ICONS[it.id] || NAV_ICONS.all);
    ico.appendChild(path);
    const lbl = document.createElement('span');
    lbl.textContent = it.label;
    a.append(dot, ico, lbl);
    a.addEventListener('click', (e) => { e.preventDefault(); show(it.id); });
    nav.appendChild(a);
    if (it.id === 'all') {
      const sep = document.createElement('div');
      sep.className = 'nav-sep';
      nav.appendChild(sep);
    }
  }
  window.__showTab = show;
  let start = 'all';
  try { start = sessionStorage.getItem('ytcp-tab') || 'all'; } catch (_) {}
  const fromHash = location.hash.match(/tab=([\w-]+)/);
  if (fromHash) start = fromHash[1];
  show(items.some((i) => i.id === start) ? start : 'all');
  document.title = 'TubeControl – ustawienia';
}

function ioMsg(text, kind) {
  $('ioMsg').textContent = text;
  $('ioMsg').className = 'msg' + (kind ? ' ' + kind : '');
}

$('exportBtn').addEventListener('click', () => {
  chrome.storage.sync.get(DEFAULTS, (s) => {
    const data = {
      app: 'tubecontrol',
      version: chrome.runtime.getManifest().version,
      exportedAt: new Date().toISOString(),
      settings: s
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'tubecontrol-ustawienia.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    ioMsg('Zapisano plik tubecontrol-ustawienia.json', 'ok');
  });
});

$('importBtn').addEventListener('click', () => {
  // Okno wyboru pliku zamyka małe okienko wtyczki, więc import robimy w osobnej karcie
  if (!isFull) { openFullWindow('#import'); return; }
  $('importFile').click();
});

$('importFile').addEventListener('change', async () => {
  const file = $('importFile').files[0];
  $('importFile').value = '';
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const src = data && typeof data.settings === 'object' ? data.settings : data;
    if (!src || typeof src !== 'object') throw new Error('zły format');
    const clean = {};
    for (const [k, def] of Object.entries(DEFAULTS)) {
      if (!(k in src)) continue;
      const v = src[k];
      const ok = Array.isArray(def) ? Array.isArray(v) && v.every((x) => typeof x === 'string')
        : typeof def === 'object' ? v && typeof v === 'object' && !Array.isArray(v)
        : typeof v === typeof def;
      if (ok) clean[k] = v;
    }
    if (!Object.keys(clean).length) throw new Error('brak ustawień TubeControl w pliku');
    chrome.storage.sync.set(clean, () => {
      if (chrome.runtime.lastError) { ioMsg('Błąd zapisu: ' + chrome.runtime.lastError.message, 'err'); return; }
      location.hash = 'import-ok';
      location.reload();
    });
  } catch (e) {
    ioMsg('Nie udało się wczytać pliku: ' + e.message, 'err');
  }
});

// ===== Przywracanie domyślnych (dwa kliknięcia, żeby nie skasować przypadkiem) =====
let resetArmed = null;
$('resetBtn').addEventListener('click', () => {
  const btn = $('resetBtn');
  if (!resetArmed) {
    btn.classList.add('confirm');
    btn.textContent = 'Na pewno? Kliknij ponownie';
    resetArmed = setTimeout(() => {
      resetArmed = null;
      btn.classList.remove('confirm');
      btn.textContent = 'Przywróć domyślne';
    }, 4000);
    return;
  }
  clearTimeout(resetArmed);
  resetArmed = null;
  const keep = $('resetKeepChannels').checked;
  chrome.storage.sync.get({ channelSpeeds: {} }, (old) => {
    chrome.storage.sync.clear(() => {
      const after = () => { location.hash = 'reset-ok'; location.reload(); };
      if (keep && Object.keys(old.channelSpeeds || {}).length) {
        chrome.storage.sync.set({ channelSpeeds: old.channelSpeeds }, after);
      } else {
        after();
      }
    });
  });
});
if (location.hash === '#reset-ok') {
  $('resetMsg').textContent = 'Przywrócono ustawienia domyślne ✓';
  $('resetMsg').className = 'msg ok';
}

if (location.hash === '#import-ok') ioMsg('Ustawienia wczytane ✓', 'ok');
else if (location.hash === '#import') ioMsg('Kliknij „Importuj z pliku” i wybierz plik z ustawieniami.', '');

function syncSub() {
  $('mhBlock').classList.toggle('off', !$('bigTheater').checked);
  $('blockBlock').classList.toggle('off', !$('blockAutoplay').checked);
  $('dimRow').classList.toggle('off', !$('startDim').checked);
  $('hideBlock').classList.toggle('off', !$('pauseOnHide').checked);
  $('singleBlock').classList.toggle('off', !$('singlePlayback').checked);
  $('dateBlock').classList.toggle('off', !$('exactDate').checked);
  $('liveBlock').classList.toggle('off', !$('liveLayout').checked);
  $('colorBlock').classList.toggle('off', !$('likeColors').checked);
  const hint = $('blockHint');
  hint.textContent = $('blockScope').value === 'all'
    ? 'Działa na filmy otwarte w nowej karcie i klikane na YouTube.'
    : 'Działa na filmy otwarte w nowej karcie.';
  hint.append(document.createElement('br'), 'Wyjątki: playlista i autoodtwarzanie');
  $('speedBody').classList.toggle('off', !$('speedEnabled').checked);
  $('speedVal').classList.toggle('off', !$('speedEnabled').checked);
  $('miniBlock').classList.toggle('off', $('scrollMode').value !== 'mini');
}


$('speed').addEventListener('input', (e) => showSpeed(+e.target.value));
$('speed').addEventListener('change', (e) => save({ speed: +e.target.value }));

$('ver').textContent = 'v' + chrome.runtime.getManifest().version;


// ===== Wygląd pełnego panelu: zwijane sekcje, grupy, wyszukiwarka, liczniki =====
function grpSummary(title, badge, meta) {
  const s = document.createElement('summary');
  const t = document.createElement('span');
  t.className = 'grp-title';
  t.textContent = title;
  s.appendChild(t);
  if (badge) { const b = document.createElement('span'); b.className = 'badge'; b.textContent = badge; s.appendChild(b); }
  if (meta) { const m = document.createElement('span'); m.className = 'grp-meta'; m.textContent = meta; s.appendChild(m); }
  const c = document.createElement('span');
  c.className = 'chev';
  c.textContent = '›';
  s.appendChild(c);
  return s;
}

// liczba włączonych opcji w danym kawałku panelu
const NEUTRAL = new Set(['0', 'auto', 'off', '']);
function countActive(el) {
  let n = 0;
  el.querySelectorAll('input[type=checkbox]').forEach((c) => { if (c.checked && c.id !== 'resetKeepChannels') n++; });
  el.querySelectorAll('select.grid-sel, select#quality, select#scrollMode').forEach((s) => { if (!NEUTRAL.has(s.value)) n++; });
  return n;
}
function sectionCount(sec) {
  if (sec.id === 'sec-chan') return Object.keys(rules).length;
  if (sec.id === 'sec-black') return Object.keys(blocked.channels).length + blocked.words.length;
  if (sec.id === 'sec-theme') return $('themeEnabled').checked ? Math.max(1, Object.keys(colors).length) : 0;
  if (sec.id === 'sec-save') return 0;
  return countActive(sec);
}

function refreshBadges() {
  if (!isFull) return;
  document.querySelectorAll('.section').forEach((sec) => {
    const n = sectionCount(sec);
    const a = document.querySelector(`#nav a[data-id="${sec.id}"] .nbadge`);
    if (a) { a.textContent = n || ''; a.hidden = !n; }
    const hb = sec.querySelector(':scope > h2 .hbadge');
    if (hb) { hb.textContent = n ? n + ' wł.' : ''; hb.hidden = !n; }
  });
  document.querySelectorAll('details.grp[data-auto]').forEach((d) => {
    const n = countActive(d.querySelector('.grp-body'));
    const b = d.querySelector('summary .badge');
    b.textContent = n ? n + ' wł.' : '';
    b.hidden = !n;
  });
}

if (isFull) {
  // 1) długie listy z podtytułami -> rozwijane grupy
  for (const sid of ['sec-hide', 'sec-grid']) {
    const sec = $(sid);
    const kids = [...sec.children].filter((k) => k.tagName !== 'H2');
    let grp = null;
    for (const k of kids) {
      if (k.classList.contains('sub-title')) {
        grp = document.createElement('details');
        grp.className = 'grp';
        grp.dataset.auto = '1';
        const sum = grpSummary(k.textContent.trim(), ' ', '');
        sum.querySelector('.badge').hidden = true;
        grp.appendChild(sum);
        const body = document.createElement('div');
        body.className = 'grp-body';
        grp.appendChild(body);
        k.replaceWith(grp);
        continue;
      }
      if (grp) grp.querySelector('.grp-body').appendChild(k);
    }
    sec.querySelectorAll('details.grp[data-auto]').forEach((d) => {
      d.open = countActive(d) > 0 || sid === 'sec-grid';
    });
  }

  // 2) zwijane sekcje (stan zapamiętany)
  let collapsed = new Set();
  try { collapsed = new Set(JSON.parse(localStorage.getItem('tc-collapsed') || '[]')); } catch (_) {}
  const persist = () => { try { localStorage.setItem('tc-collapsed', JSON.stringify([...collapsed])); } catch (_) {} };
  document.querySelectorAll('.section').forEach((sec) => {
    const h2 = sec.querySelector(':scope > h2');
    const title = document.createElement('span');
    title.textContent = h2.textContent;
    h2.textContent = '';
    const hb = document.createElement('span');
    hb.className = 'hbadge';
    hb.hidden = true;
    const chev = document.createElement('span');
    chev.className = 'chev';
    chev.textContent = '›';
    h2.append(title, hb, chev);
    h2.title = 'Kliknij, żeby zwinąć lub rozwinąć';
    h2.setAttribute('role', 'button');
    h2.tabIndex = 0;
    if (collapsed.has(sec.id)) sec.classList.add('collapsed');
    const sync = () => h2.setAttribute('aria-expanded', String(!sec.classList.contains('collapsed') || sec.classList.contains('force-open')));
    const toggle = () => {
      if (document.body.classList.contains('single')) return;
      sec.classList.toggle('collapsed');
      if (sec.classList.contains('collapsed')) collapsed.add(sec.id); else collapsed.delete(sec.id);
      persist();
      sync();
    };
    h2.addEventListener('click', toggle);
    h2.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    sync();
  });

  // 3) liczniki w menu bocznym + „rozwiń / zwiń wszystko”
  document.querySelectorAll('#nav a').forEach((a) => {
    if (a.dataset.id === 'all') return;
    const b = document.createElement('span');
    b.className = 'nbadge';
    b.hidden = true;
    a.appendChild(b);
  });
  const tools = document.createElement('div');
  tools.className = 'nav-tools';
  const mk = (txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'link-btn'; b.textContent = txt; b.addEventListener('click', fn); return b; };
  tools.append(
    mk('Rozwiń wszystko', () => { document.querySelectorAll('.section').forEach((s) => s.classList.remove('collapsed')); collapsed.clear(); persist(); document.querySelectorAll('details.grp').forEach((d) => (d.open = true)); }),
    mk('Zwiń wszystko', () => { document.querySelectorAll('.section').forEach((s) => { s.classList.add('collapsed'); collapsed.add(s.id); }); persist(); })
  );
  $('nav').appendChild(tools);
  const hint = document.createElement('div');
  hint.className = 'nav-hint';
  hint.textContent = 'Liczba przy sekcji = ile opcji jest włączonych.';
  $('nav').appendChild(hint);

  // 4) wyszukiwarka ustawień
  const ITEMS = 'label.row, label.radio, .crow, .speed, .ch-box, .add-row, .btn-row, .reset-box, .presets-row, .theme-hint, .dim-row';
  const norm = (x) => (x || '').toLocaleLowerCase('pl');
  $('search').addEventListener('input', () => {
    const q = norm($('search').value.trim());
    const words = q.split(/\s+/).filter(Boolean);
    document.body.classList.toggle('searching', !!q);
    document.querySelectorAll('.srch-hide').forEach((e) => e.classList.remove('srch-hide'));
    document.querySelectorAll('.srch-hit').forEach((e) => e.classList.remove('srch-hit'));
    if (!q) { if (window.__showTab) window.__showTab(window.__lastTab || 'all'); return; }
    document.body.classList.remove('single');
    // każde słowo musi wystąpić w nazwie sekcji, grupy albo samej opcji
    const matches = (ctx) => words.every((w) => ctx.includes(w));
    let any = false;
    document.querySelectorAll('.section').forEach((sec) => {
      sec.hidden = false;
      const secTitle = norm(sec.querySelector('h2').textContent);
      let hits = 0;
      sec.querySelectorAll(ITEMS).forEach((it) => {
        if (it.parentElement.closest(ITEMS)) return; // tylko najbardziej zewnętrzne
        const grp = it.closest('details.grp');
        const grpTitle = grp ? norm(grp.querySelector('summary').textContent) : '';
        const ok = matches(secTitle + ' ' + grpTitle + ' ' + norm(it.textContent));
        it.classList.toggle('srch-hide', !ok);
        if (ok) { hits++; it.classList.add('srch-hit'); }
      });
      sec.querySelectorAll('details.grp').forEach((d) => {
        const hit = !!d.querySelector('.srch-hit');
        if (hit) d.open = true;
        d.classList.toggle('srch-hide', !hit);
      });
      sec.querySelectorAll('.sub-title').forEach((t) => t.classList.add('srch-hide'));
      sec.querySelectorAll('.sub-block').forEach((sb) => {
        const visible = [...sb.querySelectorAll(ITEMS)].some((it) => !it.classList.contains('srch-hide'));
        sb.classList.toggle('srch-hide', !visible);
      });
      sec.classList.toggle('srch-hide', !hits);
      if (hits) any = true;
    });
    $('noResults').hidden = any;
  });
  const nr = document.createElement('div');
  nr.id = 'noResults';
  nr.className = 'no-results';
  nr.hidden = true;
  nr.textContent = 'Nic nie znaleziono. Spróbuj innego słowa.';
  $('sections').prepend(nr);

  document.addEventListener('change', () => setTimeout(refreshBadges, 0));
  document.addEventListener('click', () => setTimeout(refreshBadges, 50));
  setTimeout(refreshBadges, 300);
}


// suwaki: wypełnienie ścieżki do pozycji uchwytu
function paintRange(r) {
  const min = +r.min || 0, max = +r.max || 100;
  r.style.setProperty('--fill', ((+r.value - min) / (max - min) * 100) + '%');
}
document.querySelectorAll('input[type=range]').forEach((r) => {
  paintRange(r);
  r.addEventListener('input', () => paintRange(r));
});
setTimeout(() => document.querySelectorAll('input[type=range]').forEach(paintRange), 200);

// „Coś nie działa? Zgłoś problem” – formularz na GitHubie z wpisaną wersją i przeglądarką
// (dane trafiają tylko do adresu strony, którą użytkownik sam otwiera i może przejrzeć przed wysłaniem)
(() => {
  const a = document.getElementById('reportBug');
  if (!a) return;
  const ua = navigator.userAgentData;
  const brands = ua && ua.brands ? ua.brands.filter(b => !/Not.?A.?Brand|Chromium/i.test(b.brand)) : [];
  const brand = brands.length ? brands.map(b => b.brand + ' ' + b.version).join(', ') : '';
  const chromeVer = (navigator.userAgent.match(/Chrome\/([\d.]+)/) || [])[1] || '';
  const os = (ua && ua.platform) || navigator.platform || '';
  const ffVer = (navigator.userAgent.match(/Firefox\/([\d.]+)/) || [])[1] || '';
  const browser = [brand || (navigator.brave ? 'Brave' : ''), chromeVer && 'Chromium ' + chromeVer, ffVer && 'Firefox ' + ffVer, os].filter(Boolean).join(' / ');
  const p = new URLSearchParams({
    template: 'bug_report.yml',
    version: chrome.runtime.getManifest().version,
    browser
  });
  a.href = 'https://github.com/Grayekk/tubecontrol/issues/new?' + p.toString();
})();

// Status wersji w nagłówku („✓ Aktualna” / „● Nowa wersja”) + pasek z pobieraniem
(() => {
  const bar = document.getElementById('updateBar');
  const btn = document.getElementById('updCheck');
  const pill = document.getElementById('updStatus');
  const T = (s) => (window.TC_I18N ? TC_I18N.t(s) : s);
  // w małym okienku brakuje miejsca w nagłówku: sam znaczek, pełny opis w dymku
  const compact = !document.body.classList.contains('full');
  const setPill = (cls, text, title) => {
    pill.className = 'upd-status ' + cls + (compact ? ' compact' : '');
    pill.textContent = compact ? '' : T(text);
    pill.title = T(title);
    pill.setAttribute('aria-label', T(text));
    pill.hidden = false;
  };
  const show = (r) => {
    const u = r && r.update;
    if (u) {
      document.getElementById('updVer').textContent = 'v' + u.version;
      document.getElementById('updZip').href = u.zip;
      document.getElementById('updPage').href = u.page;
      bar.hidden = false;
      setPill('new', 'Nowa wersja', 'Dostępna nowa wersja');
      if (!compact) pill.textContent = T('Nowa wersja') + ' v' + u.version;
      pill.title = T('Dostępna nowa wersja') + ' v' + u.version;
    } else {
      bar.hidden = true;
      if (r && r.ok) setPill('ok', 'Aktualna', 'Masz najnowszą wersję – kliknij, aby sprawdzić ponownie');
      else setPill('err', 'Nie sprawdzono', 'Nie udało się sprawdzić – kliknij, aby spróbować ponownie');
    }
  };
  const check = (force) => new Promise((res) => {
    if (force) setPill('busy', 'Sprawdzam…', 'Sprawdzam…');
    chrome.runtime.sendMessage({ type: 'tc-check-update', force }, (r) => {
      void chrome.runtime.lastError;
      show(r);
      res(r);
    });
  });
  // Firefox nie pozwala wtyczkom otwierać swoich stron about:, więc tam przycisku nie ma
  document.getElementById('updExt').hidden = IS_FIREFOX;
  document.getElementById('updExt').addEventListener('click', () => {
    chrome.tabs.create({ url: 'chrome://extensions/?id=' + chrome.runtime.id });
  });
  pill.addEventListener('click', () => {
    if (!bar.hidden) { bar.scrollIntoView({ block: 'nearest' }); return; }
    check(true);
  });
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    btn.textContent = T('Sprawdzam…');
    const r = await check(true);
    btn.textContent = T(!(r && r.ok) ? 'Nie udało się sprawdzić' : r.update ? 'Jest nowa wersja' : 'Masz najnowszą wersję');
    setTimeout(() => { btn.textContent = T('Sprawdź aktualizacje'); btn.disabled = false; }, 2500);
  });
  check(false);
})();
