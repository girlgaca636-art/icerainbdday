(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let flies = get('lev_flies', 0);
  const skinFilter = {
    gold: 'sepia(1) saturate(2.4) hue-rotate(8deg)',
    watermelon: 'hue-rotate(285deg) saturate(1.6)',
    night: 'brightness(.68) saturate(.7)'
  };
  const SKINS = [
    { id: 'gold', name: 'ЗОЛОТАЯ', cost: 50, icon: '🟡' },
    { id: 'watermelon', name: 'АРБУЗ', cost: 20, icon: '🍉' },
    { id: 'night', name: 'НОЧНАЯ', cost: 30, icon: '🌙' }
  ];
  function syncFlies() {
    flies = get('lev_flies', flies);
    if ($('flyCount')) $('flyCount').textContent = flies;
    if ($('skinFlies')) $('skinFlies').textContent = flies;
  }
  function apply(id) {
    const svg = $('frogSvg');
    if (svg) svg.style.filter = skinFilter[id] || '';
    set('lev_skin', id);
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = '<h2 class="h2">СКИНЫ ЛЯГУШКИ</h2>' +
    '<p class="note">Купи или надень уже открытый скин. Мухи: <b id="skinFlies">0</b></p>' +
    '<div class="skin-grid" id="skinGrid"></div>';
  document.querySelector('main').appendChild(panel);

  function render() {
    syncFlies();
    const shop = get('lev_shop', []);
    const current = get('lev_skin', '');
    const grid = $('skinGrid'); if (!grid) return;
    grid.innerHTML = SKINS.map((s) => {
      const owned = shop.includes(s.id);
      return `<button class="skin-card ${owned ? 'owned' : ''} ${current === s.id ? 'active' : ''}" data-skin="${s.id}">
        <span class="skin-icon">${s.icon}</span><b>${s.name}</b>
        <small>${owned ? (current === s.id ? 'НАДЕТО' : 'НАДЕТЬ') : s.cost + ' МУХ'}</small></button>`;
    }).join('');
  }
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('[data-skin]'); if (!b) return;
    const id = b.dataset.skin;
    const item = SKINS.find((s) => s.id === id);
    const shop = get('lev_shop', []);
    if (!shop.includes(id)) {
      if (flies < item.cost) { alert('Не хватает мух'); return; }
      flies -= item.cost; set('lev_flies', flies); shop.push(id); set('lev_shop', shop);
    }
    apply(id); render();
  });
  render();
  setInterval(syncFlies, 1500);

  /* Лягушка краснеет от кликов, затем начинается босс */
  const frog = $('frog');
  let heat = 0;
  if (frog) {
    frog.style.setProperty('--heat', '0');
    frog.addEventListener('click', () => {
      heat = Math.min(100, heat + 9);
      frog.style.setProperty('--heat', String(heat / 100));
      if (heat >= 100) setTimeout(() => { heat = 0; frog.style.setProperty('--heat', '0'); }, 30000);
    });
  }

  /* Эволюция питомца даёт бонус */
  function petLevel() { return Number(get('lev_pet', 0)) || 0; }
  if (frog) frog.addEventListener('click', () => {
    const lvl = petLevel();
    if (lvl > 0) {
      let f = get('lev_flies', 0) + lvl;
      set('lev_flies', f); syncFlies();
    }
  });
  setInterval(() => {
    const boss = $('bossModal');
    if (petLevel() >= 2 && boss && !boss.hidden) {
      const btn = $('calmBtn');
      if (btn) btn.click();
    }
  }, 3200);

  /* Если аукцион не отвечает */
  setTimeout(() => {
    const t = $('auctionTimer');
    if (t && t.textContent === '--:--') {
      const box = t.parentElement;
      if (box) box.innerHTML = '<div class="auction-lot">АУКЦИОН НЕДОСТУПЕН</div><p class="note">Проверьте, что на Render задеплоен новый server.js с /api/auction.</p>';
    }
  }, 7000);
})();
