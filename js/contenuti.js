/* ==========================================================================
   FULCRO · contenuti.js — costruisce dalle voci di config.js:
   ambiti della home, listino dei trattamenti, team, testi della prima visita.
   ========================================================================== */
(function () {
  'use strict';
  var FC = window.FC, C = FC.C, esc = FC.esc;
  var ICONE = 'img/icone.svg?v=1';
  function ic(nome, classe) { return '<svg class="ic' + (classe ? ' ' + classe : '') + '" aria-hidden="true"><use href="' + ICONE + '#i-' + nome + '"/></svg>'; }

  /* Misure delle foto: [piccola, grande, larghezza, altezza]. Di base 800/1600, 3:2 */
  var MISURE = {
    'terapie-strumentali': [600, 1100, 1100, 1954],
    'studio-attesa': [800, 1600, 1600, 1600]
  };
  function foto(nome, alt, sizes, pos) {
    var m = MISURE[nome] || [800, 1600, 1600, 1067];
    var base = 'assets/img/' + nome + '-';
    return '<img src="' + base + m[0] + '.webp" srcset="' + base + m[0] + '.webp ' + m[0] + 'w, ' + base + m[1] + '.webp ' + m[1] + 'w" sizes="' + sizes + '"' +
      ' alt="' + esc(alt || '') + '" width="' + m[2] + '" height="' + m[3] + '" loading="lazy" decoding="async"' + (pos ? ' style="object-position:' + pos + '"' : '') + '>';
  }
  function pulsanteAggiungi(t, piccolo) {
    return '<button class="aggiungi" type="button" data-aggiungi="' + t.id + '" aria-pressed="false" aria-label="Aggiungi ' + esc(t.nome) + ' alla prenotazione">' +
      ic('piu', 'ic-piu') + ic('spunta', 'ic-spunta') + '<span data-etichetta>' + (piccolo ? 'Aggiungi' : 'Aggiungi') + '</span></button>';
  }
  function meta(t) {
    var parti = [];
    if (t.sedute) parti.push('<span>' + ic('cal') + t.sedute + ' sedute da ' + t.durata + ' min</span>', '<span>' + FC.euro(Math.round(t.prezzo / t.sedute)) + ' a seduta</span>');
    else parti.push('<span>' + ic('orologio') + FC.durata(t.durata) + '</span>');
    if (t.domicilio) parti.push('<span>' + ic('casa') + 'A casa tua</span>');
    return '<p class="voce__meta">' + parti.join('') + '</p>';
  }
  FC.html = { ic: ic, foto: foto, pulsanteAggiungi: pulsanteAggiungi };

  /* ---------- Home: gli ambiti (carosello sul telefono) ---------- */
  var servizi = document.querySelector('[data-servizi]');
  if (servizi) {
    var amb = C.categorie.filter(function (c) { return c.fotoHome; });
    servizi.innerHTML = amb.map(function (c, i) {
      var n = c.trattamenti.length;
      return '<li class="servizio" data-entra><a href="trattamenti.html#' + c.id + '">' +
        '<figure class="foto">' + foto(c.fotoHome, c.fotoHomeAlt, '(min-width: 1024px) 23vw, 80vw', c.fotoHomePos) + '</figure>' +
        '<span class="servizio__num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<h3>' + esc(c.nome) + '</h3><p>' + esc(c.intro) + '</p>' +
        '<span class="link-freccia">' + n + (n === 1 ? ' trattamento' : ' trattamenti') + ' ' + ic('freccia') + '</span></a></li>';
    }).join('');
    var punti = document.querySelector('[data-punti-servizi]');
    if (punti) {
      punti.innerHTML = amb.map(function (_, i) { return '<span' + (i ? '' : ' class="on"') + '></span>'; }).join('');
      var segna = function () {
        var primo = servizi.children[0];
        if (!primo) return;
        var passo = primo.getBoundingClientRect().width + 16;
        var i = Math.round(servizi.scrollLeft / passo);
        if (servizi.scrollLeft + servizi.clientWidth >= servizi.scrollWidth - 4) i = amb.length - 1;
        Array.prototype.forEach.call(punti.children, function (s, k) { s.classList.toggle('on', k === i); });
      };
      servizi.addEventListener('scroll', segna, { passive: true });
    }
  }

  /* ---------- Durata e prezzo di un trattamento dentro un testo ---------- */
  document.querySelectorAll('[data-tratt-info]').forEach(function (el) {
    var x = FC.trattamento(el.getAttribute('data-tratt-info'));
    if (!x) { el.hidden = true; return; }
    el.innerHTML = '<span class="cifra__nome">' + esc(x.t.nome) + '</span> · ' + FC.durata(x.t.durata) + ' · ' + FC.prezzoTesto(x.t) + (C.demo ? '<span class="sr-only"> (valore di esempio)</span>' : '');
  });

  /* ---------- Testi della prima visita (FAQ e pagina) ---------- */
  document.querySelectorAll('[data-pv]').forEach(function (el) {
    var v = (C.primaVisita || {})[el.getAttribute('data-pv')];
    if (v) el.textContent = v; else el.hidden = true;
  });

  /* ---------- Trattamenti: schede e listino ---------- */
  var listino = document.querySelector('[data-listino]');
  if (listino) {
    /* Colonna vertebrale (categoria con "colonna" in config.js): subito l'immagine ferma,
       poi il 3D (js/colonna.js) quando la sezione si avvicina. x e y = posizione di ogni
       tratto nell'immagine ferma, in % (da fotografaColonna). */
    var TRATTI = [
      { id: 'cervicale', nome: 'Cervicale', sotto: '7 vertebre', lato: 'sinistra', x: 49.15, y: 12.9 },
      { id: 'dorsale', nome: 'Dorsale', sotto: '12 vertebre', lato: 'destra', x: 51.65, y: 33.85 },
      { id: 'lombare', nome: 'Lombare', sotto: '5 vertebre', lato: 'sinistra', x: 47.84, y: 60.38 },
      { id: 'sacro', nome: 'Sacro', sotto: '5 vertebre unite', lato: 'destra', x: 51.94, y: 74.76 }
    ];
    var colonnaHtml = function (k) {
      return '<figure class="colonna" data-colonna data-entra>' +
        '<div class="colonna__testo"><p class="occhiello">' + esc(k.occhiello) + '</p><h3>' + esc(k.titolo) + '</h3><p>' + esc(k.testo) + '</p></div>' +
        '<div class="colonna__palco" data-colonna-palco>' +
        '<img class="colonna__ferma" src="assets/3d/colonna-600.webp" srcset="assets/3d/colonna-600.webp 600w, assets/3d/colonna-1000.webp 1000w" sizes="(min-width: 1024px) 400px, 88vw" width="1000" height="1000" alt="" loading="lazy">' +
        '<canvas class="colonna__tela" aria-hidden="true"></canvas>' +
        '<svg class="colonna__linee" aria-hidden="true" focusable="false">' +
        TRATTI.map(function (t) { return '<line data-linea="' + t.id + '" x1="' + (t.lato === 'sinistra' ? 37 : 63) + '%" y1="' + t.y + '%" x2="' + t.x + '%" y2="' + t.y + '%"/>'; }).join('') +
        TRATTI.map(function (t) { return '<circle class="anello" data-segno="' + t.id + '" cx="' + t.x + '%" cy="' + t.y + '%" r="5.5"/><circle class="centro" data-segno="' + t.id + '" cx="' + t.x + '%" cy="' + t.y + '%" r="2"/>'; }).join('') +
        '</svg><ul class="colonna__nomi" aria-label="I tratti della colonna">' +
        TRATTI.map(function (t) { return '<li class="a-' + t.lato + '" data-tratto="' + t.id + '" style="--y:' + t.y + '%"><strong>' + t.nome + '</strong> <small>' + t.sotto + '</small></li>'; }).join('') +
        '</ul></div>' +
        '<figcaption class="sr-only">Modello stilizzato di colonna vertebrale in ceramica bianca, con i tratti cervicale, dorsale, lombare e sacro.</figcaption></figure>';
    };
    var avviaColonna = function () {
      var fig = listino.querySelector('[data-colonna]');
      if (!fig || FC.ridotto() || !window.IntersectionObserver || !window.ResizeObserver) return;
      try {
        var gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !navigator.webdriver });
        if (!gl) return;
        var perdi = gl.getExtension('WEBGL_lose_context');
        if (perdi) perdi.loseContext();
      } catch (e) { return; }
      var io3 = new IntersectionObserver(function (v) {
        if (!v[0].isIntersecting) return;
        io3.disconnect();
        import(new URL('js/colonna.js?v=1', document.baseURI).href).then(function (m) { return m.avviaColonna(fig); })
          .catch(function (err) { console.warn('Colonna 3D non disponibile: resta l’immagine ferma.', err); });
      }, { rootMargin: '300px 0px' });
      io3.observe(fig);
    };

    var CORTO = 3;
    var espandi = function (ul) {
      if (!ul || !ul.classList.contains('listino--corto')) return;
      ul.classList.remove('listino--corto');
      var bt = ul.parentNode.querySelector('[data-vedi-tutti]');
      if (bt) bt.remove();
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    };
    var schede = document.querySelector('[data-schede]');
    schede.innerHTML = C.categorie.map(function (c, i) {
      return '<a class="scheda" href="#' + c.id + '"' + (i ? '' : ' aria-current="true"') + '>' + esc(c.nome) + '</a>';
    }).join('');
    listino.innerHTML = C.categorie.map(function (c, i) {
      var n = c.trattamenti.length;
      return '<section class="categoria' + (c.foto ? '' : ' categoria--senza-foto') + (c.colonna ? ' categoria--colonna' : '') + '" id="' + c.id + '" aria-labelledby="cat-' + c.id + '">' +
        '<div class="categoria__lato"><div class="categoria__testa">' +
        '<p class="occhiello occhiello--num"><span class="num">' + String(i + 1).padStart(2, '0') + '</span> · ' + n + (n === 1 ? ' trattamento' : ' trattamenti') + '</p>' +
        '<h2 id="cat-' + c.id + '" data-righe>' + esc(c.nome) + '</h2><p>' + esc(c.intro) + '</p></div>' +
        (c.foto ? '<figure class="foto categoria__foto" data-tenda>' + foto(c.foto, c.fotoAlt, '(min-width: 1024px) 38vw, 100vw') +
          (C.demo ? '<figcaption class="etichetta-foto">Immagine di esempio</figcaption>' : '') + '</figure>' : '') +
        '</div><ul class="listino' + (n > CORTO ? ' listino--corto' : '') + '" data-sequenza>' +
        c.trattamenti.map(function (t) {
          return '<li class="voce" id="t-' + t.id + '" data-entra>' +
            '<div class="voce__testa"><h3>' + esc(t.nome) + '</h3>' +
            '<p class="voce__prezzo">' + (t.sedute ? '' : '<small>da</small>') + FC.euro(t.prezzo) + '</p></div>' +
            '<p>' + esc(t.descrizione) + '</p>' +
            '<div class="voce__azioni">' + meta(t) + pulsanteAggiungi(t) + '</div></li>';
        }).join('') + '</ul>' +
        // sul telefono le categorie lunghe mostrano i primi 3 trattamenti (il CSS nasconde gli altri)
        (n > CORTO ? '<button class="btn btn--linea btn--largo vedi-tutti" type="button" data-vedi-tutti>Vedi tutti i ' + n + ' trattamenti</button>' : '') +
        (c.colonna ? colonnaHtml(c.colonna) : '') + '</section>';
    }).join('');
    avviaColonna();
    listino.addEventListener('click', function (e) {
      var bt = e.target.closest('[data-vedi-tutti]');
      if (!bt) return;
      var ul = bt.parentNode.querySelector('.listino');
      var primo = ul.children[CORTO];
      espandi(ul);
      // il fuoco va al primo trattamento comparso, senza spostare la pagina
      if (primo) { primo.setAttribute('tabindex', '-1'); try { primo.focus({ preventScroll: true }); } catch (err) { /* niente */ } }
    });

    // Scheda attiva mentre si scorre (senza spostare la pagina in verticale)
    var link = Array.prototype.slice.call(schede.querySelectorAll('a'));
    var attiva = function (id) {
      link.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + id;
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        if (on) {
          var x = a.offsetLeft - (schede.clientWidth - a.offsetWidth) / 2;
          schede.scrollTo({ left: Math.max(0, x), behavior: FC.ridotto() ? 'auto' : 'smooth' });
        }
      });
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (voci) {
        voci.forEach(function (v) { if (v.isIntersecting) attiva(v.target.id); });
      }, { rootMargin: '-35% 0px -60% 0px' });
      listino.querySelectorAll('.categoria').forEach(function (s) { io.observe(s); });
    }
    FC.preparaBordi();

    // Arrivo da un link "#t-…": il trattamento si evidenzia
    var evidenzia = function () {
      var h = location.hash.slice(1);
      if (h.indexOf('t-') !== 0) return;
      var el = document.getElementById(h);
      if (!el) return;
      espandi(el.closest('.listino--corto'));
      el.classList.add('is-evidenza');
      setTimeout(function () { el.classList.remove('is-evidenza'); }, 4000);
    };
    evidenzia();
    window.addEventListener('hashchange', evidenzia);
    // il listino nasce qui: se si arriva con un "#…", si va al punto giusto
    if (location.hash.length > 1) {
      var dest = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (dest) requestAnimationFrame(function () { dest.scrollIntoView(); });
    }
  }

  /* ---------- Team (segnaposto: iniziali, niente foto) ---------- */
  var team = document.querySelector('[data-team]');
  if (team) {
    team.innerHTML = (C.team || []).map(function (p) {
      return '<li class="persona" data-entra><span class="persona__iniziali" aria-hidden="true">' + esc(p.iniziali) + '</span><div>' +
        '<h3>' + esc(p.nome) + '</h3><p class="persona__ruolo">' + esc(p.ruolo) + '</p>' +
        '<p>' + esc(p.albo) + '</p>' + (p.ambiti ? '<p>' + esc(p.ambiti) + '</p>' : '') + '</div></li>';
    }).join('');
  }
})();
