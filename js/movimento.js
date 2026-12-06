/* ==========================================================================
   FULCRO · movimento.js — video dell'apertura ed effetti allo scorrimento.
   Solo transform, opacity e clip-path. Niente scroll-jacking.
   Con "riduci movimento": tutto visibile subito, video fermo.
   ========================================================================== */
(function () {
  'use strict';
  var d = document.documentElement, FC = window.FC;

  /* ---------- Video dell'apertura: pausa, e in pausa fuori schermo ---------- */
  var video = document.querySelector('[data-video-apertura]');
  var pausa = document.querySelector('[data-pausa-video]');
  if (video) {
    if (FC.ridotto()) {
      video.pause(); video.hidden = true;
      if (pausa) pausa.hidden = true;
    } else {
      var fermatoDaTe = false, visibile = true;
      var segnaPausa = function () {
        if (!pausa) return;
        pausa.setAttribute('aria-pressed', video.paused ? 'true' : 'false');
        pausa.setAttribute('aria-label', video.paused ? 'Riproduci il video' : 'Metti in pausa il video');
      };
      var prova = function () {
        if (fermatoDaTe || !visibile || document.hidden) return;
        var p = video.play();
        if (p && p.catch) p.catch(function () { /* risparmio energetico: resta la locandina */ });
      };
      video.addEventListener('play', segnaPausa);
      video.addEventListener('pause', segnaPausa);
      if (pausa) pausa.addEventListener('click', function () {
        if (video.paused) { fermatoDaTe = false; prova(); } else { fermatoDaTe = true; video.pause(); }
      });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (v) {
          visibile = v[0].isIntersecting;
          if (visibile) prova(); else video.pause();
        }).observe(video.closest('section') || video);
      }
      document.addEventListener('visibilitychange', function () { if (document.hidden) video.pause(); else prova(); });
    }
  }

  /* ---------- Effetti: solo se GSAP c'è e il movimento è attivo ---------- */
  var gsap = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
  if (!d.classList.contains('movimento-on') || !gsap || !ST) {
    d.classList.remove('movimento-on');
    document.querySelectorAll('.passo').forEach(function (p) { p.classList.add('on'); });
    return;
  }
  window.FC_MOV = true;
  gsap.registerPlugin(ST);
  if (Split) gsap.registerPlugin(Split);
  // la tastiera del telefono (cambia solo l'altezza) non ricalcola niente
  ST.config({ ignoreMobileResize: true });

  /* Titoli: righe che salgono da una maschera, una volta sola */
  document.querySelectorAll('[data-righe]').forEach(function (el) {
    var apertura = !!el.closest('.apertura');
    var st = apertura ? null : { trigger: el, start: 'top 88%', once: true };
    if (!Split) {
      gsap.set(el, { visibility: 'visible' });
      gsap.from(el, { y: 24, opacity: 0, duration: .9, ease: 'expo.out', scrollTrigger: st });
      return;
    }
    Split.create(el, {
      type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'riga',
      onSplit: function (self) {
        gsap.set(el, { visibility: 'visible' });
        return gsap.from(self.lines, { yPercent: 110, duration: apertura ? 1.15 : .95, ease: 'expo.out', stagger: .085, delay: apertura ? .2 : 0, scrollTrigger: st });
      }
    });
  });

  /* Apertura: testo che entra e leggera parallasse del video */
  var entraA = document.querySelectorAll('[data-entra-apertura]');
  if (entraA.length) gsap.to(entraA, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: .09, delay: .45 });
  var media = document.querySelector('[data-apertura-media]');
  if (media) {
    var strati = media.querySelectorAll('video, img');
    gsap.set(strati, { scale: 1.08 });
    gsap.to(strati, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: media.closest('section'), start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.apertura__testo', { y: -28, ease: 'none', scrollTrigger: { trigger: media.closest('section'), start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* Foto: tenda che si apre (clip-path) e zoom leggero */
  gsap.utils.toArray('[data-tenda]').forEach(function (f) {
    var img = f.querySelector('img');
    var tl = gsap.timeline({ scrollTrigger: { trigger: f, start: 'top 86%', once: true } });
    tl.fromTo(f, { clipPath: 'inset(100% 0% 0% 0% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.3, ease: 'expo.out' });
    if (img) tl.fromTo(img, { scale: 1.08 }, { scale: 1, duration: 1.7, ease: 'expo.out' }, 0);
  });

  /* Schede e card: in sequenza */
  ST.batch('[data-entra]', {
    start: 'top 90%', once: true,
    onEnter: function (gruppo) {
      // dopo un salto (schede, link con #) quelle già sopra lo schermo compaiono subito:
      // così le schede visibili non aspettano in coda
      var sopra = gruppo.filter(function (el) { return el.getBoundingClientRect().bottom < 0; });
      var resto = gruppo.filter(function (el) { return sopra.indexOf(el) === -1; });
      if (sopra.length) gsap.set(sopra, { opacity: 1, y: 0, overwrite: true });
      if (resto.length) gsap.to(resto, { opacity: 1, y: 0, duration: .85, ease: 'expo.out', stagger: .08, overwrite: true });
    }
  });

  /* Prima visita: la linea si riempie, le giunture si accendono una dopo l'altra */
  document.querySelectorAll('[data-passi-visita]').forEach(function (passi) {
    var riempi = passi.querySelector('.passi__riempi');
    if (riempi) gsap.fromTo(riempi, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: passi, start: 'top 70%', end: 'bottom 70%', scrub: .5 } });
    passi.querySelectorAll('.passo').forEach(function (p) {
      ST.create({ trigger: p, start: 'top 70%', onEnter: function () { p.classList.add('on'); }, onLeaveBack: function () { p.classList.remove('on'); } });
    });
  });

  // a caratteri caricati le misure cambiano un poco: si ricalcola una volta
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
})();
