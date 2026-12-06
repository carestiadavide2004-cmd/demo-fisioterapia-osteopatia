/* ==========================================================================
   FULCRO · scena-movimento.js — home, "Il corpo in movimento"
   La sezione è alta circa quattro schermate e il palco resta fermo (sticky):
   scorrendo cambiano le quattro pose e le schede. Il manichino 3D
   (js/manichino.js) si carica solo quando la sezione si avvicina; finché non
   c'è, o se il dispositivo non lo regge, restano le immagini delle pose.
   Con "riduci movimento" la sezione resta una fila di quattro immagini ferme.
   Nessuno scroll-jacking: lo scorrimento resta libero, la scena lo segue.
   ========================================================================== */
(function () {
  'use strict';
  var sez = document.querySelector('[data-movimento]');
  if (!sez || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var palco = sez.querySelector('[data-palco]');
  var schede = [].slice.call(sez.querySelectorAll('.posa'));
  var passi = [].slice.call(sez.querySelectorAll('[data-passi] li'));
  var poster = [].slice.call(sez.querySelectorAll('[data-poster]'));
  var fine = sez.querySelector('.movimento__fine');
  // Tratti dello scorrimento: introduzione, quattro pose (ognuna ferma per un po', poi passa alla successiva), fine
  var P0 = 0.07, PF = 0.86, PE = 0.93, N = 4, TIENI = 0.58, S = (PF - P0) / N;
  var clamp01 = function (x) { return Math.min(1, Math.max(0, x)); };
  var liscio = function (x) { x = clamp01(x); return x * x * (3 - 2 * x); };

  sez.classList.remove('movimento--fermo');

  function progresso() {
    var r = sez.getBoundingClientRect(), corsa = r.height - innerHeight;
    return corsa > 0 ? clamp01(-r.top / corsa) : 0;
  }
  // t: posa continua (0…3, 4 = in piedi alla fine). g: avanzamento nel tratto fermo (-0.5…0.5).
  // k: scheda da mostrare (-1 introduzione, 4 fine).
  function tempo(p) {
    if (p <= P0) return { t: 0, g: -1 + 0.5 * (p / P0), k: -1 };
    if (p >= PF) { var e = clamp01((p - PF) / (PE - PF)); return { t: 3 + liscio(e), g: 0.5, k: 4 }; }
    var x = (p - P0) / S, k = Math.min(N - 1, Math.floor(x)), u = x - k;
    if (k === N - 1) return { t: 3, g: u - 0.5, k: 3 };
    if (u <= TIENI) return { t: k, g: u / TIENI - 0.5, k: k };
    var f = (u - TIENI) / (1 - TIENI);
    return { t: k + liscio(f), g: 0.5, k: f < 0.5 ? k : k + 1 };
  }

  var treD = false, ultimaK = null;
  function mostraPoster(k) {
    poster.forEach(function (im, i) {
      var on = i === k;
      if (on && !treD && im.getAttribute('data-src')) {
        im.srcset = im.getAttribute('data-srcset'); im.src = im.getAttribute('data-src');
        im.removeAttribute('data-src'); im.removeAttribute('data-srcset');
      }
      im.classList.toggle('is-on', on);
    });
  }
  var raf = 0;
  function aggiorna() {
    raf = 0;
    var p = progresso(), s = tempo(p);
    sez.classList.toggle('oltre-intro', p > P0 * 0.5);
    sez.classList.toggle('alla-fine', p >= PF + (PE - PF) * 0.4);
    if (s.k !== ultimaK) {
      ultimaK = s.k;
      schede.forEach(function (el, i) { el.classList.toggle('on', i === s.k); });
      passi.forEach(function (el, i) { el.classList.toggle('on', i === s.k); });
      mostraPoster(s.k >= 0 && s.k < N ? s.k : 0);
    }
    if (window.FCmov.sveglia) window.FCmov.sveglia();
  }
  function chiedi() { if (!raf) raf = requestAnimationFrame(aggiorna); }
  addEventListener('scroll', chiedi, { passive: true });
  addEventListener('resize', chiedi);

  // Con la tastiera: se il fuoco entra in una scheda nascosta, la pagina scorre fino alla sua posa
  function vaiA(p) {
    var r = sez.getBoundingClientRect(), corsa = r.height - innerHeight;
    window.scrollTo(0, window.scrollY + r.top + corsa * p);
  }
  schede.forEach(function (el, i) {
    el.addEventListener('focusin', function () { if (!el.classList.contains('on')) vaiA(P0 + S * (i + 0.3)); });
  });
  if (fine) fine.addEventListener('focusin', function () { if (!sez.classList.contains('alla-fine')) vaiA(PE + 0.02); });

  window.FCmov = { progresso: progresso, tempo: tempo, P0: P0, PF: PF, PE: PE, sveglia: null };
  aggiorna();

  // Il 3D si carica solo se il dispositivo lo regge e quando la sezione si avvicina
  function regge3D() {
    if (!window.IntersectionObserver || !window.ResizeObserver) return false;
    try {
      var c = document.createElement('canvas');
      var gl = c.getContext('webgl2', { failIfMajorPerformanceCaveat: !navigator.webdriver });
      if (!gl) return false;
      var perdi = gl.getExtension('WEBGL_lose_context');
      if (perdi) perdi.loseContext();
      return true;
    } catch (e) { return false; }
  }
  if (!regge3D()) return;
  var io = new IntersectionObserver(function (voci) {
    if (!voci[0].isIntersecting) return;
    io.disconnect();
    import(new URL('js/manichino.js?v=1', document.baseURI).href).then(function (m) {
      return m.avviaMovimento({
        sez: sez, palco: palco, tela: sez.querySelector('[data-tela]'),
        punto: sez.querySelector('[data-punto]'), linea: sez.querySelector('[data-linea]'), mov: window.FCmov,
        spento: function () { treD = false; sez.classList.remove('is-3d'); ultimaK = null; aggiorna(); }
      });
    }).then(function () {
      treD = true;
      sez.classList.add('is-3d');
    }).catch(function (err) {
      console.warn('Manichino 3D non disponibile: restano le immagini delle pose.', err);
    });
  }, { rootMargin: '120% 0px' });
  io.observe(sez);
})();
