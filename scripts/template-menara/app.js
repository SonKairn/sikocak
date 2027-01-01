(function () {
  'use strict';

  function el(id) { return document.getElementById(id); }
  function str(v) { return typeof v === 'string' ? v.trim() : ''; }

  var props = (window.__GUTTA_DATA__ && typeof window.__GUTTA_DATA__ === 'object') ? window.__GUTTA_DATA__ : null;
  var FALLBACK = {
    fields: {
      recipientName: 'Nara',
      senderName: 'Raka',
      message: 'Selamat ulang tahun, Nara.\nTerima kasih sudah tumbuh menjadi orang yang begitu hangat dan sabar. Semoga tahun ini membawa lebih banyak tawa, keberanian, dan waktu untuk hal-hal yang kamu cintai.\nAku bersyukur bisa menyaksikan perjalananmu.',
      specialDate: '2026-12-31',
      photos: [],
      hiddenNote: 'Ada satu hal lagi: aku akan selalu ada, bahkan di hari-hari yang biasa saja.',
      voiceNote: '',
      music: ''
    },
    settings: { musicOptions: [] },
    locale: 'id',
    assetsBase: '',
    demo: true,
    recipientName: 'Nara',
    senderName: 'Raka',
    expiresAt: null
  };
  var data = props || FALLBACK;
  var fields = (data.fields && typeof data.fields === 'object') ? data.fields : {};
  var base = str(data.assetsBase).replace(/\/+$/, '');

  function resolveUrl(u) {
    u = str(u);
    if (!u) return '';
    if (/^https?:\/\//i.test(u) || /^data:/i.test(u) || /^blob:/i.test(u)) return u;
    if (u.charAt(0) === '/') return base + u;
    return '';
  }
  function resolveImageUrl(value) {
    var resolved = resolveUrl(value);
    if (!resolved) return '';
    try {
      var parsed = new URL(resolved);
      if (parsed.hostname === 'res.cloudinary.com') {
        var path = parsed.pathname;
        if (/\/image\/upload\//.test(path) && !/\/upload\/(?:[^/]*,)?f_auto(?:,|\/)/.test(path)) {
          parsed.pathname = path.replace('/image/upload/', '/image/upload/f_auto,q_auto:good,w_1440,c_limit/');
        }
        return parsed.toString();
      }
    } catch (error) { /* Keep the original URL when it cannot be parsed. */ }
    return resolved;
  }
  function list(v) {
    if (Array.isArray(v)) return v.filter(function (x) { return typeof x === 'string' && x.trim(); });
    var s = str(v);
    return s ? [s] : [];
  }

  var EN = /^en/i.test(str(data.locale) || '');
  var recipient = str(fields.recipientName) || str(data.recipientName) || (EN ? 'Friend' : 'Sahabat');
  var sender = str(fields.senderName) || str(data.senderName) || '';
  var message = str(fields.message);
  var specialDate = str(fields.specialDate);
  var hiddenNote = str(fields.hiddenNote);
  var musicId = str(fields.music);
  var photos = list(fields.photos).map(resolveImageUrl).filter(Boolean).slice(0, 8);
  var voiceUrl = resolveUrl(list(fields.voiceNote)[0] || '');

  var T = EN ? {
    gateKicker: 'A story waits inside',
    gateTop: 'The Dusk',
    gateItalic: 'Tower',
    gateFor: 'For',
    ariaRibbon: 'Pull the ribbon to open the tower gate',
    pullHintStrong: 'Pull the ribbon down.',
    pullHint: 'The gate opens for one person only.',
    soundNote: 'There is music inside. Turn your sound on.',
    towerKicker: 'Four rooms, one story',
    progress: '{done} of 4 rooms open',
    ariaFloors: 'Tower rooms',
    tabLetter: 'Letter', tabGallery: 'Gallery', tabWindow: 'Window', tabTable: 'Table',
    letterTitleA: 'The sealed', letterTitleB: 'letter',
    letterSub: 'A letter has waited on this desk. Tap the wax seal to open it.',
    envFor: 'For',
    ariaEnv: 'Open the sealed letter',
    nextPara: 'Read on',
    signLabel: 'With love,',
    galleryTitleA: 'A gallery of', galleryTitleB: 'us',
    gallerySub: 'Swipe the photographs. Tap one to hold it closer.',
    deckHint: 'Swipe, drag, or use the arrows',
    ariaPrev: 'Previous photo', ariaNext: 'Next photo', ariaZoom: 'Open photo {n}',
    photoAlt: 'Memory', capPre: 'Memory',
    noteQuotes: ['Some memories need no photograph.', 'They live in the light you left behind.', 'Keep this one close to your heart.'],
    windowTitleA: 'The window of', windowTitleB: 'wishes',
    windowSub: 'The curtains have been closed for a long while. Hold the button to open them.',
    openCurtain: 'Open the curtain',
    holdWord: 'Hold',
    curtainHint: 'for a moment',
    ariaStar: 'A small hidden star',
    secretKicker: 'A secret kept behind the curtain',
    secretBy: 'From {sender}',
    tableTitleA: 'The gift on the', tableTitleB: 'table',
    tableSub: 'One last thing waits on the table downstairs. Tap the box.',
    giftHint: 'Tap the gift to open it.', giftOpened: 'The gift is open.',
    ariaGift: 'Open the gift box',
    giftLine: 'You reached the top. One wish is waiting for you.',
    voiceFor: 'A voice note from', voiceForYou: 'A voice note for you',
    voiceHint: 'Tap to listen', voicePlaying: 'Playing\u2026',
    songLabel: 'a song for you', songListen: 'Tap to listen', songPlaying: 'Now playing',
    toPeak: 'Climb to the top room',
    peakLocked: 'Open all four rooms to climb to the top.',
    peakReady: 'Every room is open. The top room is waiting.',
    peakKicker: 'The top room',
    peakTop: 'Make a wish,',
    holdBlow: 'Blow the candles',
    blowHint: 'until the flames go out',
    wishLine: 'May everything you wish for find its way to you.',
    seeClosing: 'One last word',
    endTitleA: 'This story', endTitleB: 'stays with you',
    endBody: 'For {recipient}. Written with care, sealed with a wish, and kept in this little tower \u2014 for you.',
    endBy: 'From {sender} to {recipient}',
    endByOnly: 'Made for {recipient}',
    dateLocale: 'en-GB',
    replay: 'Return to the gate',
    ariaReplay: 'Start again from the gate',
    ariaMusic: 'Play or pause the music',
    ariaVoice: 'Play or pause the voice note',
    ariaClose: 'Close photo',
    noMessage: 'A letter arrived, but the words hid between the lines. Know that you are loved.'
  } : {
    gateKicker: 'Sebuah cerita menunggumu',
    gateTop: 'Menara',
    gateItalic: 'Senja',
    gateFor: 'Untuk',
    ariaRibbon: 'Tarik pita untuk membuka gerbang menara',
    pullHintStrong: 'Tarik pitanya ke bawah.',
    pullHint: 'Gerbang ini terbuka untuk satu orang saja.',
    soundNote: 'Ada musik di dalam. Nyalakan suaramu.',
    towerKicker: 'Empat ruang, satu cerita',
    progress: '{done} dari 4 ruang terbuka',
    ariaFloors: 'Ruang menara',
    tabLetter: 'Surat', tabGallery: 'Galeri', tabWindow: 'Jendela', tabTable: 'Meja',
    letterTitleA: 'Surat', letterTitleB: 'tersegel',
    letterSub: 'Sepucuk surat sudah lama menunggu di meja ini. Ketuk segel lilinnya untuk membuka.',
    envFor: 'Untuk',
    ariaEnv: 'Buka surat tersegel',
    nextPara: 'Lanjut baca',
    signLabel: 'Dengan sayang,',
    galleryTitleA: 'Galeri', galleryTitleB: 'kita',
    gallerySub: 'Geser fotonya. Ketuk satu foto untuk melihatnya lebih dekat.',
    deckHint: 'Geser, tarik, atau pakai panah',
    ariaPrev: 'Foto sebelumnya', ariaNext: 'Foto berikutnya', ariaZoom: 'Buka foto {n}',
    photoAlt: 'Kenangan', capPre: 'Kenangan',
    noteQuotes: ['Ada kenangan yang tidak butuh foto.', 'Ia tinggal di cahaya yang kamu tinggalkan.', 'Simpan yang satu ini dekat di hati.'],
    windowTitleA: 'Jendela', windowTitleB: 'harapan',
    windowSub: 'Tirai jendela ini sudah lama tertutup. Tahan tombolnya untuk membuka.',
    openCurtain: 'Buka tirai',
    holdWord: 'Tahan',
    curtainHint: 'sebentar saja',
    ariaStar: 'Bintang kecil yang tersembunyi',
    secretKicker: 'Rahasia di balik tirai',
    secretBy: 'Dari {sender}',
    tableTitleA: 'Hadiah di atas', tableTitleB: 'meja',
    tableSub: 'Satu hal terakhir menunggu di meja bawah. Ketuk kotaknya.',
    giftHint: 'Ketuk hadiahnya untuk membuka.', giftOpened: 'Hadiahnya sudah terbuka.',
    ariaGift: 'Buka kotak hadiah',
    giftLine: 'Kamu sudah sampai di puncak. Satu harapan menunggumu.',
    voiceFor: 'Pesan suara dari', voiceForYou: 'Pesan suara untukmu',
    voiceHint: 'Ketuk untuk mendengar', voicePlaying: 'Sedang diputar\u2026',
    songLabel: 'sebuah lagu untukmu', songListen: 'Ketuk untuk mendengar', songPlaying: 'Sedang diputar',
    toPeak: 'Naik ke ruang puncak',
    peakLocked: 'Buka keempat ruang dulu untuk naik ke puncak.',
    peakReady: 'Semua ruang sudah terbuka. Ruang puncak menunggumu.',
    peakKicker: 'Ruang puncak',
    peakTop: 'Buat sebuah harapan,',
    holdBlow: 'Tiup lilinnya',
    blowHint: 'sampai apinya padam',
    wishLine: 'Semoga semua harapanmu menemukan jalannya kepadamu.',
    seeClosing: 'Satu kata terakhir',
    endTitleA: 'Cerita ini', endTitleB: 'tinggal bersamamu',
    endBody: 'Untuk {recipient}. Ditulis dengan hati, disegel dengan harapan, dan disimpan di menara kecil ini \u2014 untukmu.',
    endBy: 'Dari {sender} untuk {recipient}',
    endByOnly: 'Dibuat untuk {recipient}',
    dateLocale: 'id-ID',
    replay: 'Kembali ke gerbang',
    ariaReplay: 'Ulangi dari gerbang',
    ariaMusic: 'Putar atau jeda musik',
    ariaVoice: 'Putar atau jeda pesan suara',
    ariaClose: 'Tutup foto',
    noMessage: 'Sepucuk surat datang, tapi katanya bersembunyi di antara baris. Ketahuilah bahwa kamu disayang.'
  };

  var reduce = false;
  try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  document.documentElement.lang = EN ? 'en' : 'id';
  document.title = EN ? 'The Dusk Tower' : 'Menara Senja';

  // ------------------------------------------------------------------ static text
  Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (node) {
    var k = node.getAttribute('data-t');
    if (typeof T[k] === 'string') node.textContent = T[k];
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-ta]'), function (node) {
    var k = node.getAttribute('data-ta');
    if (typeof T[k] === 'string') node.setAttribute('aria-label', T[k]);
  });
  el('lbClose').setAttribute('aria-label', T.ariaClose);
  el('envBtn').setAttribute('aria-label', T.ariaEnv);
  el('giftBtn').setAttribute('aria-label', T.ariaGift);

  function formatDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!m) return '';
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (isNaN(d.getTime())) return '';
    try {
      return new Intl.DateTimeFormat(T.dateLocale, { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    } catch (e) {
      return iso;
    }
  }
  var dateText = formatDate(specialDate);

  // ------------------------------------------------------------------ names + static content
  el('gateName').textContent = recipient;
  el('envName').textContent = recipient;
  el('peakName').textContent = recipient;
  if (dateText) { el('peakDate').textContent = dateText; } else { el('peakDate').hidden = true; }
  el('endBody').textContent = T.endBody.replace('{recipient}', recipient);
  el('endBy').textContent = sender
    ? T.endBy.replace('{sender}', sender).replace('{recipient}', recipient)
    : T.endByOnly.replace('{recipient}', recipient);
  if (dateText) { el('endDate').textContent = dateText; } else { el('endDate').hidden = true; }

  // ------------------------------------------------------------------ sky
  function seedSky() {
    var host = el('stars');
    if (!host) return;
    var frag = document.createDocumentFragment();
    var i, s;
    for (i = 0; i < 44; i += 1) {
      s = document.createElement('i');
      s.className = 'star';
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.top = (Math.random() * 100).toFixed(2) + '%';
      var size = 1.4 + Math.random() * 2.1;
      s.style.width = size.toFixed(1) + 'px';
      s.style.height = size.toFixed(1) + 'px';
      s.style.opacity = (0.22 + Math.random() * 0.5).toFixed(2);
      s.style.setProperty('--t', (2.6 + Math.random() * 4).toFixed(2) + 's');
      s.style.setProperty('--d', (-Math.random() * 4).toFixed(2) + 's');
      frag.appendChild(s);
    }
    var sparks = [[8, 22], [20, 62], [79, 14], [92, 44], [74, 72], [12, 86], [86, 86], [64, 6]];
    for (i = 0; i < sparks.length; i += 1) {
      s = document.createElement('i');
      s.className = 'tw';
      s.style.left = sparks[i][0] + '%';
      s.style.top = sparks[i][1] + '%';
      var ws = 7 + (i % 3) * 4;
      s.style.width = ws + 'px';
      s.style.height = ws + 'px';
      s.style.setProperty('--d', (-Math.random() * 4).toFixed(2) + 's');
      frag.appendChild(s);
    }
    host.appendChild(frag);
  }

  // ------------------------------------------------------------------ music
  var musicOptions = (data.settings && Array.isArray(data.settings.musicOptions)) ? data.settings.musicOptions : [];
  var chosen = null;
  if (musicId) chosen = musicOptions.filter(function (o) { return o && o.id === musicId; })[0] || null;
  function songName(o) {
    var n = o.name;
    if (n && typeof n === 'object') return str(n[EN ? 'en' : 'id']) || str(n.id) || str(o.id);
    return str(n) || str(o.id);
  }
  var musicUrl = chosen ? resolveUrl(chosen.url) : '';
  var audio = null, musicPlaying = false;
  function setPlay(btn, on) {
    if (!btn) return;
    var a = btn.querySelector('.ic-a'), b = btn.querySelector('.ic-b');
    if (a && b) {
      if (on) { a.setAttribute('hidden', ''); b.removeAttribute('hidden'); }
      else { a.removeAttribute('hidden'); b.setAttribute('hidden', ''); }
    }
  }
  if (chosen && musicUrl) {
    audio = new Audio();
    audio.loop = true;
    audio.preload = 'auto';
    audio.src = musicUrl;
    audio.addEventListener('play', function () { musicPlaying = true; syncMusic(); });
    audio.addEventListener('pause', function () { musicPlaying = false; syncMusic(); });
    audio.addEventListener('error', function () { musicPlaying = false; syncMusic(); });

    var pill = el('musicPill');
    el('musicPillName').textContent = songName(chosen);
    pill.hidden = false;
    pill.addEventListener('click', toggleMusic);
    el('soundNote').hidden = false;
    el('songMini').hidden = false;
    el('songMiniName').textContent = songName(chosen);
    el('songMiniBtn').addEventListener('click', toggleMusic);
    el('endSong').hidden = false;
    el('endSongName').textContent = songName(chosen);
    el('endSongBtn').addEventListener('click', toggleMusic);
  }
  function syncMusic() {
    document.body.classList.toggle('is-playing', musicPlaying);
    var pill = el('musicPill');
    if (pill && audio) {
      pill.setAttribute('aria-pressed', musicPlaying ? 'true' : 'false');
      pill.classList.toggle('is-on', musicPlaying);
    }
    if (audio) {
      el('songMini').classList.toggle('is-on', musicPlaying);
      el('songMiniBtn').setAttribute('aria-pressed', musicPlaying ? 'true' : 'false');
      el('endSong').classList.toggle('is-on', musicPlaying);
      el('endSongBtn').setAttribute('aria-pressed', musicPlaying ? 'true' : 'false');
      setPlay(el('endSongBtn'), musicPlaying);
    }
  }
  function startMusic() {
    if (!audio) return;
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
  }
  function toggleMusic() {
    if (!audio) return;
    if (audio.paused) startMusic(); else audio.pause();
  }
  syncMusic();

  // ------------------------------------------------------------------ voice note
  var voiceAudio = null, voiceOn = false, voiceWasMusic = false;
  if (voiceUrl) {
    el('voiceCard').hidden = false;
    var vt = el('voiceTitle');
    vt.textContent = '';
    vt.appendChild(document.createTextNode(sender ? T.voiceFor + ' ' : T.voiceForYou));
    if (sender) {
      var vn = document.createElement('span');
      vn.className = 'script';
      vn.textContent = sender;
      vt.appendChild(vn);
    }
    voiceAudio = new Audio();
    voiceAudio.preload = 'metadata';
    voiceAudio.src = voiceUrl;
    voiceAudio.addEventListener('play', function () { voiceOn = true; syncVoice(); });
    voiceAudio.addEventListener('pause', function () { voiceOn = false; syncVoice(); });
    voiceAudio.addEventListener('ended', function () {
      voiceOn = false;
      syncVoice();
      if (voiceWasMusic && audio && stage === 'tower') startMusic();
    });
    voiceAudio.addEventListener('error', function () { voiceOn = false; syncVoice(); });
  }
  function syncVoice() {
    var card = el('voiceCard');
    if (!card || !voiceUrl) return;
    card.classList.toggle('is-on', voiceOn);
    setPlay(el('voiceBtn'), voiceOn);
    el('voiceSub').textContent = voiceOn ? T.voicePlaying : T.voiceHint;
  }
  function toggleVoice() {
    if (!voiceAudio) return;
    if (voiceAudio.paused) {
      voiceWasMusic = musicPlaying;
      if (musicPlaying && audio) audio.pause();
      var p = voiceAudio.play();
      if (p && p.catch) p.catch(function () {});
    } else {
      voiceAudio.pause();
    }
  }
  if (voiceUrl) el('voiceBtn').addEventListener('click', toggleVoice);
  syncVoice();

  // ------------------------------------------------------------------ scenes
  var scenes = { gate: el('sceneGate'), tower: el('sceneTower'), peak: el('scenePeak'), end: el('sceneEnd') };
  var stage = 'gate';
  function show(name) {
    stage = name;
    Object.keys(scenes).forEach(function (key) { scenes[key].classList.toggle('is-active', key === name); });
    el('replayTop').hidden = (name === 'gate');
    reportAt();
  }

  // ------------------------------------------------------------------ progress + rooms
  var done = { letter: false, gallery: false, window: false, table: false };
  function progressText() {
    var count = 0;
    Object.keys(done).forEach(function (k) { if (done[k]) count += 1; });
    return { count: count, text: T.progress.replace('{done}', String(count)) };
  }
  function markDone(key) {
    if (done[key]) return;
    done[key] = true;
    var tab = document.querySelector('.floor[data-room="' + key + '"]');
    if (tab) tab.classList.add('is-done');
    var p = progressText();
    el('towerProgress').textContent = p.text;
    if (p.count === 4) {
      el('toPeak').disabled = false;
      el('peakHint').textContent = T.peakReady;
    }
    report();
  }
  function showRoom(key) {
    Array.prototype.forEach.call(document.querySelectorAll('.floor'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-room') === key ? 'true' : 'false');
    });
    ['letter', 'gallery', 'window', 'table'].forEach(function (k) {
      var room = el('room' + k.charAt(0).toUpperCase() + k.slice(1));
      if (room) room.classList.toggle('is-active', k === key);
    });
    reportAt();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.floor'), function (b) {
    b.addEventListener('click', function () { showRoom(b.getAttribute('data-room')); });
  });

  // ------------------------------------------------------------------ gate ribbon
  var gateOpen = false;
  var gateStage = el('gateStage');
  var ribbon = el('ribbon');
  var ribBand = ribbon.querySelector('.ribbon__band');
  var ribTassel = ribbon.querySelector('.ribbon__tassel');
  function openGate() {
    if (gateOpen) return;
    gateOpen = true;
    gateStage.classList.add('is-open');
    startMusic();
    reportAt();
    window.setTimeout(function () { if (stage === 'gate') show('tower'); }, reduce ? 60 : 1050);
  }
  function ribbonSnap() {
    ribBand.style.transform = '';
    ribTassel.style.transform = '';
  }
  var ribDrag = false, ribStartY = 0, ribDy = 0, ribMoved = false;
  ribbon.addEventListener('pointerdown', function (e) {
    if (gateOpen) return;
    if (e.button !== undefined && e.button !== 0) return;
    ribDrag = true; ribMoved = false; ribStartY = e.clientY; ribDy = 0;
    try { ribbon.setPointerCapture(e.pointerId); } catch (_) {}
    if (e.preventDefault) e.preventDefault();
  });
  ribbon.addEventListener('pointermove', function (e) {
    if (!ribDrag) return;
    ribDy = Math.max(0, Math.min(130, e.clientY - ribStartY));
    if (ribDy > 6) ribMoved = true;
    ribBand.style.transform = 'translateY(' + (ribDy * 0.7).toFixed(0) + 'px) scaleY(' + (1 + ribDy / 240).toFixed(3) + ')';
    ribTassel.style.transform = 'translateY(' + ribDy.toFixed(0) + 'px)';
  });
  function ribbonEnd() {
    if (!ribDrag) return;
    ribDrag = false;
    if (ribDy >= 40 || !ribMoved) { openGate(); return; }
    ribbonSnap();
  }
  ribbon.addEventListener('pointerup', ribbonEnd);
  ribbon.addEventListener('pointercancel', ribbonEnd);
  ribbon.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); openGate(); }
  });

  // ------------------------------------------------------------------ 4F letter
  var paras = message.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
  if (!paras.length) paras = [T.noMessage];
  var bodyEl = el('letterBody');
  paras.forEach(function (text) {
    var p = document.createElement('p');
    p.textContent = text;
    p.hidden = true;
    bodyEl.appendChild(p);
  });
  el('letterHi').textContent = (EN ? 'Dear ' : 'Hai ') + recipient + ',';
  if (sender) { el('letterSignName').textContent = sender; } else { el('letterSignName').hidden = true; }
  if (dateText) { el('letterDate').textContent = dateText; } else { el('letterDate').hidden = true; }

  var letterOpened = false, paraIdx = 0;
  function showPara(idx, animate) {
    var nodes = bodyEl.children;
    if (!nodes.length) return;
    if (idx >= nodes.length) idx = nodes.length - 1;
    paraIdx = idx;
    var node = nodes[idx];
    node.hidden = false;
    if (animate) {
      node.classList.remove('is-new');
      void node.offsetWidth;
      node.classList.add('is-new');
    }
    var more = idx < nodes.length - 1;
    el('letterNext').hidden = !more;
    el('letterSign').hidden = more;
    el('nextPara').setAttribute('aria-label', T.nextPara);
    reportAt();
  }
  function openLetter() {
    if (letterOpened) return;
    letterOpened = true;
    el('envBtn').classList.add('is-open');
    el('envBtn').setAttribute('aria-expanded', 'true');
    el('envBtn').disabled = true;
    reportAt();
    window.setTimeout(function () {
      el('envBtn').hidden = true;
      el('letterPaper').hidden = false;
      showPara(0, true);
      markDone('letter');
    }, reduce ? 40 : 620);
  }
  el('envBtn').addEventListener('click', openLetter);
  el('nextPara').addEventListener('click', function () {
    if (paraIdx < bodyEl.children.length - 1) { showPara(paraIdx + 1, true); }
    else { el('letterNext').hidden = true; }
  });

  // ------------------------------------------------------------------ 3F gallery
  var deck = el('deck');
  var deckCount = el('deckCount');
  var notes = T.noteQuotes.map(function (q) { return { type: 'note', quote: q }; });
  var deckItems = photos.length
    ? photos.map(function (src) { return { type: 'photo', src: src }; })
    : notes;
  var cur = 0;
  var deckMoved = false;

  function buildDeck() {
    deck.textContent = '';
    if (!deckItems.length) deckItems = notes;
    deckItems.forEach(function (it, i) {
      var node;
      if (it.type === 'photo') {
        node = document.createElement('button');
        node.type = 'button';
        node.className = 'pcard';
        var img = document.createElement('img');
        img.alt = T.photoAlt + ' ' + (i + 1);
        img.loading = 'lazy';
        img.decoding = 'async';
        img.addEventListener('load', report);
        img.addEventListener('error', function () {
          var idx = deckItems.indexOf(it);
          if (idx > -1) deckItems.splice(idx, 1);
          if (!deckItems.length) deckItems = notes.slice();
          cur = Math.max(0, Math.min(cur, deckItems.length - 1));
          buildDeck();
          report();
        });
        img.src = it.src;
        node.appendChild(img);
        var cap = document.createElement('span');
        cap.className = 'pcap';
        var b = document.createElement('b');
        b.textContent = T.capPre + ' ' + (i + 1);
        var line = document.createElement('span');
        cap.appendChild(b);
        cap.appendChild(line);
        node.appendChild(cap);
        node.setAttribute('aria-label', T.ariaZoom.replace('{n}', String(i + 1)));
        node.addEventListener('click', function () {
          if (deckMoved) return;
          if (i === cur) openLightbox(it); else setCur(i);
        });
        node.setAttribute('data-index', String(i));
      } else {
        node = document.createElement('div');
        node.className = 'pcard pcard--note';
        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'pc-star');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('viewBox', '0 0 24 24');
        var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('href', '#star4');
        svg.appendChild(use);
        var quote = document.createElement('p');
        quote.className = 'pc-quote';
        quote.textContent = it.quote;
        node.appendChild(svg);
        node.appendChild(quote);
      }
      deck.appendChild(node);
    });
    layoutDeck();
  }
  function layoutDeck() {
    var n = deckItems.length;
    if (!n) return;
    cur = ((cur % n) + n) % n;
    var cards = deck.children;
    for (var i = 0; i < cards.length; i += 1) {
      var d = i - cur;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      var ad = Math.abs(d);
      cards[i].style.setProperty('--d', String(d));
      cards[i].style.setProperty('--ad', String(Math.min(ad, 4)));
      cards[i].style.setProperty('--z', String(20 - ad));
      cards[i].style.setProperty('--o', ad > 2 ? '0' : '1');
      cards[i].style.setProperty('--drag', '0');
      if (cards[i].tagName === 'BUTTON') cards[i].tabIndex = ad === 0 ? 0 : -1;
    }
    deckCount.textContent = (cur + 1) + ' / ' + n;
    el('deckPrev').disabled = n < 2;
    el('deckNext').disabled = n < 2;
  }
  function setCur(i) {
    cur = i;
    layoutDeck();
    markDone('gallery');
    report();
  }
  el('deckPrev').addEventListener('click', function () { setCur(cur - 1); });
  el('deckNext').addEventListener('click', function () { setCur(cur + 1); });

  var dragging = false, startX = 0, dragX = 0, downCard = null;
  deck.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    dragging = true; deckMoved = false; startX = e.clientX; dragX = 0;
    downCard = (e.target && e.target.closest) ? e.target.closest('.pcard') : null;
    try { deck.setPointerCapture(e.pointerId); } catch (_) {}
    if (deckItems.length > 1) deck.classList.add('is-dragging');
  });
  deck.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    dragX = e.clientX - startX;
    if (Math.abs(dragX) > 8) deckMoved = true;
    if (deckItems.length < 2) return;
    var cards = deck.children;
    for (var i = 0; i < cards.length; i += 1) cards[i].style.setProperty('--drag', dragX.toFixed(0));
  });
  function deckEnd() {
    if (!dragging) return;
    dragging = false;
    deck.classList.remove('is-dragging');
    if (deckItems.length > 1 && Math.abs(dragX) > 44) {
      setCur(cur + (dragX < 0 ? 1 : -1));
    } else {
      layoutDeck();
      if (!deckMoved && downCard) {
        // Pointer capture sends the click to the deck, so handle a tap here.
        var idx = Array.prototype.indexOf.call(deck.children, downCard);
        if (idx > -1) {
          var it = deckItems[idx];
          if (it && it.type === 'photo' && idx === cur) openLightbox(it);
          else setCur(idx);
        }
      }
    }
    downCard = null;
    window.setTimeout(function () { deckMoved = false; }, 60);
  }
  deck.addEventListener('pointerup', deckEnd);
  deck.addEventListener('pointercancel', deckEnd);

  // lightbox
  var lb = el('lightbox'), lbImg = el('lbImg'), lbOpen = false;
  function openLightbox(it) {
    if (!it || it.type !== 'photo') return;
    lbImg.src = it.src;
    lbImg.alt = T.photoAlt;
    el('lbCap').textContent = (sender ? T.capPre + ' \u00b7 ' + recipient : T.capPre);
    lb.hidden = false;
    lbOpen = true;
    markDone('gallery');
    try { el('lbClose').focus(); } catch (e) {}
  }
  function closeLightbox() {
    if (!lbOpen) return;
    lbOpen = false;
    lb.hidden = true;
    lbImg.removeAttribute('src');
  }
  el('lbClose').addEventListener('click', closeLightbox);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lbOpen) closeLightbox(); });
  buildDeck();

  // ------------------------------------------------------------------ hold buttons
  function bindHold(btn, ms, onDone) {
    var active = false, start = 0, raf = 0, finished = false;
    function step(ts) {
      if (!active) return;
      var p = Math.min(1, (ts - start) / ms);
      btn.style.setProperty('--p', p.toFixed(3));
      if (p >= 1) {
        active = false;
        finished = true;
        btn.classList.remove('is-holding');
        btn.classList.add('is-done');
        btn.setAttribute('aria-disabled', 'true');
        onDone();
      } else {
        raf = window.requestAnimationFrame(step);
      }
    }
    function begin() {
      if (finished || active) return;
      active = true;
      start = (window.performance && performance.now) ? performance.now() : Date.now();
      btn.classList.add('is-holding');
      raf = window.requestAnimationFrame(function (ts) {
        if (!start) return;
        step(typeof ts === 'number' ? ts : Date.now());
      });
    }
    function end() {
      if (!active) return;
      active = false;
      window.cancelAnimationFrame(raf);
      btn.classList.remove('is-holding');
      if (!finished) btn.style.setProperty('--p', '0');
    }
    btn.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      begin();
    });
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('lostpointercapture', end);
    btn.addEventListener('keydown', function (e) {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); begin(); }
    });
    btn.addEventListener('keyup', function (e) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); end(); }
    });
    btn.addEventListener('blur', end);
    return {
      reset: function () {
        active = false;
        finished = false;
        window.cancelAnimationFrame(raf);
        btn.classList.remove('is-holding', 'is-done');
        btn.removeAttribute('aria-disabled');
        btn.style.setProperty('--p', '0');
      }
    };
  }

  // ------------------------------------------------------------------ 2F window
  var windowFrame = el('windowFrame');
  var windowView = el('windowView');
  var skySvg = '<svg viewBox="0 0 400 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<defs><linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d3563"/><stop offset="1" stop-color="#0a1630"/></linearGradient></defs>' +
    '<rect width="400" height="440" fill="url(#gSky)"/>' +
    '<circle cx="268" cy="120" r="34" fill="#f3e2b7" opacity=".9"/>' +
    '<circle cx="256" cy="112" r="34" fill="#14264a"/>' +
    '<path d="M0 350 C70 322 130 344 200 350 C270 356 340 330 400 344 L400 440 L0 440 Z" fill="#081226"/>' +
    '<path d="M60 344 L74 280 L88 344 Z M96 350 L108 300 L120 350 Z M300 346 L314 286 L328 346 Z" fill="#0b1730"/>' +
    '<g fill="#f8ebcb"><circle cx="64" cy="86" r="2"/><circle cx="122" cy="150" r="1.6"/><circle cx="184" cy="72" r="2.2"/><circle cx="322" cy="196" r="1.8"/><circle cx="216" cy="212" r="1.4"/><circle cx="92" cy="226" r="1.5"/><circle cx="342" cy="66" r="1.8"/><circle cx="156" cy="252" r="1.3"/></g>' +
    '<path d="M196 60 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#f1d69b" opacity=".9"/>' +
    '<path d="M86 130 l2.2 6 6 2.2 -6 2.2 -2.2 6 -2.2 -6 -6 -2.2 6 -2.2z" fill="#f1d69b" opacity=".7"/>' +
    '</svg>';
  (function buildWindowView() {
    if (photos.length) {
      windowView.classList.add('is-photo');
      var img = document.createElement('img');
      img.alt = T.photoAlt;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('load', report);
      img.addEventListener('error', function () {
        img.remove();
        windowView.classList.remove('is-photo');
        windowView.innerHTML = skySvg;
      });
      img.src = photos[0];
      windowView.appendChild(img);
    } else {
      windowView.innerHTML = skySvg;
    }
  })();

  var curtainBtn = el('curtainBtn');
  var curtainHold = bindHold(curtainBtn, reduce ? 260 : 1100, function () {
    windowFrame.classList.add('is-open');
    markDone('window');
    if (hiddenNote) el('hiddenStar').hidden = false;
    reportAt();
  });
  el('hiddenStar').addEventListener('click', function () {
    if (!hiddenNote) return;
    el('secretText').textContent = hiddenNote;
    var by = el('secretBy');
    if (sender) { by.textContent = T.secretBy.replace('{sender}', sender); by.hidden = false; } else { by.hidden = true; }
    el('scrollNote').hidden = false;
    reportAt();
    try { el('scrollNote').scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); } catch (e) {}
  });

  // ------------------------------------------------------------------ 1F gift
  var giftOpened = false;
  el('giftBtn').addEventListener('click', function () {
    if (giftOpened) return;
    giftOpened = true;
    el('giftBtn').classList.add('is-open');
    el('giftBtn').setAttribute('aria-expanded', 'true');
    el('giftHint').textContent = T.giftOpened;
    window.setTimeout(function () {
      el('giftReveal').hidden = false;
      reportAt();
    }, reduce ? 40 : 420);
    markDone('table');
    reportAt();
  });

  // ------------------------------------------------------------------ 3 — peak
  var peakStage = el('peakStage');
  var blowHold = bindHold(el('blowBtn'), reduce ? 280 : 1250, function () {
    peakStage.classList.add('is-blown');
    el('blowWrap').hidden = true;
    burst(38);
    reportAt();
    window.setTimeout(function () {
      el('peakDone').hidden = false;
      reportAt();
    }, reduce ? 60 : 1150);
  });

  el('toPeak').addEventListener('click', function () {
    if (el('toPeak').disabled) return;
    if (audio && audio.paused && !voiceOn) startMusic();
    show('peak');
  });
  el('toEnd').addEventListener('click', function () {
    if (audio && audio.paused && !voiceOn) startMusic();
    show('end');
    burst(18);
  });

  // ------------------------------------------------------------------ replay
  function resetAll() {
    if (audio) { try { audio.pause(); audio.currentTime = 0; } catch (e) {} }
    if (voiceAudio) { try { voiceAudio.pause(); voiceAudio.currentTime = 0; } catch (e) {} }
    closeLightbox();
    burst(0);
    done = { letter: false, gallery: false, window: false, table: false };
    Array.prototype.forEach.call(document.querySelectorAll('.floor'), function (b) { b.classList.remove('is-done'); });
    el('towerProgress').textContent = T.progress.replace('{done}', '0');
    el('toPeak').disabled = true;
    el('peakHint').textContent = T.peakLocked;

    gateOpen = false;
    gateStage.classList.remove('is-open');
    ribbonSnap();

    letterOpened = false;
    paraIdx = 0;
    el('envBtn').hidden = false;
    el('envBtn').disabled = false;
    el('envBtn').classList.remove('is-open');
    el('envBtn').setAttribute('aria-expanded', 'false');
    el('letterPaper').hidden = true;
    for (var i = 0; i < bodyEl.children.length; i += 1) {
      bodyEl.children[i].hidden = true;
      bodyEl.children[i].classList.remove('is-new');
    }
    el('letterNext').hidden = true;
    el('letterSign').hidden = true;

    cur = 0;
    deckMoved = false;
    layoutDeck();

    windowFrame.classList.remove('is-open');
    curtainHold.reset();
    el('scrollNote').hidden = true;
    el('hiddenStar').hidden = true;

    giftOpened = false;
    el('giftBtn').classList.remove('is-open');
    el('giftBtn').setAttribute('aria-expanded', 'false');
    el('giftReveal').hidden = true;
    el('giftHint').textContent = T.giftHint;

    peakStage.classList.remove('is-blown');
    blowHold.reset();
    el('blowWrap').hidden = false;
    el('peakDone').hidden = true;

    syncMusic();
    syncVoice();
    showRoom('letter');
    show('gate');
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  el('replayTop').addEventListener('click', resetAll);
  el('replayBtn').addEventListener('click', resetAll);

  // ------------------------------------------------------------------ stardust
  function burst(count) {
    var layer = el('fx');
    if (!layer) return;
    layer.textContent = '';
    if (reduce || !count) return;
    var colors = ['#e2b463', '#f6e6c2', '#d98f86', '#c39344', '#f1d69b', '#b9c8e6'];
    for (var i = 0; i < count; i += 1) {
      var p = document.createElement('i');
      p.className = 'piece';
      p.style.left = (Math.random() * 100).toFixed(2) + '%';
      p.style.top = '-14px';
      p.style.width = (4 + Math.random() * 4).toFixed(1) + 'px';
      p.style.height = (6 + Math.random() * 6).toFixed(1) + 'px';
      p.style.background = colors[i % colors.length];
      if (i % 3 === 0) p.style.borderRadius = '50%';
      p.style.setProperty('--fx', ((Math.random() * 2 - 1) * 110).toFixed(0) + 'px');
      p.style.setProperty('--frot', (360 + Math.random() * 720).toFixed(0) + 'deg');
      p.style.animationDuration = (2.2 + Math.random() * 1.5).toFixed(2) + 's';
      p.style.animationDelay = (Math.random() * 0.32).toFixed(2) + 's';
      layer.appendChild(p);
    }
    window.setTimeout(function () { if (layer) layer.textContent = ''; }, 4800);
  }

  // ------------------------------------------------------------------ height bridge
  var lastH = 0, rafId = 0;
  function postHeight() {
    var app = el('app');
    if (!app) return;
    var h = Math.ceil(app.getBoundingClientRect().height);
    if (!h) return;
    lastH = h;
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'gutta:resize', height: h }, '*');
      }
    } catch (e) {}
  }
  function report() {
    if (rafId) return;
    rafId = window.requestAnimationFrame(function () {
      rafId = 0;
      var app = el('app');
      if (!app) return;
      var h = Math.ceil(app.getBoundingClientRect().height);
      if (!h || h === lastH) return;
      postHeight();
    });
  }
  function reportAt() {
    report();
    window.setTimeout(report, 150);
    window.setTimeout(report, 520);
    window.setTimeout(report, 1100);
  }

  seedSky();
  el('towerProgress').textContent = progressText().text;
  el('peakHint').textContent = T.peakLocked;
  el('giftHint').textContent = T.giftHint;

  [0, 200, 500, 900, 1400, 2000, 2800, 3800, 5000].forEach(function (ms) {
    window.setTimeout(postHeight, ms);
  });
  window.addEventListener('load', postHeight);
  window.addEventListener('resize', report);
  if ('ResizeObserver' in window) {
    try { new ResizeObserver(report).observe(el('app')); } catch (e) {}
  }
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
    document.fonts.ready.then(function () { report(); }).catch(function () {});
  }
})();
