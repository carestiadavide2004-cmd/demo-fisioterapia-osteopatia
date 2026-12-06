/* ==========================================================================
   FULCRO · mappa.js — la mappa si carica SOLO dopo il tocco su
   "Mostra la mappa" (Leaflet in locale + tessere OpenStreetMap).
   Prima del tocco nessuna richiesta verso siti esterni.
   ========================================================================== */
(function () {
  'use strict';
  var FC = window.FC, M = FC.C.studio.mappa;
  function carica(src, css) {
    return new Promise(function (ok, ko) {
      var el = document.createElement(css ? 'link' : 'script');
      if (css) { el.rel = 'stylesheet'; el.href = src; } else { el.src = src; }
      el.onload = ok; el.onerror = ko;
      document.head.appendChild(el);
    });
  }
  document.querySelectorAll('[data-mappa]').forEach(function (box) {
    var btn = box.querySelector('[data-mostra-mappa]'), tela = box.querySelector('[data-mappa-tela]');
    btn.addEventListener('click', function () {
      btn.disabled = true; btn.textContent = 'Carico la mappa…';
      var pronta = window.L ? Promise.resolve() : Promise.all([carica('js/vendor/leaflet/leaflet.css', true), carica('js/vendor/leaflet/leaflet.js')]);
      pronta.then(function () {
        tela.hidden = false;
        var touch = matchMedia('(pointer: coarse)').matches;
        var mappa = L.map(tela, { scrollWheelZoom: false, dragging: !touch, zoomControl: true, attributionControl: true }).setView([M.lat, M.lng], M.zoom);
        L.tileLayer(M.tile, { maxZoom: 19, attribution: M.attribuzione }).addTo(mappa);
        var icona = L.divIcon({ className: 'mappa__segno', html: '<span></span>', iconSize: [34, 34], iconAnchor: [17, 17] });
        L.marker([M.lat, M.lng], { icon: icona, keyboard: false, title: FC.C.studio.indirizzoCompleto }).addTo(mappa);
        box.classList.add('is-caricata');
        if (touch) {
          // sul telefono la mappa non "cattura" lo scorrimento: si sposta con due dita o con i pulsanti
          mappa.on('click', function () { mappa.dragging.enable(); });
        }
      }).catch(function () {
        btn.disabled = false; btn.textContent = 'Mostra la mappa';
        FC.avviso('La mappa non si è caricata. Usa “Apri in Google Maps”.');
      });
    });
  });
})();
