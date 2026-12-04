(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const FILTER = {
    gold: 'sepia(1) saturate(2.4) hue-rotate(8deg)',
    watermelon: 'hue-rotate(285deg) saturate(1.6)',
    night: 'brightness(.68) saturate(.7)'
  };
  const SKINS = [
    { id: 'gold', name: 'ЗОЛОТАЯ', cost: 50, icon: '🟡' },
    { id: 'watermelon', name: 'АРБУЗ', cost: 20, icon: '🍉' },
    { id: 'night', name: 'НОЧНАЯ', cost: 30, icon: '🌙' }
  ];

  // Прячем старые крупные элементы, оставляем одну маленькую кнопку
  document.querySelectorAll('.frog-hud, .bgm-toggle, .game-open').forEach((el) => el.style.display = 'none');
  document.querySelectorAll('main .panel').forEach((p) => {
    const h = p.querySelector('.h2');
    if (h && /СКИНЫ ЛЯГУШКИ/i.test(h.textContent)) p.style.display = 'none';
  });

  const btn = document.createElement('button');
  btn.id = 'miniMenuBtn'; btn.className = 'mini-menu-btn'; btn.type = 'button';
  btn.setAttribute('aria-label', 'Открыть меню');
  btn.textContent = '☰';
  document.body.appendChild(btn);

  const sheet = document.createElement('div');
  sheet.id = 'miniSheet'; sheet.className = 'mini-sheet'; sheet.hidden = true;
  sheet.innerHTML = `<div class="mini-card">
    <div class="mini-head"><span>МЕНЮ</span><button class="mini-x" data-close="1">×</button></div>
    <div class="mini-stats">
      <div><small>КЛИКИ</small><b id="miniClicks">0</b></div>
      <div><small>МУХИ</small><b id="miniFlies">0</b></div>
    </div>
    <button class="mini-sound" id="miniSound" type="button">♪ ЗВУК: ВЫКЛ</button>
    <div class="mini-label">СКИНЫ</div>
    <div class="mini-skins" id="miniSkins"></div>
    <p class="mini-msg" id="miniMsg"></p>
    <button class="mini-game" id="miniGame" type="button">🎮 МИНИ-ИГРА</button>
  </div>`;
  document.body.appendChild(sheet);

  function flies() { return Number(get('lev_flies', 0)) || 0; }
  function setFlies(n) { set('lev_flies', Math.max(0, Math.round(n))); }
  function owned() { return get('lev_shop', []); }
  function currentSkin() { return get('lev_skin', ''); }
  function apply(id) {
    const svg = $('frogSvg');
    if (svg) svg.style.filter = FILTER[id] || '';
    set('lev_skin', id);
  }
  function render() {
    if ($('miniClicks')) $('miniClicks').textContent = get('lev_clicks', 0);
    if ($('miniFlies')) $('miniFlies').textContent = flies();
    const shop = owned(), cur = currentSkin();
    if ($('miniSkins')) {
      $('miniSkins').innerHTML = SKINS.map((s) => {
        const has = shop.includes(s.id);
        return `<button class="mini-skin ${has ? 'has' : ''} ${cur === s.id ? 'active' : ''}" data-skin="${s.id}">
          <span>${s.icon}</span><b>${s.name}</b><small>${has ? (cur === s.id ? 'НАДЕТО' : 'НАДЕТЬ') : s.cost + ' МУХ'}</small></button>`;
      }).join('');
    }
    const bgm = $('bgm');
    if ($('miniSound')) $('miniSound').textContent = '♪ ЗВУК: ' + (bgm && bgm.classList.contains('on') ? 'ВКЛ' : 'ВЫКЛ');
  }
  function msg(text) { if ($('miniMsg')) { $('miniMsg').textContent = text; setTimeout(() => { if ($('miniMsg')) $('miniMsg').textContent = ''; }, 1600); } }
  function open() { sheet.hidden = false; render(); }
  function close() { sheet.hidden = true; }

  btn.addEventListener('click', open);
  sheet.addEventListener('click', (e) => {
    if (e.target.dataset.close || e.target === sheet) { close(); return; }
    const b = e.target.closest('[data-skin]');
    if (b) {
      const id = b.dataset.skin, item = SKINS.find((s) => s.id === id), shop = owned();
      if (!shop.includes(id)) {
        if (flies() < item.cost) { msg('НЕ ХВАТАЕТ МУХ'); return; }
        setFlies(flies() - item.cost); shop.push(id); set('lev_shop', shop);
      }
      apply(id); render();
    }
  });
  $('miniSound').addEventListener('click', () => { const bgm = $('bgm'); if (bgm) bgm.click(); setTimeout(render, 80); });
  $('miniGame').addEventListener('click', () => { close(); const b = $('gameOpen'); if (b) b.click(); });
  setInterval(() => { if (!sheet.hidden) render(); }, 1000);
  render();
})();
