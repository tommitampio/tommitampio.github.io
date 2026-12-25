(function () {
  'use strict';
  const watches = {
    w_quartz: ['Kvartsi', 'Arkikello · selkeä ajanotto ja päivämäärä'],
    w_diver: ['Automaatti', 'Sukeltajamalli · pyörivä kehä ja luettava taulu'],
    w_heritage: ['Klassinen', 'Pukukello · hillitty kellotaulu'],
    w_chrono: ['Kronografi', 'Kolme lisätaulua · ajanottotoiminto'],
    w_aqua: ['Sukeltajamalli', 'Vankka kotelo · selkeät indeksit'],
    w_gold: ['Luksus', 'Kultakello · päivä- ja päivämääränäyttö'],
    w_set: ['Kokoelma', 'Kuuden kellon kokoelma omassa laatikossa'],
    l_watch: ['Luksus', 'Aurelian Lady · helmiäistaulu ja päivämäärä'],
    i_watch: ['Automaatti', 'Saaren kello · sininen taulu ja teräsranneke'],
    i_diver: ['Sukeltajamalli', 'Saaren kello · 500 metriä ja kirkkaat merkit']
  };
  function install() {
    if (typeof OWN2 === 'undefined' || !Array.isArray(OWN2)) return false;
    const lady = OWN2.find(o => o.k === 'l_watch');
    if (lady) {
      lady.img = 'kuvat/tarkkaampuja/l_watch.webp';
      lady.imgs = [lady.img];
      lady.d = 'Ruusukullan sävyinen rannekello, helmiäistaulu ja päivämäärä.';
    }
    const list = document.getElementById('propList');
    if (!list) return false;
    if (document.getElementById('taWatchStyle')) return true;
    const style = document.createElement('style');
    style.id = 'taWatchStyle';
    style.textContent = `
      #taWatchTools {display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:10px auto}
      #taWatchTools button {min-width:80px;padding:8px 14px;border:1px solid #596776;border-radius:10px;cursor:pointer}
      #taWatchTools button[aria-pressed="true"] {outline:2px solid #e8ad53;outline-offset:1px}
      #propList .ta-watch {border-color:#876d43}
      #propList .ta-watch .ic {flex-shrink:0}
      #propList .ta-watch .ta-watch-spec {font-size:12px;color:#edc27f;opacity:1;margin:4px 0}
      #propList.ta-watches-only > :not(.ta-watch) {display:none!important}
      #propList.ta-art-only > :not(.ta-art) {display:none!important}
    `;
    document.head.appendChild(style);
    const tools = document.createElement('div');
    tools.id = 'taWatchTools';
    tools.setAttribute('aria-label','Omaisuuden suodatus');
    tools.innerHTML = '<button type="button" aria-pressed="true" data-watch-view="all">Kaikki</button><button type="button" aria-pressed="false" data-watch-view="watches">⌚ Kellot</button><button type="button" aria-pressed="false" data-watch-view="art" hidden>🖼️ Taide ja kirjat</button>';
    list.before(tools);
    tools.addEventListener('click', e => {
      const button = e.target.closest('button[data-watch-view]');
      if (!button) return;
      e.stopPropagation();
      const view = button.dataset.watchView;
      list.classList.toggle('ta-watches-only',view === 'watches');
      list.classList.toggle('ta-art-only',view === 'art');
      tools.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed',String(b === button)));
    });
    function decorate() {
      list.querySelectorAll('.up[data-o]').forEach(card => {
        const item = OWN2[Number(card.dataset.o)];
        if (item && item.cat === 'Taide ja kirjat') card.classList.add('ta-art');
        if (!item || !watches[item.k] || card.classList.contains('ta-watch')) return;
        card.classList.add('ta-watch');
        const tx = card.querySelector('.tx');
        if (tx) {
          const detail = document.createElement('span');
          detail.className = 'ta-watch-spec';
          detail.textContent = watches[item.k][0] + ' · ' + watches[item.k][1];
          tx.appendChild(detail);
        }
        const img = card.querySelector('img.cimg');
        if (img) img.alt = item.n;
      });
      tools.querySelector('[data-watch-view="art"]').hidden = !list.querySelector('.ta-art');
    }
    new MutationObserver(decorate).observe(list,{childList:true});
    decorate();
    return true;
  }
  function start() {
    if (install()) return;
    let attempts = 0;
    const timer = setInterval(() => {
      if (install() || ++attempts > 100) clearInterval(timer);
    },200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
