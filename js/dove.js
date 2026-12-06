/* ==========================================================================
   FULCRO · dove.js — "Dove ti fa male?"
   Figura 2D con le zone toccabili (sempre pronta), pannello informativo,
   elenco delle zone. Il 3D (js/dove-3d.js) si aggancia qui quando parte.
   Testi solo informativi, da config.js: nessuna diagnosi.
   ========================================================================== */
(function () {
  'use strict';
  var FC = window.FC, C = FC.C, esc = FC.esc;
  var dove = document.querySelector('[data-dove]');
  if (!dove) return;

  var ZONE = C.zone || [];
  var VB = [240, 560];
  // Punti delle zone sulla figura 2D (coordinate dell'SVG), davanti e dietro
  var POS = {
    davanti: { collo: [120, 84], spalla: [160, 108], 'gomito-polso': [171, 190], anca: [135, 256], ginocchio: [101, 380], 'caviglia-piede': [139, 492] },
    dietro: { collo: [120, 80], spalla: [80, 112], 'schiena-alta': [120, 132], 'schiena-bassa': [120, 210], 'gomito-polso': [69, 190], anca: [106, 246], ginocchio: [139, 380], 'caviglia-piede': [101, 492] }
  };

  var palco = dove.querySelector('[data-palco]');
  var corpo = dove.querySelector('[data-corpo2d]');
  var svg = corpo.querySelector('svg');
  var punti2d = dove.querySelector('[data-punti-2d]');
  var alone = svg.querySelector('[data-alone]');
  var dietroG = svg.querySelector('[data-solo-dietro]');
  var titoloSvg = svg.querySelector('title');
  var elenco = dove.querySelector('[data-zone-elenco]');
  var pannello = dove.querySelector('[data-pannello]');
  var box = pannello.querySelector('[data-pannello-zona]');
  var mobile = matchMedia('(max-width: 1023px)');
  var stato = { zona: null, vista: 'davanti', aperto: false, tre: null };

  function trova(id) { for (var i = 0; i < ZONE.length; i++) if (ZONE[i].id === id) return ZONE[i]; return null; }
  function testataH() { var t = document.querySelector('[data-testata]'); return t ? t.offsetHeight : 64; }

  /* ---------- Elenco delle zone e punti della figura 2D ---------- */
  elenco.innerHTML = ZONE.map(function (z) {
    return '<li><button type="button" data-zona="' + z.id + '" aria-pressed="false">' + esc(z.nome) + '</button></li>';
  }).join('');
  function disegnaPunti2D() {
    var p = POS[stato.vista];
    punti2d.innerHTML = Object.keys(p).map(function (id) {
      var z = trova(id);
      if (!z) return '';
      return '<button class="punto" type="button" data-zona="' + id + '" aria-pressed="' + (id === stato.zona) + '" aria-label="' + esc(z.nome) + '"' +
        ' style="left:' + (p[id][0] / VB[0] * 100).toFixed(2) + '%;top:' + (p[id][1] / VB[1] * 100).toFixed(2) + '%"><span class="punto__nome" aria-hidden="true">' + esc(z.nome) + '</span></button>';
    }).join('');
  }
  function segnaScelta() {
    dove.querySelectorAll('[data-zona]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-zona') === stato.zona ? 'true' : 'false'); });
  }

  /* ---------- Vista davanti / dietro ---------- */
  function vista(v) {
    stato.vista = v;
    dove.querySelectorAll('[data-vista]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-vista') === v ? 'true' : 'false'); });
    if (stato.tre) { stato.tre.vista(v); return; }
    dietroG.style.display = v === 'dietro' ? '' : 'none';
    titoloSvg.textContent = 'Manichino di legno visto da ' + (v === 'dietro' ? 'dietro' : 'davanti');
    disegnaPunti2D();
    alone2D();
    inquadra();
  }
  function alone2D() {
    var p = stato.zona && POS[stato.vista][stato.zona];
    if (!p) { alone.classList.remove('on'); return; }
    alone.setAttribute('cx', p[0]); alone.setAttribute('cy', p[1]);
    alone.classList.add('on');
  }

  /* ---------- Telefono: la zona scelta resta visibile sopra il pannello ---------- */
  // Parte del palco visibile tra la testata e il pannello (in px dal bordo alto del palco),
  // dopo che il palco è stato portato sotto la testata.
  function banda() {
    var alto = innerHeight - testataH() - 8 - (stato.aperto && mobile.matches ? pannello.offsetHeight : 0);
    return [0, Math.max(140, Math.min(palco.clientHeight, alto))];
  }
  function inquadra() {
    if (stato.tre) { stato.tre.inquadra(stato.aperto && mobile.matches ? banda() : null); return; }
    var p = stato.zona && POS[stato.vista][stato.zona];
    if (!mobile.matches || !stato.aperto || !p) { corpo.style.transform = ''; corpo.style.setProperty('--k', 1); return; }
    var w = corpo.offsetWidth, h = corpo.offsetHeight, k = 1.45;
    var x = p[0] / VB[0] * w, y = p[1] / VB[1] * h, b = banda();
    var dx = palco.clientWidth / 2 - (corpo.offsetLeft + x);
    var dy = (b[0] + b[1]) / 2 - (corpo.offsetTop + y);
    corpo.style.transformOrigin = x + 'px ' + y + 'px';
    corpo.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + k + ')';
    corpo.style.setProperty('--k', k);
  }

  /* ---------- Pannello ---------- */
  function riempi(z) {
    pannello.querySelector('[data-pannello-vuoto]').hidden = true;
    box.hidden = false;
    box.querySelector('[data-zona-nome]').textContent = z.nome;
    box.querySelector('[data-zona-testo]').textContent = z.testo;
    box.querySelector('[data-zona-trattamenti]').innerHTML = (z.trattamenti || []).map(FC.trattamento).filter(Boolean).map(function (x) {
      var t = x.t;
      return '<li><div><a href="trattamenti.html#t-' + t.id + '">' + esc(t.nome) + '</a><small>' + FC.durata(t.durata) + ' · ' + FC.prezzoTesto(t) + '</small></div>' + FC.html.pulsanteAggiungi(t, true) + '</li>';
    }).join('');
    if (window.FCpren) window.FCpren.aggiorna();
  }
  function apri() {
    stato.aperto = true;
    pannello.classList.add('is-open');
    if (mobile.matches) {
      // il palco va sotto la testata, così la zona scelta resta in vista
      var y = palco.getBoundingClientRect().top - testataH() - 8;
      if (Math.abs(y) > 24) window.scrollTo({ top: window.scrollY + y, behavior: FC.ridotto() ? 'auto' : 'smooth' });
      pannello.scrollTop = 0;
    }
    inquadra();
  }
  function chiudi() {
    if (!stato.aperto) return;
    stato.aperto = false;
    pannello.classList.remove('is-open');
    inquadra();
    var b = dove.querySelector('.punto[aria-pressed="true"]') || elenco.querySelector('[aria-pressed="true"]');
    if (b && mobile.matches) { try { b.focus({ preventScroll: true }); } catch (e) { /* niente */ } }
  }
  function scegli(id, opz) {
    var z = trova(id);
    if (!z) return;
    opz = opz || {};
    stato.zona = id;
    if (!stato.tre && !POS[stato.vista][id]) vista(stato.vista === 'davanti' ? 'dietro' : 'davanti');
    segnaScelta();
    riempi(z);
    if (stato.tre) stato.tre.evidenzia(id); else alone2D();
    // scelta una zona, il suggerimento "Trascina per girare" non serve più (e non copre i punti)
    var aiuto = dove.querySelector('.dove__aiuto');
    if (aiuto) aiuto.classList.add('is-via');
    if (opz.apri !== false) apri(); else inquadra();
    if (opz.focus !== false && !mobile.matches) { try { pannello.focus({ preventScroll: true }); } catch (e) { /* niente */ } }
    try { history.replaceState(null, '', location.pathname + '?zona=' + id); } catch (e) { /* file:// */ }
  }

  /* ---------- Eventi ---------- */
  dove.addEventListener('click', function (e) {
    var b = e.target.closest('[data-zona]');
    if (b) { scegli(b.getAttribute('data-zona')); return; }
    var v = e.target.closest('[data-vista]');
    if (v) { vista(v.getAttribute('data-vista')); return; }
    if (e.target.closest('[data-chiudi-pannello]')) chiudi();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && stato.aperto && mobile.matches && !document.querySelector('dialog[open]')) chiudi(); });
  // si ricalcola solo se cambia la larghezza (non quando si apre la tastiera)
  var largo = innerWidth;
  window.addEventListener('resize', function () {
    if (innerWidth === largo) return;
    largo = innerWidth;
    if (!mobile.matches && stato.aperto && !stato.zona) chiudi();
    inquadra();
  });

  disegnaPunti2D();
  if (dietroG) dietroG.style.display = 'none';

  // Arrivo da un link "?zona=…" (per esempio dalla home)
  var iniziale = new URLSearchParams(location.search).get('zona');
  if (iniziale && trova(iniziale)) scegli(iniziale, { focus: false });

  window.FCdove = {
    ZONE: ZONE, POS: POS, stato: stato, scegli: scegli, chiudi: chiudi, vista: vista, banda: banda,
    // il 3D si registra qui: { evidenzia(id), vista(v), inquadra(banda|null) }
    attiva3D: function (api) {
      stato.tre = api;
      dove.classList.add('is-3d');
      corpo.style.transform = '';
      if (stato.zona) api.evidenzia(stato.zona);
      api.vista(stato.vista);
      inquadra();
    },
    spegni3D: function () { stato.tre = null; dove.classList.remove('is-3d'); vista(stato.vista); }
  };

  /* ---------- Il manichino 3D (js/manichino.js): arriva dopo, se il dispositivo lo regge ---------- */
  (function () {
    if (FC.ridotto() || !window.IntersectionObserver || !window.ResizeObserver) return;
    try {
      var gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !navigator.webdriver });
      if (!gl) return;
      var perdi = gl.getExtension('WEBGL_lose_context');
      if (perdi) perdi.loseContext();
    } catch (e) { return; }
    var parti = function () {
      import(new URL('js/manichino.js?v=1', document.baseURI).href).then(function (m) {
        return m.avviaDove({ dove: dove, palco: palco, tela: dove.querySelector('[data-tela]'), punti: dove.querySelector('[data-punti-3d]'), FCdove: window.FCdove });
      }).catch(function (err) {
        console.warn('Manichino 3D non disponibile: resta la figura 2D.', err);
        if (stato.tre) window.FCdove.spegni3D();
      });
    };
    if ('requestIdleCallback' in window) requestIdleCallback(parti, { timeout: 1500 }); else setTimeout(parti, 500);
  })();
})();
