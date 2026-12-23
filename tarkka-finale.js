/* Tarkka-ampuja: päätösjakso (kaikki tehtävät läpi), parhaat hetket ja kierrosten arvonimikortti.
   Pelin sisäiset muuttujat tulevat window.__g:n kautta (asetetaan pelin omassa skriptissä). */
(function () {
  'use strict';

  var G = window.__g;
  if (!G) return;

  /* ---------- 1) Parhaat hetket: pelin oma kutsu tehtävän päättyessä ---------- */
  window.__onEnd = function (win) {
    try {
      var M = G.M;
      if (!win || !M || !M.def || M.def.id === 'endless' || M._hlDone || M.state !== 'over') return;
      if (G.isTRf && G.isTRf(M.def.id)) return;
      M._hlDone = true;
      var SAVE = G.SAVE;
      SAVE.hl = SAVE.hl || [];
      var acc = M.shots ? Math.round(M.hitsN / M.shots * 100) : 0;
      SAVE.hl.push({
        n: M.def.name,
        i: M.def.icon || '🎯',
        h: M.heads || 0,
        k: M.kills || 0,
        t: M.total || 0,
        a: acc,
        s: M.stars3 ? 3 : 0
      });
      if (SAVE.hl.length > 40) SAVE.hl = SAVE.hl.slice(-40);
      G.saveSave();
    } catch (e) {}
  };

  /* ---------- Yhteiset apurit ---------- */
  function css() {
    if (document.getElementById('finCss')) return;
    var s = document.createElement('style');
    s.id = 'finCss';
    s.textContent =
      '#finale{position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;background:radial-gradient(ellipse at center,rgba(40,30,8,.94),rgba(4,6,10,.98));color:#f4ead2;font-family:system-ui,sans-serif;text-align:center;overflow:hidden}' +
      '#finale.on{display:flex}' +
      '#finale canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}' +
      '#finale .fBox{position:relative;max-width:min(92vw,460px);padding:20px}' +
      '#finale .fTitle{font-size:min(9vw,40px);font-weight:900;letter-spacing:2px;color:#ffd84a;text-shadow:0 0 22px rgba(255,200,60,.55);opacity:0;transform:translateY(-14px);transition:all .6s ease}' +
      '#finale .fSub{font-size:14px;opacity:.75;margin:6px 0 18px}' +
      '#finale .fCard{background:rgba(255,255,255,.06);border:1px solid rgba(255,216,74,.35);border-radius:14px;padding:12px 14px;margin:8px auto;opacity:0;transform:scale(.92);transition:all .5s cubic-bezier(.2,.8,.3,1)}' +
      '#finale .fCard.in{opacity:1;transform:scale(1)}' +
      '#finale .fCard b{display:block;font-size:16px;margin-bottom:4px}' +
      '#finale .fCard span{font-size:13px;opacity:.85}' +
      '#finale .fSimo{font-style:italic;font-size:14px;margin-top:16px;opacity:0;transition:opacity .8s}' +
      '#finale .fNext{font-size:14px;margin-top:10px;color:#9fe7ff;opacity:0;transition:opacity .8s}' +
      '#finale button{margin-top:18px;background:#ffd84a;color:#1a1400;border:0;border-radius:999px;padding:12px 30px;font-weight:800;font-size:16px;opacity:0;transition:opacity .6s;pointer-events:none}' +
      '#finale button.ready{opacity:1;pointer-events:auto}';
    document.head.appendChild(s);
  }

  function ensureOverlay() {
    css();
    var o = document.getElementById('finale');
    if (!o) {
      o = document.createElement('div');
      o.id = 'finale';
      o.innerHTML = '<canvas></canvas><div class="fBox"></div>';
      o.addEventListener('click', function (e) {
        if (o.dataset.skip === '1' && e.target.tagName !== 'BUTTON') {
          o.dataset.skip = '0';
          if (o._finish) o._finish();
        }
      });
      document.body.appendChild(o);
    }
    return o;
  }

  function fanfare(kind) {
    try {
      G.initAudio();
      if (!G.ac || !G.AU || !G.AU.master) return;
      var t = G.ac.currentTime + 0.02;
      var notes = kind === 'round' ? [523, 659, 784, 1047] : [523, 659, 784, 1047, 1319, 1047];
      for (var i = 0; i < notes.length; i++) {
        var d = G.chan(t + i * 0.11, 0, 1, 0.35);
        G.osc(d, t + i * 0.11, notes[i], notes[i], 0.5, 0.12, 'triangle', 0.01);
        G.osc(d, t + i * 0.11, notes[i] / 2, notes[i] / 2, 0.5, 0.05, 'sine', 0.01);
      }
      var c = G.chan(t + notes.length * 0.11, 0, 1, 0.5);
      [523, 659, 784].forEach(function (f) { G.osc(c, t + notes.length * 0.11, f, f, 1.6, 0.07, 'triangle', 0.02); });
    } catch (e) {}
  }

  function confetti(canvas, n, dur) {
    var cx = canvas.getContext('2d');
    var W = canvas.width = canvas.clientWidth;
    var H = canvas.height = canvas.clientHeight;
    var cols = ['#ffd84a', '#ff9a3a', '#7fe0ff', '#ff5a7a', '#9fff8a', '#ffffff'];
    var P = [];
    for (var i = 0; i < n; i++) {
      P.push({
        x: W / 2 + (Math.random() - 0.5) * 60,
        y: H * 0.42,
        vx: (Math.random() - 0.5) * 9,
        vy: -Math.random() * 11 - 4,
        r: Math.random() * 5 + 3,
        c: cols[(Math.random() * cols.length) | 0],
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.3
      });
    }
    var t0 = performance.now();
    function frame(now) {
      var el = now - t0;
      cx.clearRect(0, 0, W, H);
      for (var j = 0; j < P.length; j++) {
        var p = P[j];
        p.vy += 0.28;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        cx.save();
        cx.translate(p.x, p.y);
        cx.rotate(p.rot);
        cx.fillStyle = p.c;
        cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        cx.restore();
      }
      if (el < dur) requestAnimationFrame(frame);
      else cx.clearRect(0, 0, W, H);
    }
    requestAnimationFrame(frame);
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function vibe(p) { try { G.vib(p); } catch (e) {} }

  /* ---------- 2) Päätösjakso: kaikki tehtävät läpi ---------- */
  window.showFinale = function () {
    var o = ensureOverlay();
    var box = o.querySelector('.fBox');
    var cv = o.querySelector('canvas');
    vibe([60, 80, 60, 120, 200]);

    var list = (window.__finaleTest || (G.SAVE.hl || [])).slice();
    list.forEach(function (x) { x._score = x.h * 3 + x.a / 10 + x.s * 5; });
    list.sort(function (a, b) { return b._score - a._score; });
    var seen = {}, picks = [];
    for (var i = 0; i < list.length && picks.length < 4; i++) {
      if (seen[list[i].n]) continue;
      seen[list[i].n] = 1;
      picks.push(list[i]);
    }
    var cards = picks.map(function (x) {
      var stars = x.s === 3 ? '★★★' : '★★☆';
      return '<div class="fCard"><b>' + esc(x.i) + ' ' + esc(x.n) + '</b>' +
        '<span>Pääosumat ' + x.h + ' · Tarkkuus ' + x.a + ' % · ' + stars + '</span></div>';
    }).join('');
    if (!cards) cards = '<div class="fCard"><b>🎯 Ensimmäinen kierros</b><span>Hyvä alku. Seuraava kierros odottaa.</span></div>';

    var nextName = (G.RDN && G.RDN[1]) ? G.RDN[1] : 'Kokenut';

    box.innerHTML =
      '<div class="fTitle">🎖️ TEHTÄVÄT HOIDETTU</div>' +
      '<div class="fSub">Kaikki kampanjan tehtävät läpäisty</div>' +
      '<div class="fReel">' + cards + '</div>' +
      '<div class="fSimo">Simo nyökkää kerran.</div>' +
      '<div class="fNext">Kierros 2 avautui: ' + esc(nextName) + '. Laatikot ja päivän palkinto odottavat.</div>' +
      '<button>Jatka</button>';

    o.classList.add('on');
    fanfare('main');
    confetti(cv, 160, 3200);

    var nodes = box.querySelectorAll('.fCard');
    var title = box.querySelector('.fTitle');
    var simo = box.querySelector('.fSimo');
    var nxt = box.querySelector('.fNext');
    var btn = box.querySelector('button');
    var timers = [];
    function later(ms, fn) { timers.push(setTimeout(fn, ms)); }

    later(50, function () { title.style.opacity = 1; title.style.transform = 'translateY(0)'; });
    for (var k = 0; k < nodes.length; k++) {
      (function (node, idx) { later(500 + idx * 900, function () { node.classList.add('in'); }); })(nodes[k], k);
    }
    var tAll = 500 + nodes.length * 900;
    later(tAll, function () { simo.style.opacity = 1; });
    later(tAll + 600, function () { nxt.style.opacity = 1; });
    later(tAll + 1400, function () { btn.classList.add('ready'); });

    function finish() {
      timers.forEach(clearTimeout);
      title.style.opacity = 1; title.style.transform = 'translateY(0)';
      for (var q = 0; q < nodes.length; q++) nodes[q].classList.add('in');
      simo.style.opacity = 1; nxt.style.opacity = 1; btn.classList.add('ready');
    }
    o._finish = finish;
    o.dataset.skip = '0';
    setTimeout(function () { o.dataset.skip = '1'; }, 1200);

    btn.onclick = function (e) {
      e.stopPropagation();
      o.classList.remove('on');
      timers.forEach(clearTimeout);
    };
  };

  /* ---------- 3) Kierroksen arvonimi: lyhyt kortti ja sade ---------- */
  window.showRoundCard = function (r) {
    var o = ensureOverlay();
    var box = o.querySelector('.fBox');
    var cv = o.querySelector('canvas');
    vibe([40, 60, 120]);
    var title = (G.RDT && G.RDT[r]) ? G.RDT[r] : 'Arvonimi';
    var money = (G.RDB && G.RDB[r]) ? G.RDB[r] : 0;
    var kierros = (G.RDN && G.RDN[r]) ? G.RDN[r] : '';
    box.innerHTML =
      '<div class="fSub" style="margin-bottom:6px">' + esc(kierros) + ' läpäisty</div>' +
      '<div class="fTitle" style="font-size:min(8vw,34px);opacity:1;transform:none">🎖️ ' + esc(title) + '</div>' +
      '<div class="fCard in" style="margin-top:18px"><b>+ ' + money.toLocaleString('fi-FI') + ' pistettä</b><span>Arvonimi tallentui valikkoon.</span></div>' +
      '<button class="ready">Jatka</button>';
    o.classList.add('on');
    fanfare('round');
    confetti(cv, 90, 2400);
    var btn = box.querySelector('button');
    btn.onclick = function (e) { e.stopPropagation(); o.classList.remove('on'); };
    setTimeout(function () { o.classList.remove('on'); }, 7000);
  };

  /* Esikatselu ilman koko pelin läpipeluuta: tarkkaampuja.html?nayta=loppu tai ?nayta=kierros */
  if (/[?&]nayta=(loppu|kierros)/.test(location.search)) {
    var mode = /nayta=kierros/.test(location.search) ? 'kierros' : 'loppu';
    window.__finaleTest = [
      { n: 'Ensimmäinen tehtävä', i: '🎯', h: 9, k: 12, t: 12, a: 86, s: 3 },
      { n: 'Katon reuna', i: '🏢', h: 6, k: 10, t: 10, a: 71, s: 2 },
      { n: 'Panssarisaattue', i: '🚙', h: 11, k: 14, t: 14, a: 92, s: 3 },
      { n: 'Poliisikopteri', i: '🚁', h: 4, k: 8, t: 8, a: 65, s: 2 }
    ];
    var go = function () {
      setTimeout(function () {
        if (mode === 'kierros') window.showRoundCard(1); else window.showFinale();
      }, 1500);
    };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  }
})();
