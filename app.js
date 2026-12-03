// Telegram Mini App: раскрыть на весь экран, если открыто внутри Telegram
// Скрипт Telegram грузится асинхронно и не блокирует страницу
window.initTelegram = function () {
  try {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
      tg.setHeaderColor && tg.setHeaderColor('#14200f');
      tg.setBackgroundColor && tg.setBackgroundColor('#14200f');
    }
  } catch (e) {}
};

const EVENT = new Date('2026-12-13T09:45:00+03:00');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Внешние ссылки: открывать через Telegram, если возможно ---------- */
function openExternal(url) {
  if (!url) return;
  const tg = window.Telegram && window.Telegram.WebApp;
  if (tg && typeof tg.openLink === 'function') {
    try {
      tg.openLink(url, { try_instant_view: false });
      return;
    } catch (e) {
      try { tg.openLink(url); return; } catch (e2) {}
    }
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

// Делегируем клики по всем элементам с data-map-url
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-map-url]');
  if (!el) return;
  const url = el.dataset.mapUrl;
  if (!url) return;
  e.preventDefault();
  openExternal(url);
});

/* ---------- Пиксельная лягушка ---------- */
const PAL = { D: '#1b2a12', G: '#6db33f', L: '#9bd15a', W: '#f4f4e8', E: '#101010', M: '#3a1d1d', B: '#e8d9a8', T: '#e05a6d' };
const FROG = [
  '..DDDD....DDDD..',
  '.DLLLLD..DLLLLD.',
  '.DLWEED..DLWEED.',
  '.DGGGGDDDDGGGGD.',
  'DGGGGGGGGGGGGGGD',
  'DGLLGGGGGGGGLLGD',
  'DMMMMMMMMMMMMMMD',
  'DGBBBBBBBBBBBBGD',
  'DGGBBBBBBBBBBGGD',
  '.DGGGGGGGGGGGGD.',
  'DGGD.DDDDDD.DGGD',
  'DDDD........DDDD',
  '................',
];
const BLINK_ROW = '.DLDDDD..DLDDDD.';
const svg = document.getElementById('frogSvg');

let partyHat = false;
const HAT = [
  [7, -5, 'Y'], [8, -5, 'Y'],
  [7, -4, 'R'], [8, -4, 'R'],
  [6, -3, 'R'], [7, -3, 'Y'], [8, -3, 'R'], [9, -3, 'R'],
  [6, -2, 'R'], [7, -2, 'R'], [8, -2, 'Y'], [9, -2, 'R'],
  [5, -1, 'R'], [6, -1, 'Y'], [7, -1, 'R'], [8, -1, 'R'], [9, -1, 'Y'], [10, -1, 'R'],
  [6, 0, 'D'], [7, 0, 'D'], [8, 0, 'D'], [9, 0, 'D'],
];
const HAT_PAL = { Y: '#ffd23e', R: '#ff5ea8', D: '#1b2a12' };
function drawFrog(blink, tongue) {
  const rows = FROG.slice();
  if (blink) rows[2] = BLINK_ROW;
  let out = '';
  rows.forEach((row, y) => {
    [...row].forEach((c, x) => {
      if (c !== '.') out += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${PAL[c]}"/>`;
    });
  });
  if (tongue) {
    out += `<rect x="7" y="6" width="2" height="5" fill="${PAL.T}"/><rect x="6" y="11" width="4" height="2" fill="${PAL.T}"/>`;
  }
  if (partyHat) HAT.forEach(([x, y, c]) => { out += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${HAT_PAL[c]}"/>`; });
  svg.setAttribute('viewBox', partyHat ? '0 -5 16 18' : '0 0 16 13');
  svg.innerHTML = out;
}
drawFrog(false, false);

if (!reduce) {
  setInterval(() => { drawFrog(true, false); setTimeout(() => drawFrog(false, false), 160); }, 3200);
}

const bubble = document.getElementById('bubble');
const phrases = ['КВА!', 'ЖДУ!', '13.12!', 'КВА-КВА', 'ОБУВЬ!'];
let pi = 0;
document.getElementById('frog').addEventListener('click', () => {
  bubble.textContent = phrases[pi++ % phrases.length];
  bubble.classList.add('show');
  drawFrog(false, true);
  if (document.body.classList.contains('bday')) burst(60);
  try { window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('light'); } catch (e) {}
  setTimeout(() => drawFrog(false, false), 260);
  clearTimeout(bubble._t);
  bubble._t = setTimeout(() => bubble.classList.remove('show'), 1200);
});

/* ---------- Световой пол ---------- */
const floor = document.getElementById('floor');
const COLORS = ['#a6e22e', '#3ee6c4', '#ff5ea8', '#ffd23e', '#6aa8ff'];
let tiles = [];
function buildFloor() {
  const cols = window.innerWidth < 600 ? 6 : 12;
  const size = window.innerWidth / cols;
  const rows = Math.ceil(window.innerHeight / size) + 1;
  floor.style.setProperty('--cols', cols);
  floor.innerHTML = '';
  tiles = [];
  for (let i = 0; i < cols * rows; i++) {
    const t = document.createElement('div');
    t.className = 'tile';
    floor.appendChild(t);
    tiles.push(t);
  }
}
function light(t) {
  const c = COLORS[Math.floor(Math.random() * COLORS.length)];
  t.classList.add('on');
  t.style.backgroundColor = c + '55';
  t.style.boxShadow = `inset 0 0 18px ${c}88`;
  setTimeout(() => { t.classList.remove('on'); t.style.backgroundColor = ''; t.style.boxShadow = ''; }, 700);
}
buildFloor();
let rt;
window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(buildFloor, 200); });
if (!reduce) {
  setInterval(() => { for (let k = 0; k < 3; k++) { const t = tiles[Math.floor(Math.random() * tiles.length)]; if (t) light(t); } }, 450);
}

