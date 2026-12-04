(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const API = (window.__API_BASE__ || '').replace(/\/$/, '');
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const clientId = get('lev_client_id', 'guest-' + Math.random().toString(36).slice(2));
  set('lev_client_id', clientId);
  const name = () => get('lev_name', 'Гость') || 'Гость';

  let flies = get('lev_flies', 0);
  function setFlies(n) {
    flies = Math.max(0, Math.round(n)); set('lev_flies', flies);
    if ($('flyCount')) $('flyCount').textContent = flies;
    if ($('petFlies')) $('petFlies').textContent = flies;
    if ($('auctionFlies')) $('auctionFlies').textContent = flies;
  }
  function toast(text) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = text;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2400);
  }
  function haptic(style) { try { window.Telegram?.WebApp?.HapticFeedback?.impactOccurred(style || 'light'); } catch (e) {} }
  function achievement(id, title) {
    const got = new Set(get('lev_achievements', []));
    if (got.has(id)) return;
    got.add(id); set('lev_achievements', [...got]);
    if (API) fetch(API + '/api/achievements', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: clientId, name: name(), id, title })
    }).catch(() => {});
    toast('ДОСТИЖЕНИЕ: ' + title);
  }

  const main = document.querySelector('main');
  const panel = (html) => {
    const s = document.createElement('section'); s.className = 'panel'; s.innerHTML = html; main.appendChild(s); return s;
  };

  const PETS = [
    { id: 'slime', icon: '🟢', name: 'СЛИЗЕНЬ', cost: 0 },
    { id: 'froglet', icon: '🐸', name: 'ЛЯГУШОНОК', cost: 30 },
    { id: 'dragon', icon: '🐲', name: 'БОЛОТНЫЙ ДРАКОН', cost: 90 },
    { id: 'cosmic', icon: '👾', name: 'КОСМИЧЕСКИЙ ЗВЕРЬ', cost: 180 }
  ];
  let petStage = get('lev_pet', 0);
  panel(`<h2 class="h2">ПИТОМЕЦ</h2>
    <div class="pet-box"><div class="pet-icon" id="petIcon">🟢</div>
      <div><div class="pet-name" id="petName">СЛИЗЕНЬ</div>
      <div class="pet-desc" id="petDesc">Ест мух и растёт.</div></div></div>
    <p class="note">Мухи: <b id="petFlies">0</b></p>
    <button class="btn" id="petEvolve" type="button">ЭВОЛЮЦИЯ</button>`);
  function renderPet() {
    const p = PETS[petStage];
    if ($('petIcon')) $('petIcon').textContent = p.icon;
    if ($('petName')) $('petName').textContent = p.name;
    if ($('petDesc')) $('petDesc').textContent = petStage === PETS.length - 1 ? 'Максимальная форма. Он доволен.' : 'Следующая форма: ' + PETS[petStage + 1].name;
    if ($('petEvolve')) {
      $('petEvolve').disabled = petStage >= PETS.length - 1 || flies < (PETS[petStage + 1]?.cost || 0);
      $('petEvolve').textContent = petStage >= PETS.length - 1 ? 'МАКС. УРОВЕНЬ' : 'ЭВОЛЮЦИЯ · ' + PETS[petStage + 1].cost + ' МУХ';
    }
    if ($('petFlies')) $('petFlies').textContent = flies;
  }
  $('petEvolve').addEventListener('click', () => {
    const next = PETS[petStage + 1];
    if (!next || flies < next.cost) { toast('НЕ ХВАТАЕТ МУХ'); return; }
    setFlies(flies - next.cost); petStage++; set('lev_pet', petStage);
    renderPet(); haptic('medium'); toast('ЭВОЛЮЦИЯ: ' + next.name);
    achievement('pet-' + next.id, 'ПИТОМЕЦ: ' + next.name);
  });
  renderPet();

  const npc = panel(`<h2 class="h2">ТАИНСТВЕННЫЙ ГОСТЬ</h2>
    <div class="npc-box"><div class="npc-face">?</div><div><div class="npc-name" id="npcName">???</div>
    <p class="npc-text" id="npcText">Появляется только поздно вечером.</p></div></div>`);
  function checkNpc() {
    const h = new Date().getHours();
    npc.hidden = !(h >= 20 && h < 23);
    if (!npc.hidden) {
      const lines = ['Я знаю, где третий клад. Но сначала ответь на приглашение.', 'В полночь лягушка становится храбрее.', 'Не все сокровища лежат на карте.'];
      $('npcName').textContent = 'НИКТО · NPC';
      $('npcText').textContent = lines[new Date().getDate() % lines.length];
    }
  }
  checkNpc(); setInterval(checkNpc, 60000);

  // Карта сокровищ удалена по запросу.

  panel(`<h2 class="h2">АУКЦИОН СКИНОВ</h2>
    <div class="auction-box"><div class="auction-lot" id="auctionLot">ЗОЛОТАЯ КОЖА</div>
      <div class="auction-top" id="auctionTop">Ставок пока нет</div>
      <div class="auction-timer" id="auctionTimer">--:--</div></div>
    <p class="note">Твои мухи: <b id="auctionFlies">0</b></p>
    <button class="btn" id="auctionBid" type="button">ПОДНЯТЬ СТАВКУ</button>`);
  let auctionData = null;
  async function loadAuction() {
    if (!API) return;
    try { const r = await fetch(API + '/api/auction'); auctionData = await r.json(); renderAuction(); } catch (e) {}
  }
  function renderAuction() {
    if (!auctionData) return;
    const d = auctionData;
    if ($('auctionLot')) $('auctionLot').textContent = d.lot_name || d.lot || 'ЛОТ';
    if ($('auctionFlies')) $('auctionFlies').textContent = flies;
    if ($('auctionTop')) $('auctionTop').textContent = d.top ? d.top.name + ' · ' + d.top.amount + ' МУХ' : 'Ставок пока нет';
    if ($('auctionTimer')) {
      const left = Math.max(0, Math.ceil((d.ends_at - Date.now()) / 1000));
      $('auctionTimer').textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
    }
    if ($('auctionBid')) {
      $('auctionBid').disabled = d.closed;
      $('auctionBid').textContent = d.top ? 'ПОДНЯТЬ · ' + (d.top.amount + 10) + ' МУХ' : 'СТАВКА · 10 МУХ';
    }
    if (d.winner && d.winner.id === clientId) {
      const won = get('lev_auction_won', '');
      if (won !== String(d.round)) {
        set('lev_auction_won', String(d.round));
        const shop = get('lev_shop', []); if (!shop.includes(d.lot)) shop.push(d.lot);
        set('lev_shop', shop); set('lev_skin', d.lot);
        const svg = document.getElementById('frogSvg');
        if (svg) svg.style.filter = d.lot === 'gold' ? 'sepia(1) saturate(2.4) hue-rotate(8deg)' : d.lot === 'watermelon' ? 'hue-rotate(285deg) saturate(1.6)' : 'brightness(.68) saturate(.7)';
        toast('АУКЦИОН ВЫИГРАН: ' + d.lot_name);
      }
    }
  }
  $('auctionBid').addEventListener('click', async () => {
    if (!auctionData) return;
    const amount = (auctionData.top ? auctionData.top.amount : 0) + 10;
    if (flies < amount) { toast('НЕ ХВАТАЕТ МУХ'); return; }
    setFlies(flies - amount);
    try {
      const r = await fetch(API + '/api/auction/bid', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: clientId, name: name(), amount })
      });
      auctionData = await r.json(); renderAuction(); haptic('medium'); toast('СТАВКА ПРИНЯТА');
    } catch (e) { toast('НЕ УДАЛОСЬ СДЕЛАТЬ СТАВКУ'); }
  });
  loadAuction(); setInterval(loadAuction, 4000); setInterval(renderAuction, 1000);

  let taps = [], turbo = false;
  const frog = $('frog');
  if (frog) frog.addEventListener('click', () => {
    const now = Date.now(); taps = taps.filter((t) => now - t < 2600); taps.push(now);
    if (taps.length >= 6 && !turbo) startTurbo();
    if (turbo) { setFlies(flies + 1); renderPet(); }
  });
  function startTurbo() {
    turbo = true; document.body.classList.add('turbo'); toast('ТУРБО-КВАК! 10 СЕКУНД');
    haptic('heavy'); achievement('turbo', 'ТУРБО-КВАК');
    setTimeout(() => { turbo = false; document.body.classList.remove('turbo'); }, 10000);
  }

  document.addEventListener('lev:bossend', (e) => {
    if (e.detail && e.detail.win) return;
    document.body.classList.add('lava'); toast('БОСС РАЗЛИЛ ЛАВУ!');
    setTimeout(() => document.body.classList.remove('lava'), 7000);
  });

  if (petStage > 0) setInterval(() => { setFlies(flies + petStage); renderPet(); renderAuction(); }, 45000);
  setTimeout(() => { setFlies(flies); renderPet(); }, 800);
})();
