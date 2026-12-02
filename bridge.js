// Działa w izolowanym świecie rozszerzenia: czyta ustawienia z chrome.storage
// i przekazuje je do skryptu strony (main.js) przez atrybut na <html> + zdarzenie.
(() => {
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

  function push(settings) {
    document.documentElement.setAttribute('data-ytcp-settings', JSON.stringify(settings));
    window.dispatchEvent(new Event('ytcp-settings'));
  }

  chrome.storage.sync.get(DEFAULTS, push);

  chrome.storage.onChanged.addListener((_changes, area) => {
    if (area === 'sync') chrome.storage.sync.get(DEFAULTS, push);
  });

  // ===== Jeden film naraz: stan tej karty -> tło, polecenia z tła -> main.js =====
  const root = document.documentElement;
  function sendState() {
    try {
      chrome.runtime.sendMessage({ type: 'ytcp-state', playing: root.getAttribute('data-ytcp-playing') === '1' }, () => {
        void chrome.runtime.lastError; // tło mogło się uśpić – nic nie szkodzi
      });
    } catch (_) { /* wtyczka przeładowana – ta karta wymaga odświeżenia */ }
  }
  window.addEventListener('ytcp-state', sendState);
  sendState(); // zgłoś się od razu, żeby dostać informację, czy coś gra w innych kartach

  // Okienko wtyczki pyta, jaki kanał jest teraz oglądany (main.js zapisuje go na <html>)
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === 'ytcp-pause') {
      window.dispatchEvent(new Event('ytcp-remote-pause'));
      return;
    }
    if (msg?.type === 'ytcp-others') {
      root.setAttribute('data-ytcp-others', msg.playing ? '1' : '0');
      return;
    }
    if (msg?.type !== 'ytcp-get-channel') return;
    let ch = null;
    try { ch = JSON.parse(document.documentElement.getAttribute('data-ytcp-channel') || 'null'); } catch (_) {}
    sendResponse({ channel: ch });
  });
})();