/* ---------- Обратный отсчёт ---------- */
const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, '0');
function tick() {
  let diff = EVENT - new Date();
  if (diff <= 0) {
    ['d', 'h', 'm', 's'].forEach((k) => ($(k).textContent = '00'));
    $('timerNote').textContent = 'Квест начался! С днём рождения, Лев!';
    return;
  }
  const s = Math.floor(diff / 1000);
  $('d').textContent = pad(Math.floor(s / 86400));
  $('h').textContent = pad(Math.floor((s % 86400) / 3600));
  $('m').textContent = pad(Math.floor((s % 3600) / 60));
  $('s').textContent = pad(s % 60);
}
tick();
setInterval(tick, 1000);

/* ---------- Полоска опыта: год до 16 уровня ---------- */
const yearStart = new Date('2025-12-13T09:45:00+03:00');
const pct = Math.max(0, Math.min(100, ((new Date() - yearStart) / (EVENT - yearStart)) * 100));
requestAnimationFrame(() => { $('xpFill').style.width = pct.toFixed(1) + '%'; });
$('xpText').textContent = Math.floor(pct) + '%';
$('xpBar').setAttribute('aria-valuenow', Math.floor(pct));

/* ---------- Секретная точка: открывается 13.12.2026 в 10:00 МСК ---------- */
const REVEAL = new Date('2026-12-13T10:00:00+03:00');
// Данные закодированы, чтобы место не бросалось в глаза раньше времени
const SECRET = 'eyJuYW1lIjogIlBpeGVsIFF1ZXN0IiwgIm1ldHJvIjogItC8LiDQodC10YDQv9GD0YXQvtCy0YHQutCw0Y8gLyDQvC4g0JTQvtCx0YDRi9C90LjQvdGB0LrQsNGPIiwgImFkZHIiOiAi0JzQvtGB0LrQstCwLCDQkdC+0LvRjNGI0LDRjyDQodC10YDQv9GD0YXQvtCy0YHQutCw0Y8g0YPQuy4sIDMx0LoxLCDRhtC+0LrQvtC70YzQvdGL0Lkg0Y3RgtCw0LYiLCAicSI6ICLQnNC+0YHQutCy0LAsINCR0L7Qu9GM0YjQsNGPINCh0LXRgNC/0YPRhdC+0LLRgdC60LDRjyDRg9C70LjRhtCwLCAzMdC6MSJ9';
let revealed = false;
function reveal() {
  revealed = true;
  const bytes = Uint8Array.from(atob(SECRET), (ch) => ch.charCodeAt(0));
  const d = JSON.parse(new TextDecoder().decode(bytes));
  $('sName').textContent = d.name;
  $('sMetro').textContent = d.metro;
  $('sAddr').textContent = d.addr;

  const q = encodeURIComponent(d.q);
  const mapUrl = 'https://yandex.ru/maps/?text=' + q;

  const sMap = $('sMap');
  if (sMap) sMap.dataset.mapUrl = mapUrl;

  const sLink = $('sLink');
  if (sLink) {
    sLink.href = mapUrl;
    sLink.dataset.mapUrl = mapUrl;
  }

  $('locked').hidden = true;
  $('unlocked').hidden = false;
}
function lockTick() {
  if (revealed) return;
  const diff = REVEAL - new Date();
  if (diff <= 0) { reveal(); return; }
  const s = Math.floor(diff / 1000);
  const days = Math.floor(s / 86400);
  const hms = pad(Math.floor((s % 86400) / 3600)) + ':' + pad(Math.floor((s % 3600) / 60)) + ':' + pad(s % 60);
  $('lockTimer').textContent = days ? days + ' д ' + hms : hms;
}
lockTick();
setInterval(lockTick, 1000);

