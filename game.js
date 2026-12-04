/* ===== PIXEL QUEST · icerainbdday ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const API = (window.__API_BASE__ || '').replace(/\/$/, '');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  const clientId = store.get('lev_client_id', '') || (Math.random().toString(36).slice(2) + Date.now().toString(36));
  store.set('lev_client_id', clientId);

  const state = {
    clicks: store.get('lev_clicks', 0),
    flies: store.get('lev_flies', 0),
    unlocked: new Set(store.get('lev_achievements', [])),
    shop: store.get('lev_shop', []),
    hat: store.get('lev_hat', ''),
    pet: store.get('lev_pet', 0),
    bossWon: store.get('lev_bosswon', false) === true,
    name: store.get('lev_name', 'Гость')
  };
  if (state.unlocked.has('boss')) state.bossWon = true;
  function save() {
    store.set('lev_clicks', state.clicks);
    store.set('lev_flies', state.flies);
    store.set('lev_achievements', [...state.unlocked]);
    store.set('lev_shop', state.shop);
    store.set('lev_hat', state.hat);
    store.set('lev_pet', state.pet);
    store.set('lev_bosswon', state.bossWon);
    store.set('lev_name', state.name);
  }

  /* ---------- внешние карты ---------- */
  function openExternal(url) {
    if (!url) return;
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg && typeof tg.openLink === 'function') {
      try { tg.openLink(url, { try_instant_view: false }); return; } catch (e) { try { tg.openLink(url); return; } catch (e2) {} }
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-map-url]');
    if (!el) return;
    const url = el.dataset.mapUrl;
    if (!url) return;
    e.preventDefault();
    openExternal(url);
    unlock('map');
  });

  /* ---------- звук ---------- */
  let audio = null;
  function ac() {
    if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (audio.state === 'suspended') audio.resume();
    return audio;
  }
  function tone(freq, dur, type, vol, delay) {
    const a = ac(); if (!a) return;
    const t = a.currentTime + (delay || 0);
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.03, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function sfx(kind) {
    if (kind === 'click') { tone(520, .05, 'square', .03); tone(780, .04, 'square', .02, .045); }
    if (kind === 'yes') [523, 659, 784, 1047].forEach((f, i) => tone(f, .11, 'square', .04, i * .07));
    if (kind === 'no') [330, 247, 165].forEach((f, i) => tone(f, .16, 'triangle', .035, i * .1));
    if (kind === 'win') [659, 784, 988, 1319].forEach((f, i) => tone(f, .12, 'square', .04, i * .08));
    if (kind === 'boss') [110, 92, 73, 55].forEach((f, i) => tone(f, .3, 'sawtooth', .04, i * .17));
    if (kind === 'magic') [880, 1175, 1568].forEach((f, i) => tone(f, .08, 'sine', .03, i * .05));
    if (kind === 'dodge') { tone(180, .12, 'sawtooth', .035); tone(120, .16, 'sawtooth', .03, .09); }
  }
  let musicOn = false, musicTimer = null, step = 0;
  const BASS = [131, 131, 165, 196, 131, 165, 196, 247];
  const LEAD = [523, 659, 784, 659, 587, 698, 880, 698];
  function musicTick() {
    if (!musicOn) return;
    tone(BASS[step % 8], .24, 'triangle', .02);
    tone(LEAD[step % 8], .11, 'square', .012, .04);
    if (step % 4 === 0) tone(65, .16, 'sine', .035);
    step++;
    musicTimer = setTimeout(musicTick, 300);
  }
  const bgm = $('bgm');
  if (bgm) bgm.addEventListener('click', () => {
    musicOn = !musicOn;
    bgm.classList.toggle('on', musicOn);
    if (musicOn) { ac(); musicTick(); sfx('magic'); } else clearTimeout(musicTimer);
  });

  /* ---------- пиксельные спрайты ---------- */
  const PAL = {
    D: '#12200b', G: '#5fa53a', L: '#8fd14f', W: '#f6f1d5', E: '#0a0a0a',
    M: '#3a1d1d', B: '#d9c98a', T: '#e05a6d', R: '#e0495f',
    Y: '#ffd23e', O: '#c99a12', C: '#ff5ea8', K: '#5cc8ff', S: '#2a63a8'
  };

  const FROG = [
    '..DDDD....DDDD..',
    '.DLLLLD..DLLLLD.',
    '.DLWWED..DLWWED.',
    '.DLWWED..DLWWED.',
    'DGGGGGDDDDGGGGGD',
    'DGLLGGGGGGGGLLGD',
    'DGGGGGGGGGGGGGGD',
    'DMMMMMMMMMMMMMMD',
    'DGBBBBBBBBBBBBGD',
    'DGGBBBBBBBBBBGGD',
    '.DGGGGGGGGGGGGD.',
    'DGGD.DDDDDD.DGGD',
    'DDDD........DDDD'
  ];
  const BLINK = '.DLDDDD..DLDDDD.';

  const BOSS_ART = [
    '..DDDD....DDDD..',
    '.DRRRD....DRRRD.',
    '.DRERD....DRERD.',
    'DDDRRDDDDDDRRDDD',
    'DGGGGGGGGGGGGGGD',
    'DGLLGGGGGGGGLLGD',
    'DGGGGGGGGGGGGGGD',
    'DMMMMMMMMMMMMMMD',
    'DGRRDRRDRRDRRRGD',
    'DGGRRDRRDRRDRRGD',
    '.DGGGGGGGGGGGGD.',
    'DGGD.DDDDDD.DGGD',
    'DDDD........DDDD',
    '................'
  ];

  const HATS = [
    { id: '', name: 'БЕЗ ШАПКИ', cost: 0 },
    { id: 'party', name: 'ПАРТИЙНАЯ', cost: 30,
      rows: ['.......DD.......', '......DCCD......', '.....DCCCCD.....', '....DCCCDCCD....', '...DDDDDDDDDD...'] },
    { id: 'cap', name: 'КЕПКА', cost: 55,
      rows: ['....DDDDDDDD....', '...DKKKKKKKKD...', '..DKKKKKKKKKKD..', '.SSKKKKKKKKKKSS.', 'DDDDDDDDDDDDDDDD'] },
    { id: 'crown', name: 'КОРОНА', cost: 90,
      rows: ['.D...D....D...D.', '.YD..YD..DY..DY.', '.YYD.YYD.DYY.DYY', '.YYYYYYYYYYYYYYY', '.DDDDDDDDDDDDDDD'] }
  ];

  function art(rows, map, ox, oy) {
    let out = '';
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        const c = map[ch];
        if (!c) return;
        out += '<rect x="' + (x + ox) + '" y="' + (y + oy) + '" width="1.06" height="1.06" fill="' + c + '"/>';
      });
    });
    return out;
  }

  const frogSvg = $('frogSvg');
  let blinkT = null;
  function drawFrog(blink, tongue) {
    if (!frogSvg) return;
    const rows = FROG.slice();
    if (blink) rows[2] = BLINK;
    let out = art(rows, PAL, 0, 0);
    if (tongue) out += '<rect x="7" y="7" width="2" height="4" fill="' + PAL.T + '"/>' +
      '<rect x="6" y="11" width="4" height="2" fill="' + PAL.T + '"/>';
    const hat = HATS.find((h) => h.id === state.hat);
    if (hat && hat.rows) out += art(hat.rows, PAL, 0, -5);
    frogSvg.setAttribute('viewBox', hat && hat.rows ? '0 -5 16 18' : '0 0 16 13');
    frogSvg.innerHTML = out;
  }
  function hatPreview(id) {
    const hat = HATS.find((h) => h.id === id);
    if (!hat || !hat.rows) return '<svg viewBox="0 0 16 10"><text x="8" y="8" font-size="8" text-anchor="middle" fill="#9db08c" font-family="monospace">∅</text></svg>';
    return '<svg viewBox="0 0 16 6">' + art(hat.rows, PAL, 0, 0) + '</svg>';
  }

  /* ---------- частицы ---------- */
  const fx = document.createElement('canvas');
  fx.className = 'fx-canvas';
  document.body.appendChild(fx);
  const ctx = fx.getContext('2d');
  let parts = [], dpr = 1;
  function sizeFx() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    fx.width = innerWidth * dpr; fx.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }
  sizeFx();
  addEventListener('resize', sizeFx);

  const HEART = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
  function drawHeart(x, y, s, color) {
    ctx.fillStyle = color;
    HEART.forEach((row, ry) => [...row].forEach((c, rx) => {
      if (c === '1') ctx.fillRect(Math.round(x + rx * s), Math.round(y + ry * s), s, s);
    }));
  }
  function hearts(n) {
    if (reduced) return;
    for (let i = 0; i < (n || 16); i++) {
      parts.push({ kind: 'heart', x: Math.random() * innerWidth, y: innerHeight * (.5 + Math.random() * .45),
        vx: (Math.random() - .5) * 1.2, vy: -1.4 - Math.random() * 2, s: 2 + Math.floor(Math.random() * 3),
        c: ['#ff5ea8', '#ff8a3d', '#ffd23e', '#a6e22e'][Math.floor(Math.random() * 4)], life: 150 });
    }
  }
  function rain(n, color) {
    if (reduced) return;
    for (let i = 0; i < (n || 40); i++) {
      parts.push({ kind: 'rain', x: Math.random() * innerWidth, y: -Math.random() * innerHeight,
        vx: -0.5, vy: 5 + Math.random() * 6, s: 2, c: color || '#6aa8ff', life: 120 });
    }
  }
  function tacos(n) {
    if (reduced) return;
    for (let i = 0; i < (n || 24); i++) {
      parts.push({ kind: 'taco', x: Math.random() * innerWidth, y: -20 - Math.random() * 300,
        vx: (Math.random() - .5) * .7, vy: 1.6 + Math.random() * 2, s: 5,
        c: ['#ffd23e', '#e8a13c', '#9bd15a'][Math.floor(Math.random() * 3)], life: 220 });
    }
  }
  function confetti(n) {
    if (reduced) return;
    for (let i = 0; i < (n || 40); i++) {
      parts.push({ kind: 'taco', x: Math.random() * innerWidth, y: -20 - Math.random() * 200,
        vx: (Math.random() - .5) * 1.6, vy: 2 + Math.random() * 2.4, s: 4,
        c: ['#a6e22e', '#ff5ea8', '#5cc8ff', '#ffd23e'][Math.floor(Math.random() * 4)], life: 200 });
    }
  }
  const FW_COLORS = ['#a6e22e', '#ff5ea8', '#5cc8ff', '#ffd23e', '#ff8a3d', '#c9a0ff'];
  function firework(x, y) {
    if (reduced) return;
    const cx = x != null ? x : innerWidth * (.15 + Math.random() * .7);
    const cy = y != null ? y : innerHeight * (.12 + Math.random() * .38);
    const col = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
    const n = 24 + Math.floor(Math.random() * 14);
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 / n) * i + Math.random() * 0.4;
      const sp = 1.8 + Math.random() * 2.8;
      parts.push({ kind: 'spark', x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        s: 3, c: col, life: 50 + Math.floor(Math.random() * 35), max: 85 });
    }
    for (let i = 0; i < 6; i++) {
      parts.push({ kind: 'spark', x: cx, y: cy, vx: (Math.random() - .5) * 1.2, vy: (Math.random() - .5) * 1.2,
        s: 4, c: '#f6f1d5', life: 26, max: 26 });
    }
  }
  function loop() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts.forEach((p) => {
      if (p.kind === 'spark') { p.vy += 0.055; p.vx *= 0.985; p.vy *= 0.985; }
      p.x += p.vx; p.y += p.vy; p.life--;
      if (p.kind === 'spark') {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / (p.max * 0.55)));
        ctx.fillStyle = p.c;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
        ctx.globalAlpha = 1;
      }
      if (p.kind === 'heart') drawHeart(p.x, p.y, p.s, p.c);
      if (p.kind === 'rain') { ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s * 4); }
      if (p.kind === 'taco') { ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s * 2, p.s); }
    });
    parts = parts.filter((p) => p.life > 0 && p.y < innerHeight + 40);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---------- режим 13.12 ---------- */
  const PARTY_START = new Date('2026-12-13T00:00:00+03:00');
  const PARTY_END = new Date('2026-12-14T00:00:00+03:00');
  const partyForced = /[?&#]party/.test(location.href);
  const partyMode = partyForced || (Date.now() >= PARTY_START.getTime() && Date.now() < PARTY_END.getTime());
  function startParty() {
    document.body.classList.add('party');
    const flag = $('partyFlag');
    if (flag) flag.hidden = false;
    if (reduced) return;
    setTimeout(() => { firework(); confetti(30); }, 500);
    setInterval(() => {
      if (document.hidden) return;
      firework();
      if (Math.random() < .45) firework();
      if (Math.random() < .3) confetti(14);
      if (Math.random() < .18) hearts(8);
    }, 1150);
  }

  /* ---------- уведомления ---------- */
  function toast(text) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = text;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2300);
  }
  function haptic(style) { try { window.Telegram?.WebApp?.HapticFeedback?.impactOccurred(style || 'light'); } catch (e) {} }

  /* ---------- HUD ---------- */
  function refreshHud() {
    if ($('clickCount')) $('clickCount').textContent = state.clicks;
    if ($('flyCount')) $('flyCount').textContent = state.flies;
    const b = $('balanceFlies');
    if (b) b.textContent = state.flies;
    const btn = $('petEvolve');
    if (btn) {
      const next = PETS[state.pet + 1];
      btn.disabled = !next || state.flies < next.cost;
      btn.textContent = next ? 'ЭВОЛЮЦИЯ · ' + next.cost + ' МУХ' : 'МАКС. УРОВЕНЬ';
    }
  }

  /* ---------- достижения ---------- */
  const ACH = [
    { id: 'first', icon: '🐸', title: 'ПЕРВЫЙ КВАК', desc: 'Нажать на лягушку' },
    { id: 'ten', icon: '✋', title: 'ДРУГ ЖАБЫ', desc: '10 нажатий' },
    { id: 'minecraft', icon: '⛏', title: 'БЛОКЧЕЙН', desc: '18 нажатий · меняет фон' },
    { id: 'turbo', icon: '⚡', title: 'ТУРБО-КВАК', desc: '6 быстрых кликов подряд' },
    { id: 'boss', icon: '👑', title: 'УСПОКОИТЕЛЬ', desc: 'Победить босса' },
    { id: 'map', icon: '🗺', title: 'К НАМ ЕДУТ', desc: 'Открыть карту точки сбора' },
    { id: 'chest', icon: '🧰', title: 'ТАЙНА', desc: 'Потрогать сундук' },
    { id: 'rsvp', icon: '💌', title: 'ОТВЕТИЛ', desc: 'Ответить на приглашение' },
    { id: 'first_rsvp', icon: '🥇', title: 'ПЕРВЫЙ ГОСТЬ', desc: 'Ответить «приду» раньше всех' },
    { id: 'clicker', icon: '🧢', title: 'ГАРДЕРОБ', desc: 'Открыть скины' },
    { id: 'shop', icon: '👑', title: 'МОДНИК', desc: 'Надеть любую шапку' },
    { id: 'pet', icon: '🥚', title: 'ПИТОМЕЦ', desc: 'Эволюция питомца' },
    { id: 'wish', icon: '💬', title: 'ЛЕТОПИСЕЦ', desc: 'Оставить пожелание' },
    { id: 'quest', icon: '🎲', title: 'ЗАДАНИЕ', desc: 'Крутить задание на вечер' },
    { id: 'vote', icon: '🗳', title: 'ГОЛОС', desc: 'Проголосовать за затею' },
    { id: 'storm', icon: '⛈', title: 'ГРОЗОВОЙ', desc: 'Konami-код' },
    { id: 'waffle', icon: '🧇', title: 'ВАФЕЛЬНЫЙ', desc: 'Секретное слово' }
  ];
  let feedItems = [];
  function renderAch() {
    const grid = $('achGrid');
    if (!grid) return;
    grid.innerHTML = ACH.map((a) => '<div class="ach-card ' + (state.unlocked.has(a.id) ? 'on' : '') + '">' +
      '<div class="ach-icon">' + a.icon + '</div>' +
      '<div class="ach-title">' + a.title + '</div>' +
      '<div class="ach-desc">' + (state.unlocked.has(a.id) ? 'ПОЛУЧЕНО' : a.desc) + '</div></div>').join('');
    const cnt = $('achCount');
    if (cnt) cnt.textContent = state.unlocked.size + '/' + ACH.length;
  }
  function renderFeed() {
    const feed = $('achFeed');
    if (!feed) return;
    if (!feedItems.length) { feed.innerHTML = '<span>Пока пусто</span>'; return; }
    feed.innerHTML = feedItems.slice(0, 10).map((a) =>
      '<div><b>' + esc(a.name) + '</b> — ' + esc(a.title) + ' <span style="opacity:.6">' + fmt(a.at) + '</span></div>').join('');
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function fmt(iso) {
    try { return new Date(iso).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  }
  function unlock(id) {
    if (state.unlocked.has(id)) return;
    const a = ACH.find((x) => x.id === id);
    if (!a) return;
    state.unlocked.add(id);
    save(); renderAch(); sfx('win'); toast('ДОСТИЖЕНИЕ: ' + a.title);
    if (API) {
      fetch(API + '/api/achievements', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: clientId, name: state.name, id: id, title: a.title })
      }).then(loadFeed).catch(() => {});
    }
  }
  function loadFeed() {
    if (!API) return;
    fetch(API + '/api/achievements').then((r) => r.json()).then((d) => {
      feedItems = (d.items || []);
      renderFeed();
    }).catch(() => {});
  }

  /* ---------- гости / RSVP ---------- */
  let guests = { going: [], not_going: [], going_details: [], not_going_details: [], me: null };
  let localGuests = store.get('lev_local_guests', []);
  function paintGuests() {
    const g = $('goingList'), n = $('notList');
    if (!g || !n) return;
    const build = (el, names, details, empty, medals) => {
      el.innerHTML = '';
      if (!names.length) {
        const li = document.createElement('li');
        li.className = 'empty'; li.textContent = empty; el.appendChild(li);
        return;
      }
      names.forEach((name, i) => {
        const li = document.createElement('li');
        if (medals) {
          const mark = i === 0 ? '🥇' : i === 1 ? '🥈' : (i === names.length - 1 && names.length > 2 ? '🏁' : '');
          if (mark) {
            const md = document.createElement('span');
            md.className = 'medal'; md.textContent = mark;
            li.appendChild(md);
          }
        }
        li.appendChild(document.createTextNode(name));
        const d = details[i];
        if (d && d.at) {
          const meta = document.createElement('span');
          meta.className = 'guest-meta';
          meta.textContent = fmt(d.at);
          li.appendChild(meta);
        }
        el.appendChild(li);
      });
    };
    build(g, guests.going, guests.going_details, 'Пока никого', true);
    build(n, guests.not_going, guests.not_going_details, 'Таких нет', false);
    paintPodium(guests.going_details || []);
    if ($('goingCount')) $('goingCount').textContent = guests.going.length;
    if ($('notCount')) $('notCount').textContent = guests.not_going.length;
  }
  function paintPodium(details) {
    const box = $('podium');
    if (!box) return;
    const list = (details || []).filter((d) => d && d.name);
    if (!list.length) {
      box.innerHTML = '<div class="podium-row empty"><span class="podium-rank">ПУСТО</span>' +
        '<span class="podium-name">Ещё никто не ответил — стань первым</span></div>';
      return;
    }
    const row = (cls, rank, item) => item
      ? '<div class="podium-row ' + cls + '"><span class="podium-rank">' + rank + '</span>' +
        '<span class="podium-name">' + esc(item.name) + '</span>' +
        '<span class="podium-time">' + (item.at ? fmt(item.at) : '') + '</span></div>'
      : '';
    const parts = [row('', 'ПЕРВЫЙ', list[0])];
    if (list.length > 2) parts.push(row('second', 'ВТОРОЙ', list[1]));
    if (list.length > 1) parts.push(row('last', 'ПОСЛЕДНИЙ', list[list.length - 1]));
    box.innerHTML = parts.join('');
  }

  const PARTY_AT = new Date('2026-12-13T09:45:00+03:00');
  function paintCountdown() {
    const el = $('partyCountdown');
    if (!el) return;
    const diff = PARTY_AT - new Date();
    if (diff <= 0) { el.textContent = 'ПРАЗДНИК УЖЕ ИДЁТ. КВА!'; return; }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    el.textContent = 'ДО ВСТРЕЧИ: ' + d + ' ' + plural(d, 'ДЕНЬ', 'ДНЯ', 'ДНЕЙ') + ' · ' + h + ' Ч ' + String(m).padStart(2, '0') + ' МИН';
  }
  paintCountdown();
  setInterval(paintCountdown, 30000);

  async function loadGuests() {
    if (!API) { paintGuests(); return; }
    try {
      const r = await fetch(API + '/api/rsvp?client_id=' + encodeURIComponent(clientId));
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      guests = Object.assign(guests, d);
      if (d.me && !$('guestName').value) $('guestName').value = d.me.name;
      paintGuests();
    } catch (e) { paintGuests(); }
  }
  function setStatus(msg, err) {
    const el = $('rsvpStatus');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('err', !!err);
  }
  const form = $('rsvpForm');
  if (form) {
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const going = ev.submitter ? ev.submitter.dataset.going === '1' : true;
      const name = ($('guestName').value || '').trim();
      if (!name) { setStatus('Напиши имя, чтобы Лев знал, кто ответил.', true); $('guestName').focus(); return; }
      if (/вафл|waffle/i.test(name)) {
        const inp = $('guestName');
        if (inp) inp.value = '';
        unlock('waffle');
        tacos(30); confetti(16); sfx('magic');
        toast('КОД-СЛОВО ПРИНЯТ: ВАФЛЯ');
        setStatus('КОД ПРИНЯТ. В СПИСКЕ ТЕБЯ НЕТ — ЭТО СЕКРЕТ.', false);
        haptic('heavy');
        return;
      }
      state.name = name; save();
      const btns = form.querySelectorAll('button[data-going]');
      btns.forEach((b) => (b.disabled = true));
      setStatus('СОХРАНЯЮ...');
      try {
        if (!API) throw new Error('no api');
        const res = await fetch(API + '/api/rsvp', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: name, going: going, client_id: clientId })
        });
        if (!res.ok) throw new Error(res.status);
        const d = await res.json();
        guests = Object.assign(guests, d);
        paintGuests();
        if (going && (d.first ? d.first.name === name : (d.going || [])[0] === name)) {
          unlock('first_rsvp');
          toast('ТЫ ПЕРВЫЙ ГОСТЬ!');
        }
        setStatus(going ? 'УРА! ЖДЁМ ТЕБЯ 13.12 В 09:45.' : 'ЖАЛЬ! ЕСЛИ ПЛАНЫ ИЗМЕНЯТСЯ — ПРОСТО НАЖМИ «ПРИДУ».');
      } catch (e) {
        localGuests = localGuests.filter((x) => x.name !== name);
        localGuests.push({ name: name, going: going, at: new Date().toISOString() });
        localGuests.sort((a, b) => new Date(a.at) - new Date(b.at));
        store.set('lev_local_guests', localGuests);
        const goingLocal = localGuests.filter((x) => x.going);
        guests.going = goingLocal.map((x) => x.name);
        guests.not_going = localGuests.filter((x) => !x.going).map((x) => x.name);
        guests.going_details = goingLocal;
        guests.not_going_details = localGuests.filter((x) => !x.going);
        paintGuests();
        if (going && goingLocal[0] && goingLocal[0].name === name) unlock('first_rsvp');
        setStatus('СОХРАНЕНО НА ЭТОМ УСТРОЙСТВЕ. СВЯЗЬ С СЕРВЕРОМ ПРОПАЛА.', true);
      } finally {
        btns.forEach((b) => (b.disabled = false));
      }
      if (going) { hearts(24); sfx('yes'); } else { rain(36); sfx('no'); }
      unlock('rsvp');
      haptic('medium');
    });
  }

  /* ---------- питомец ---------- */
  const PETS = [
    { icon: '🟢', name: 'СЛИЗЕНЬ', cost: 0 },
    { icon: '🐸', name: 'ЛЯГУШОНОК', cost: 40 },
    { icon: '🐲', name: 'БОЛОТНЫЙ ДРАКОН', cost: 120 },
    { icon: '👾', name: 'КОСМИЧЕСКИЙ ЗВЕРЬ', cost: 240 }
  ];
  function renderPet() {
    const p = PETS[state.pet] || PETS[0];
    if ($('petIcon')) $('petIcon').textContent = p.icon;
    if ($('petName')) $('petName').textContent = p.name;
    const next = PETS[state.pet + 1];
    if ($('petDesc')) $('petDesc').textContent = next ? 'Следующая форма: ' + next.name : 'Максимальная форма. Он доволен.';
    refreshHud();
  }
  const petBtn = $('petEvolve');
  if (petBtn) petBtn.addEventListener('click', () => {
    const next = PETS[state.pet + 1];
    if (!next) return;
    if (state.flies < next.cost) { toast('НЕ ХВАТАЕТ МУХ'); sfx('no'); return; }
    state.flies -= next.cost;
    state.pet++;
    save(); renderPet(); sfx('win'); confetti(28);
    toast('ЭВОЛЮЦИЯ: ' + next.name);
    unlock('pet');
  });

  /* ---------- клики ---------- */
  let heat = 0, bossLock = false;
  const PHRASES = ['КВА!', 'ЖДУ!', '13.12!', 'КВА-КВА', 'ОБУВЬ!', 'МУХУ!'];
  let phraseIdx = 0;

  function updateHeat() {
    const fill = $('heatFill'), label = $('heatLabel'), summon = $('bossSummon');
    if (state.bossWon) {
      const L = levelInfo();
      if (fill) { fill.classList.add('lvl'); fill.style.width = L.pct.toFixed(1) + '%'; }
      if (label) label.textContent = 'УРОВЕНЬ ' + L.age + ' · ' + Math.floor(L.pct) + '% ДО ' + L.next;
      if (summon) summon.hidden = false;
      return;
    }
    if (summon) summon.hidden = true;
    if (fill) { fill.classList.remove('lvl'); fill.style.width = (heat / 10 * 100) + '%'; }
    if (label) label.textContent = bossLock ? 'БОСС ЗДЕСЬ · УСПОКОЙ ЕГО' : 'ЖМИ НА ЛЯГУШКУ · ' + heat + '/10 ДО БОССА';
  }

  function petBonusClicks() { return state.pet > 0 ? state.pet : 0; }

  function onFrogClick() {
    state.clicks++;
    state.flies += 1 + petBonusClicks();
    save(); refreshHud();

    const b = $('bubble');
    if (b) {
      b.textContent = PHRASES[phraseIdx++ % PHRASES.length];
      b.classList.remove('pop');
      void b.offsetWidth;
      b.classList.add('pop');
    }
    drawFrog(false, true);
    clearTimeout(blinkT);
    blinkT = setTimeout(() => drawFrog(false, false), 240);
    sfx('click');
    haptic('light');

    if (state.clicks === 1) unlock('first');
    if (state.clicks === 10) unlock('ten');
    if (state.clicks === 18) { document.body.classList.add('minecraft'); unlock('minecraft'); toast('ФОН ИЗМЕНЁН: MINECRAFT'); sfx('magic'); }

    if (!bossLock && !state.bossWon) {
      heat = Math.min(10, heat + 1);
      updateHeat();
      if (heat >= 10) { bossLock = true; updateHeat(); setTimeout(startBoss, 320); }
    }

    // турбо: 6 быстрых кликов
    const now = Date.now();
    taps = taps.filter((t) => now - t < 2600);
    taps.push(now);
    if (taps.length >= 6 && !turbo) startTurbo();
  }

  let taps = [], turbo = false;
  function startTurbo() {
    turbo = true;
    sfx('magic'); haptic('heavy');
    toast('ТУРБО-КВАК! 10 СЕКУНД');
    unlock('turbo');
    const b = $('frog');
    if (b) b.style.filter = 'drop-shadow(0 0 12px #ffd23e)';
    setTimeout(() => {
      turbo = false;
      if (b) b.style.filter = '';
    }, 10000);
  }

  const frogBtn = $('frog');
  if (frogBtn) {
    frogBtn.addEventListener('click', () => {
      onFrogClick();
      if (turbo) { state.flies += 2; save(); refreshHud(); }
    });
    let pressTimer = null;
    frogBtn.addEventListener('pointerdown', () => {
      pressTimer = setTimeout(() => { storm(); unlock('storm'); toast('ГРОЗА!'); }, 850);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => frogBtn.addEventListener(ev, () => clearTimeout(pressTimer)));
  }

  function storm() {
    rain(70);
    document.body.classList.add('storm');
    setTimeout(() => document.body.classList.remove('storm'), 4000);
  }

  /* ---------- скины (только шапки) ---------- */
  const skinsModal = document.createElement('div');
  skinsModal.className = 'modal';
  skinsModal.id = 'skinsModal';
  skinsModal.hidden = true;
  skinsModal.innerHTML =
    '<div class="modal-card">' +
      '<div class="modal-head"><div class="modal-title">СКИНЫ</div>' +
        '<button class="modal-close" data-close="1" type="button">X</button></div>' +
      '<div class="balance">МУХИ: <b id="balanceFlies">0</b></div>' +
      '<div class="section-label">ШАПКИ ДЛЯ ЛЯГУШКИ</div>' +
      '<div class="skin-grid" id="skinGrid"></div>' +
      '<p class="modal-note">Мухи капают за клики по лягушке, победу над боссом и питомца.</p>' +
    '</div>';
  document.body.appendChild(skinsModal);

  function renderSkins() {
    const grid = $('skinGrid');
    if (!grid) return;
    grid.innerHTML = HATS.map((h) => {
      const owned = h.cost === 0 || state.shop.includes(h.id);
      const active = state.hat === h.id;
      return '<button class="skin-card ' + (owned ? 'owned' : 'locked') + (active ? ' active' : '') + '" data-hat="' + h.id + '" type="button">' +
        hatPreview(h.id) +
        '<b>' + h.name + '</b>' +
        '<small>' + (active ? 'НАДЕТО' : owned ? 'НАДЕТЬ' : h.cost + ' МУХ') + '</small></button>';
    }).join('');
    if ($('balanceFlies')) $('balanceFlies').textContent = state.flies;
  }
  function openSkins() {
    skinsModal.hidden = false;
    renderSkins();
    unlock('clicker');
    sfx('magic');
  }
  const skinsOpen = $('skinsOpen');
  if (skinsOpen) skinsOpen.addEventListener('click', openSkins);

  skinsModal.addEventListener('click', (e) => {
    if (e.target.dataset.close || e.target === skinsModal) { skinsModal.hidden = true; return; }
    const card = e.target.closest('[data-hat]');
    if (!card) return;
    const id = card.dataset.hat;
    const hat = HATS.find((h) => h.id === id);
    if (!hat) return;
    if (state.shop.includes(id)) {
      state.hat = state.hat === id ? '' : id;
      save(); drawFrog(false, false); renderSkins(); sfx('click');
      if (state.hat) unlock('shop');
      return;
    }
    if (hat.cost > 0) {
      if (state.flies < hat.cost) { toast('НЕ ХВАТАЕТ МУХ'); sfx('no'); return; }
      state.flies -= hat.cost;
      state.shop.push(id);
    }
    state.hat = id;
    save(); drawFrog(false, false); renderSkins(); refreshHud();
    unlock('shop');
    sfx('win'); toast('КУПЛЕНО: ' + hat.name);
  });

  /* ---------- босс ---------- */
  /* ---------- уровень = возраст ---------- */
  const BIRTH = new Date('2009-12-13T09:45:00+03:00');
  function levelInfo() {
    const now = new Date();
    const mk = (y) => { const d = new Date(BIRTH.getTime()); d.setFullYear(y); return d; };
    let age = now.getFullYear() - BIRTH.getFullYear();
    if (now < mk(BIRTH.getFullYear() + age)) age--;
    const last = mk(BIRTH.getFullYear() + age);
    const next = mk(BIRTH.getFullYear() + age + 1);
    const pct = Math.min(100, Math.max(0, ((now - last) / (next - last)) * 100));
    const days = Math.max(0, Math.ceil((next - now) / 86400000));
    return { age: age, next: age + 1, pct: pct, days: days };
  }
  function plural(n, one, few, many) {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  /* ---------- босс ---------- */
  const bossModal = document.createElement('div');
  bossModal.className = 'modal';
  bossModal.id = 'bossModal';
  bossModal.hidden = true;
  bossModal.innerHTML =
    '<div class="modal-card">' +
      '<div class="modal-head"><div class="modal-title">ЛЯГУШКА-БОСС</div>' +
        '<button class="modal-close" data-close="1" type="button">X</button></div>' +
      '<div id="bossFight">' +
        '<svg class="boss-face" id="bossSvg" viewBox="0 0 16 13"></svg>' +
        '<div class="boss-bar"><div class="boss-fill" id="bossFill"></div></div>' +
        '<div class="boss-hp" id="bossHp"></div>' +
        '<p class="boss-text" id="bossText">БОСС ЗЛИТСЯ. КЛИКАЙ, ЧТОБЫ УСПОКОИТЬ.</p>' +
        '<button class="boss-tap" id="calmBtn" type="button">УСПОКОИТЬ</button>' +
        '<p class="modal-note">Ярость потихоньку капает сама, а клик её снимает. Каждый 15-й клик босс уворачивается. Через 30 секунд злится вдвое быстрее — не тяни.</p>' +
      '</div>' +
      '<div id="bossWin" hidden>' +
        '<div class="lvl-badge">УРОВЕНЬ <b id="lvlAge">16</b></div>' +
        '<div class="lvl-bar"><div class="lvl-fill" id="lvlFill"></div></div>' +
        '<p class="lvl-text" id="lvlPct">16 ЛЕТ · 97% ДО 17</p>' +
        '<p class="modal-note" id="lvlNote"></p>' +
        '<button class="boss-tap" id="bossAgain" type="button">ЕЩЁ РАЗ</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(bossModal);
  if ($('bossSvg')) $('bossSvg').innerHTML = art(BOSS_ART, PAL, 0, 0);

  const BOSS_START = 48;
  const BOSS_HIT = 4.1;       // сколько ярости снимает клик
  const BOSS_RISE = 3.0;     // сколько ярости капает за тик
  const BOSS_TICK = 250;     // мс
  let bossAnger = BOSS_START, bossOn = false, bossTaps = 0, bossTimer = null, bossStartAt = 0;

  function drawBoss() {
    if ($('bossFill')) $('bossFill').style.width = bossAnger + '%';
    const pips = $('bossHp');
    if (pips) {
      const on = Math.ceil(bossAnger / 10);
      pips.innerHTML = Array.from({ length: 10 }, (_, i) => '<i class="' + (i < on ? 'on' : '') + '"></i>').join('');
    }
    const txt = $('bossText');
    if (txt) {
      txt.textContent = bossAnger > 70 ? 'БОСС ОЧЕНЬ ЗОЛ.' :
        bossAnger > 40 ? 'БОСС ВОРЧИТ...' :
        bossAnger > 15 ? 'БОСС ПОЧТИ СПОКОЕН' : 'ЕЩЁ ЧУТЬ-ЧУТЬ!';
    }
  }
  function paintLevel() {
    const L = levelInfo();
    if ($('lvlAge')) $('lvlAge').textContent = L.age;
    if ($('lvlFill')) $('lvlFill').style.width = L.pct.toFixed(1) + '%';
    if ($('lvlPct')) $('lvlPct').textContent = L.age + ' ЛЕТ · ' + Math.floor(L.pct) + '% ДО ' + L.next;
    if ($('lvlNote')) {
      $('lvlNote').textContent = L.days > 0
        ? 'ДО УРОВНЯ ' + L.next + ' ОСТАЛОСЬ ' + L.days + ' ' + plural(L.days, 'ДЕНЬ', 'ДНЯ', 'ДНЕЙ')
        : 'НОВЫЙ УРОВЕНЬ ОТКРЫТ · С ДНЁМ РОЖДЕНИЯ!';
    }
  }
  function startBoss() {
    if (bossOn) return;
    bossOn = true;
    bossAnger = BOSS_START;
    bossTaps = 0;
    bossStartAt = Date.now();
    if ($('bossFight')) $('bossFight').hidden = false;
    if ($('bossWin')) $('bossWin').hidden = true;
    bossModal.hidden = false;
    drawBoss();
    sfx('boss');
    haptic('heavy');
    clearInterval(bossTimer);
    bossTimer = setInterval(() => {
      if (!bossOn) return;
      const enraged = Date.now() - bossStartAt > 30000;
      bossAnger = Math.min(100, bossAnger + BOSS_RISE * (enraged ? 1.9 : 1));
      drawBoss();
      if (bossAnger >= 100) endBoss(false);
    }, BOSS_TICK);
  }
  function endBoss(win) {
    if (!bossOn) return;
    bossOn = false;
    clearInterval(bossTimer);
    bossLock = false;
    heat = 0;
    if (win) {
      state.flies += 50;
      state.bossWon = true;
      save(); refreshHud();
      unlock('boss');
      sfx('win'); hearts(30); confetti(40);
      toast('БОСС УСПОКОЕН! +50 МУХ');
      if ($('bossFight')) $('bossFight').hidden = true;
      if ($('bossWin')) $('bossWin').hidden = false;
      paintLevel();
      updateHeat();
    } else {
      bossModal.hidden = true;
      updateHeat();
      sfx('no');
      document.body.classList.add('lava');
      setTimeout(() => document.body.classList.remove('lava'), 7000);
      toast('БОСС РАЗЛИЛ ЛАВУ И УШЁЛ. ПОПРОБУЙ СНОВА');
    }
  }
  const calmBtn = $('calmBtn');
  if (calmBtn) calmBtn.addEventListener('click', () => {
    if (!bossOn) return;
    bossTaps++;
    if (bossTaps % 11 === 0) {
      bossAnger = Math.min(100, bossAnger + 4);
      sfx('dodge');
      toast('БОСС УВЕРНУЛСЯ!');
    } else {
      bossAnger = Math.max(0, bossAnger - (BOSS_HIT + Math.random() * 1.2));
      sfx('click');
      haptic('light');
    }
    drawBoss();
    if (bossAnger <= 0) endBoss(true);
  });
  if ($('bossAgain')) $('bossAgain').addEventListener('click', () => startBoss());
  const bossSummon = $('bossSummon');
  if (bossSummon) bossSummon.addEventListener('click', () => { if (!bossOn) startBoss(); });
  bossModal.addEventListener('click', (e) => {
    if (e.target.dataset.close || e.target === bossModal) {
      if (bossOn) { bossOn = false; clearInterval(bossTimer); bossLock = false; heat = 0; updateHeat(); }
      bossModal.hidden = true;
    }
  });

  /* ---------- секреты ---------- */
  const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let seq = [], typed = '';
  addEventListener('keydown', (e) => {
    seq.push(e.key);
    seq = seq.slice(-10);
    if (seq.join(',') === konami.join(',')) {
      storm(); unlock('storm'); toast('ГРОЗА!'); seq = [];
    }
    typed = (typed + e.key).slice(-8).toUpperCase();
    if (typed.endsWith('WAFFLE')) { tacos(30); unlock('waffle'); toast('ВАФЕЛЬНЫЕ ТАКОСЫ!'); typed = ''; }
  });

  const hudEl = document.querySelector('.hud');
  let hudTaps = 0, hudTimer = null;
  if (hudEl) hudEl.addEventListener('click', (e) => {
    if (e.target.closest('#bgm')) return;
    hudTaps++;
    clearTimeout(hudTimer);
    hudTimer = setTimeout(() => (hudTaps = 0), 1200);
    if (hudTaps >= 5) { hudTaps = 0; tacos(30); unlock('waffle'); toast('ВАФЕЛЬНЫЕ ТАКОСЫ!'); }
  });


  /* ---------- гостевая книга ---------- */
  let wishes = store.get('lev_wishes', []);

  function paintWishes(items) {
    const list = $('wishList');
    if (!list) return;
    if (!items.length) { list.innerHTML = '<li class="empty">Пока пусто. Будь первым.</li>'; return; }
    list.innerHTML = items.map((w) =>
      '<li><b>' + esc(w.name) + '</b>' + esc(w.text) +
      (w.at ? '<span class="wish-time">' + fmt(w.at) + '</span>' : '') + '</li>').join('');
  }

  async function loadWishes() {
    if (!API) { paintWishes(wishes); return; }
    try {
      const r = await fetch(API + '/api/wishes?client_id=' + encodeURIComponent(clientId));
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      wishes = d.items || [];
      paintWishes(wishes);
      if (d.me && $('wishText') && !$('wishText').value) {
        $('wishText').value = d.me.text || '';
        if ($('wishName') && !$('wishName').value) $('wishName').value = d.me.name || '';
      }
    } catch (e) { paintWishes(wishes); }
  }

  const wishForm = $('wishForm');
  if (wishForm) wishForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const name = (($('wishName').value || '') || state.name || '').trim();
    const text = ($('wishText').value || '').trim();
    const st = $('wishStatus');
    if (!name || !text) { if (st) { st.textContent = 'НУЖНО ИМЯ И ПОЖЕЛАНИЕ'; st.classList.add('err'); } return; }
    if (st) { st.textContent = 'ОТПРАВЛЯЮ...'; st.classList.remove('err'); }
    const item = { name: name, text: text, at: new Date().toISOString() };
    try {
      if (!API) throw new Error('no api');
      const res = await fetch(API + '/api/wishes', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: clientId, name: name, text: text })
      });
      if (res.status === 400) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error === 'rude' ? 'rude' : 'bad');
      }
      if (!res.ok) throw new Error(res.status);
      const d = await res.json();
      wishes = d.items || wishes;
      paintWishes(wishes);
      if ($('wishText')) $('wishText').value = '';
      if (st) st.textContent = 'ЗАПИСАНО. СПАСИБО!';
      sfx('win'); confetti(18);
    } catch (e) {
      if (String(e.message) === 'rude') {
        if (st) { st.textContent = 'ДАВАЙ БЕЗ РУГАТЕЛЬСТВ'; st.classList.add('err'); }
        sfx('no');
        return;
      }
      wishes = wishes.filter((w) => w.name !== name);
      wishes.push(item);
      store.set('lev_wishes', wishes);
      paintWishes(wishes);
      if ($('wishText')) $('wishText').value = '';
      if (st) { st.textContent = 'СОХРАНЕНО НА ЭТОМ УСТРОЙСТВЕ. СВЯЗЬ С СЕРВЕРОМ ПРОПАЛА.'; st.classList.add('err'); }
    }
    unlock('wish');
  });

  /* ---------- задание на вечер ---------- */
  const QUESTS = [
    { icon: '🎤', text: 'Спой тост вместо речи — минимум четыре строчки.' },
    { icon: '📸', text: 'Собери общее фото, где все показывают язык.' },
    { icon: '🍰', text: 'Первым найди, где спрятан торт, и никому не скажи.' },
    { icon: '🎲', text: 'Придумай настолку из подручных вещей и объясни правила.' },
    { icon: '🚓', text: 'Зайди в комнату отдыха первым' },
    { icon: '🚨', text: 'Возьми секретное задание у именниника' },
    { icon: '🧩', text: 'Найди человека в такой же одежде и сделай селфи.' },
    { icon: '🎁', text: 'Скажи имениннику три слова, которые больше никто не скажет.' },
    { icon: '🎧', text: 'Поставь трек, под который все встанут.' },
    { icon: '🕹', text: 'Победи босса-лягушку на этом сайте и покажи экран.' },
    { icon: '📝', text: 'Оставь пожелание в гостевой книге ниже.' },
    { icon: '🍕', text: 'Организуй очередь за едой без толкучки.' },
    { icon: '🔮', text: 'Предскажи, кто первым уйдёт домой, и проверь.' }
  ];
  let questIdx = 0;
  function questHash(id) {
    let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 100000;
    return h;
  }
  function paintQuest() {
    const q = QUESTS[questIdx % QUESTS.length];
    if ($('questIcon')) $('questIcon').textContent = q.icon;
    if ($('questText')) $('questText').textContent = q.text;
  }
  if ($('questNext')) {
    questIdx = store.get('lev_quest_idx', questHash(clientId) % QUESTS.length) % QUESTS.length;
    paintQuest();
    $('questNext').addEventListener('click', () => {
      questIdx = (questIdx + 1) % QUESTS.length;
      store.set('lev_quest_idx', questIdx);
      paintQuest();
      sfx('click'); haptic('light');
      unlock('quest');
    });
  }

  /* ---------- голосование ---------- */
  const POLL_FALLBACK = [
    { id: 'games', title: 'НАСТОЛКИ', icon: '🎲' },
    { id: 'karaoke', title: 'КАРАОКЕ', icon: '🎤' },
    { id: 'dance', title: 'ТАНЦЫ', icon: '💃' },
    { id: 'movie', title: 'КИНО', icon: '🍿' }
  ];
  let poll = { options: [], total: 0, me: null, offline: false };
  function paintPoll() {
    const box = $('pollList');
    if (!box) return;
    if (!poll.options.length) { box.innerHTML = '<p class="note">Загружаю варианты...</p>'; return; }
    box.innerHTML = poll.options.map((o) =>
      '<button class="poll-item' + (poll.me === o.id ? ' mine' : '') + '" type="button" data-option="' + o.id + '">' +
        '<span class="poll-fill" style="width:' + o.percent + '%"></span>' +
        '<span class="poll-label">' + o.icon + ' ' + o.title + '</span>' +
        '<span class="poll-pct">' + o.percent + '%</span>' +
      '</button>').join('');
    if ($('pollStatus')) {
      const n = poll.total;
      const tail = poll.offline ? ' · ОФЛАЙН, ГОЛОСА С ЭТОГО УСТРОЙСТВА' : '';
      $('pollStatus').textContent = (n ? 'ГОЛОСОВ: ' + n + (poll.me ? ' · ТВОЙ ВЫБОР ОТМЕЧЕН' : '') : 'ПОКА НИКТО НЕ ГОЛОСОВАЛ') + tail;
    }
  }
  async function loadPoll() {
    if (!API) { paintPoll(); return; }
    try {
      const r = await fetch(API + '/api/poll?client_id=' + encodeURIComponent(clientId));
      if (!r.ok) throw new Error(r.status);
      poll = await r.json();
      paintPoll();
    } catch (e) {
      const votes = store.get('lev_votes', {});
      poll = {
        options: POLL_FALLBACK.map((o) => ({ ...o, votes: 0, percent: 0 })),
        total: 0,
        me: votes[clientId] || null,
        offline: true
      };
      if (poll.me) {
        poll.options = poll.options.map((o) => ({ ...o, votes: o.id === poll.me ? 1 : 0, percent: o.id === poll.me ? 100 : 0 }));
        poll.total = 1;
      }
      paintPoll();
    }
  }
  if ($('pollList')) $('pollList').addEventListener('click', async (ev) => {
    const btn = ev.target.closest('[data-option]');
    if (!btn) return;
    const option = btn.dataset.option;
    const prev = poll.me;
    poll.me = option;
    poll.options = poll.options.map((o) => {
      let v = o.votes || 0;
      if (prev === o.id) v--;
      if (option === o.id) v++;
      return { ...o, votes: Math.max(0, v) };
    });
    poll.total = poll.options.reduce((a, o) => a + o.votes, 0);
    poll.options = poll.options.map((o) => ({
      ...o, percent: poll.total ? Math.round((o.votes / poll.total) * 100) : 0
    }));
    paintPoll();
    sfx('click'); haptic('light');
    unlock('vote');
    try {
      if (!API) throw new Error('no api');
      const res = await fetch(API + '/api/poll', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: clientId, option: option })
      });
      if (!res.ok) throw new Error(res.status);
      await loadPoll();
    } catch (e) {
      const votes = store.get('lev_votes', {});
      votes[clientId] = option;
      store.set('lev_votes', votes);
      paintPoll();
    }
  });

  /* ---------- секретная точка ---------- */
  const REVEAL = new Date('2026-12-13T10:00:00+03:00');
  const SECRET_B64 = 'eyJuYW1lIjogIlBpeGVsIFF1ZXN0IiwgIm1ldHJvIjogItC8LiDQodC10YDQv9GD0YXQvtCy0YHQutCw0Y8gLyDQvC4g0JTQvtCx0YDRi9C90LjQvdGB0LrQsNGPIiwgImFkZHIiOiAi0JzQvtGB0LrQstCwLCDQkdC+0LvRjNGI0LDRjyDQodC10YDQv9GD0YXQvtCy0YHQutCw0Y8g0YPQuy4sIDMx0LoxLCDRhtC+0LrQvtC70YzQvdGL0Lkg0Y3RgtCw0LYiLCAicSI6ICLQnNC+0YHQutCy0LAsINCR0L7Qu9GM0YjQsNGPINCh0LXRgNC/0YPRhdC+0LLRgdC60LDRjyDRg9C70LjRhtCwLCAzMdC6MSJ9';
  let secretOpen = false;
  function revealSecret() {
    if (secretOpen) return;
    secretOpen = true;
    try {
      const bytes = Uint8Array.from(atob(SECRET_B64), (c) => c.charCodeAt(0));
      const d = JSON.parse(new TextDecoder().decode(bytes));
      const url = 'https://yandex.ru/maps/?text=' + encodeURIComponent(d.q);
      if ($('sName')) $('sName').textContent = d.name;
      if ($('sMetro')) $('sMetro').textContent = d.metro;
      if ($('sAddr')) $('sAddr').textContent = d.addr;
      if ($('sMap')) $('sMap').dataset.mapUrl = url;
      if ($('sLink')) { $('sLink').href = url; $('sLink').dataset.mapUrl = url; }
      if ($('locked')) $('locked').hidden = true;
      if ($('unlocked')) $('unlocked').hidden = false;
    } catch (e) {}
  }
  const lockedBox = $('locked');
  if (lockedBox) lockedBox.addEventListener('click', () => { unlock('chest'); sfx('click'); });
  function secretTick() {
    if (secretOpen) return;
    const el = $('lockTimer');
    const diff = REVEAL - new Date();
    if (diff <= 0) { revealSecret(); return; }
    if (!el) return;
    const s = Math.floor(diff / 1000);
    const pad = (n) => String(n).padStart(2, '0');
    const days = Math.floor(s / 86400);
    const hms = pad(Math.floor((s % 86400) / 3600)) + ':' + pad(Math.floor((s % 3600) / 60)) + ':' + pad(s % 60);
    el.textContent = days ? days + ' Д ' + hms : hms;
  }
  secretTick();
  setInterval(secretTick, 1000);

  /* ---------- старт ---------- */
  drawFrog(false, false);
  renderAch();
  renderFeed();
  renderPet();
  renderSkins();
  updateHeat();
  paintGuests();
  loadWishes();
  loadPoll();
  if (partyMode) startParty();
  loadGuests();
  loadFeed();
  setInterval(loadFeed, 30000);

  toast('КВА! ЖМИ НА ЛЯГУШКУ');
})();
