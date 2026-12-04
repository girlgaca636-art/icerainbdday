(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  const HATS = [
    { id: '', name: 'БЕЗ ШАПКИ', cost: 0, icon: '🚫' },
    { id: 'cap', name: 'КЕПКА', cost: 25, icon: '🧢' },
    { id: 'crown', name: 'КОРОНА', cost: 40, icon: '👑' }
  ];

  document.querySelectorAll('.frog-hud, .bgm-toggle, .game-open').forEach((el) => el.style.display = 'none');
  document.querySelectorAll('main .panel').forEach((p) => {
    const h = p.querySelector('.h2');
    if (h && /СКИНЫ ЛЯГУШКИ/i.test(h.textContent)) p.style.display = 'none';
  });

  const btn = document.createElement('button');
  btn.id = 'miniMenuBtn'; btn.className = 'mini-menu-btn'; btn.type = 'button';
  btn.setAttribute('aria-label', 'Открыть скины');
  btn.textContent = '☰';
  document.body.appendChild(btn);

  const sheet = document.createElement('div');
  sheet.id = 'miniSheet'; sheet.className = 'mini-sheet'; sheet.hidden = true;
  sheet.innerHTML = `<div class="mini-card">
    <div class="mini-head"><span>СКИНЫ</span><button class="mini-x" data-close="1">×</button></div>
    <div class="mini-stats">
      <div><small>КЛИКИ</small><b id="miniClicks">0</b></div>
      <div><small>МУХИ</small><b id="miniFlies">0</b></div>
    </div>
    <button class="mini-sound" id="miniSound" type="button">♪ ЗВУК: ВЫКЛ</button>
    <div class="mini-label">ШАПКИ</div>
    <div class="mini-skins" id="miniSkins"></div>
    <p class="mini-msg" id="miniMsg"></p>
  </div>`;
  document.body.appendChild(sheet);

  function flies() { return Number(get('lev_flies', 0)) || 0; }
  function setFlies(n) { set('lev_flies', Math.max(0, Math.round(n))); }
  function owned() { return get('lev_shop', []); }
  function current() { return get('lev_hat', ''); }

  function apply(id) {
    set('lev_hat', id || '');
    const acc = $('frogAcc');
    if (acc) {
      acc.className = 'frog-acc ' + (id || '');
      acc.hidden = !id;
    }
  }

  function render() {
    if ($('miniClicks')) $('miniClicks').textContent = get('lev_clicks', 0);
    if ($('miniFlies')) $('miniFlies').textContent = flies();
    const shop = owned(), cur = current();
    if ($('miniSkins')) {
      $('miniSkins').innerHTML = HATS.map((h) => {
        const has = h.cost === 0 || shop.includes(h.id);
        return `<button class="mini-skin ${has ? 'has' : ''} ${cur === h.id ? 'active' : ''}" data-hat="${h.id}">
          <span>${h.icon}</span><b>${h.name}</b>
          <small>${has ? (cur === h.id ? 'НАДЕТО' : 'НАДЕТЬ') : h.cost + ' МУХ'}</small></button>`;
      }).join('');
    }
    const bgm = $('bgm');
    if ($('miniSound')) $('miniSound').textContent = '♪ ЗВУК: ' + (bgm && bgm.classList.contains('on') ? 'ВКЛ' : 'ВЫКЛ');
  }

  function msg(text) {
    if ($('miniMsg')) {
      $('miniMsg').textContent = text;
      setTimeout(() => { if ($('miniMsg')) $('miniMsg').textContent = ''; }, 1600);
    }
  }

  btn.addEventListener('click', () => { sheet.hidden = false; render(); });
  sheet.addEventListener('click', (e) => {
    if (e.target.dataset.close || e.target === sheet) { sheet.hidden = true; return; }
    const b = e.target.closest('[data-hat]');
    if (!b) return;
    const id = b.dataset.hat;
    const item = HATS.find((h) => h.id === id);
    const shop = owned();
    if (item.cost > 0 && !shop.includes(id)) {
      if (flies() < item.cost) { msg('НЕ ХВАТАЕТ МУХ'); return; }
      setFlies(flies() - item.cost);
      shop.push(id);
      set('lev_shop', shop);
    }
    apply(curSame(id) ? '' : id);
    render();
  });
  function curSame(id) { return current() === id && id !== ''; }

  if ($('miniSound')) $('miniSound').addEventListener('click', () => {
    const bgm = $('bgm'); if (bgm) bgm.click();
    setTimeout(render, 80);
  });
  setInterval(() => { if (!sheet.hidden) render(); }, 1000);
  render();
})();