/* ---------- Ответы гостей «Приду / Не приду» ---------- */
const API = (() => {
  const raw = (window.__API_BASE__ || '').trim();
  if (!raw) return ''; // same origin
  // Perplexity-preview плейсхолдер ("port/8000") или "__PORT_8000"
  const m = raw.match(/^(?:__PORT_|port\/)(\d+)$/);
  if (m) {
    const port = m[1];
    const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
    return isLocal ? `http://localhost:${port}` : null;
  }
  return raw;
})();

// Гостя различает сервер по заголовку посетителя; это запасной id на время открытой страницы
const clientId = Math.random().toString(36).slice(2) + Date.now().toString(36);

const form = $('rsvpForm');
const statusEl = $('rsvpStatus');
const btns = form.querySelectorAll('button[data-going]');

function setStatus(msg, err) { statusEl.textContent = msg; statusEl.classList.toggle('err', !!err); }

function renderList(el, names, emptyText) {
  el.innerHTML = '';
  if (!names.length) { const li = document.createElement('li'); li.className = 'empty'; li.textContent = emptyText; el.appendChild(li); return; }
  names.forEach((n) => { const li = document.createElement('li'); li.textContent = n; el.appendChild(li); });
}

function render(data) {
  renderList($('goingList'), data.going, 'Пока никого. Будь первым!');
  renderList($('notList'), data.not_going, 'Таких нет');
  $('goingCount').textContent = data.going.length;
  $('notCount').textContent = data.not_going.length;
  btns.forEach((b) => b.classList.remove('selected'));
  if (data.me) {
    if (!$('guestName').value) $('guestName').value = data.me.name;
    const sel = form.querySelector(`button[data-going="${data.me.going ? 1 : 0}"]`);
    if (sel) sel.classList.add('selected');
  }
}

async function loadGuests() {
  if (!API) { setStatus('Список гостей сейчас недоступен.', true); return; }
  try {
    const q = clientId ? '?client_id=' + encodeURIComponent(clientId) : '';
    const res = await fetch(`${API}/api/rsvp${q}`, { credentials: 'same-origin' });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    render(data);
    if (data.me) setStatus(`Твой ответ: ${data.me.going ? 'приду' : 'не приду'}. Можно поменять в любой момент.`);
  } catch (e) { setStatus('Не удалось загрузить список гостей. Попробуй обновить страницу.', true); }
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const going = ev.submitter ? ev.submitter.dataset.going === '1' : true;
  const name = $('guestName').value.trim();
  if (!name) { setStatus('Напиши своё имя, чтобы Лев знал, кто ответил.', true); $('guestName').focus(); return; }
  if (!API) { setStatus('Список гостей сейчас недоступен.', true); return; }
  btns.forEach((b) => (b.disabled = true));
  setStatus('Сохраняю...');
  try {
    const res = await fetch(`${API}/api/rsvp`, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, going, client_id: clientId }),
    });
    if (!res.ok) throw new Error(res.status);
    render(await res.json());
    setStatus(going ? 'Ура! Ждём тебя 13.12 в 9:45.' : 'Жаль! Если планы поменяются, просто нажми «Приду».');
    if (going) { try { window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success'); } catch (e) {} }
  } catch (e) {
    setStatus('Не получилось сохранить. Проверь интернет и попробуй ещё раз.', true);
  } finally {
    btns.forEach((b) => (b.disabled = false));
  }
});

