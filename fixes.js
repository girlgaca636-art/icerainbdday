(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  function syncFlies() {
    const flies = Number(get('lev_flies', 0)) || 0;
    if ($('flyCount')) $('flyCount').textContent = flies;
    if ($('petFlies')) $('petFlies').textContent = flies;
    if ($('miniFlies')) $('miniFlies').textContent = flies;
  }
  setInterval(syncFlies, 1200);

  /* Лягушка сначала краснеет, босс появляется только после 100% */
  const frog = $('frog');
  let heat = 0, bossFired = false;
  if (frog) {
    frog.style.setProperty('--heat', '0');
    frog.addEventListener('click', () => {
      heat = Math.min(100, heat + 10);
      frog.style.setProperty('--heat', String(heat / 100));
      if (heat >= 100 && !bossFired) {
        bossFired = true;
        setTimeout(() => {
          document.dispatchEvent(new CustomEvent('lev:bossstart'));
          heat = 0; frog.style.setProperty('--heat', '0');
          setTimeout(() => { bossFired = false; }, 1500);
        }, 260);
      }
    });
  }

  /* Эволюция даёт мухи и помогает успокаивать босса */
  function petLevel() { return Number(get('lev_pet', 0)) || 0; }
  if (frog) frog.addEventListener('click', () => {
    const lvl = petLevel();
    if (lvl > 0) {
      set('lev_flies', (Number(get('lev_flies', 0)) || 0) + lvl);
      syncFlies();
    }
  });
  setInterval(() => {
    const boss = $('bossModal');
    if (petLevel() >= 2 && boss && !boss.hidden) {
      const btn = $('calmBtn');
      if (btn) btn.click();
    }
  }, 3200);
})();