loadGuests();

/* ---------- Праздничный режим: весь день 13.12.2026 по Москве ---------- */
const BDAY_START = new Date('2026-12-13T00:00:00+03:00');
const BDAY_END = new Date('2026-12-14T00:00:00+03:00');
const canvas = $('confetti');
const cx = canvas.getContext('2d');
const CONFETTI_COLORS = ['#a6e22e', '#3ee6c4', '#ff5ea8', '#ffd23e', '#6aa8ff', '#ff8a3d', '#efe4bf'];
let pieces = [];
let confettiOn = false;

function sizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.imageSmoothingEnabled = false;
}
function piece(fromTop) {
  const s = 6 + Math.floor(Math.random() * 3) * 2;
  return {
    x: Math.random() * innerWidth,
    y: fromTop ? -20 - Math.random() * innerHeight * 0.5 : innerHeight * 0.35 + (Math.random() - 0.5) * 60,
    vx: fromTop ? (Math.random() - 0.5) * 0.6 : (Math.random() - 0.5) * 7,
    vy: fromTop ? 1 + Math.random() * 1.6 : -4 - Math.random() * 6,
    s, c: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    flip: Math.random() * Math.PI * 2, life: fromTop ? Infinity : 240,
  };
}
function burst(n) { for (let i = 0; i < n; i++) pieces.push(piece(false)); }
function frame() {
  cx.clearRect(0, 0, innerWidth, innerHeight);
  if (confettiOn && pieces.length < 70 && Math.random() < 0.5) pieces.push(piece(true));
  pieces.forEach((p) => {
    p.vy = Math.min(p.vy + 0.12, 3.2); p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.flip += 0.12; p.life--;
    const h = Math.max(2, Math.round(Math.abs(Math.cos(p.flip)) * p.s / 2) * 2);
    cx.fillStyle = p.c;
    cx.fillRect(Math.round(p.x), Math.round(p.y), p.s, h);
  });
  pieces = pieces.filter((p) => p.y < innerHeight + 20 && p.life > 0);
  requestAnimationFrame(frame);
}

/* 8-битная мелодия «С днём рождения» на Web Audio */
let audioCtx = null;
function playMelody() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) { return; }
  const N = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, Bb4: 466.16, C5: 523.25 };
  const song = [
    ['C4', .75], ['C4', .25], ['D4', 1], ['C4', 1], ['F4', 1], ['E4', 2],
    ['C4', .75], ['C4', .25], ['D4', 1], ['C4', 1], ['G4', 1], ['F4', 2],
    ['C4', .75], ['C4', .25], ['C5', 1], ['A4', 1], ['F4', 1], ['E4', 1], ['D4', 2],
    ['Bb4', .75], ['Bb4', .25], ['A4', 1], ['F4', 1], ['G4', 1], ['F4', 2],
  ];
  const beat = 0.32;
  let t = audioCtx.currentTime + 0.05;
  song.forEach(([n, d]) => {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'square'; o.frequency.value = N[n];
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.08, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d * beat * 0.95);
    o.connect(g).connect(audioCtx.destination);
    o.start(t); o.stop(t + d * beat);
    t += d * beat;
  });
  burst(80);
}

let bdayActive = false;
function startBirthday() {
  if (bdayActive) return;
  bdayActive = true;
  document.body.classList.add('bday');
  $('heroTag').hidden = true;
  $('bdayBanner').hidden = false;
  $('musicBtn').hidden = false;
  $('xpFill').style.width = '100%';
  $('xpText').textContent = '100%';
  partyHat = true; drawFrog(false, false);
  sizeCanvas(); addEventListener('resize', sizeCanvas);
  confettiOn = !reduce;
  burst(reduce ? 0 : 120);
  requestAnimationFrame(frame);
}
$('musicBtn').addEventListener('click', playMelody);

function checkBirthday() {
  const now = new Date();
  if (now >= BDAY_START && now < BDAY_END) startBirthday();
}
checkBirthday();
setInterval(checkBirthday, 30000);
