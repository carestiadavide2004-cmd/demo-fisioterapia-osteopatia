/* ==========================================================================
   FULCRO · prenota.js — la prenotazione:
   trattamenti scelti (salvati nel telefono), barra in basso, foglio con
   giorno, ora, nome e telefono, invio su WhatsApp.
   Nessun campo sulla salute: solo nome, telefono, trattamenti, giorno, ora
   (e la zona per il domicilio).
   Agendo (orari liberi veri) si aggancia qui: vedi js/agendo.js.
   ========================================================================== */
(function () {
  'use strict';
  var FC = window.FC, C = FC.C, P = C.prenotazione, esc = FC.esc;
  var CHIAVE = 'fulcro-prenotazione';

  /* ---------- Trattamenti scelti ---------- */
  var voci = carica();
  function carica() {
    try {
      var a = JSON.parse(localStorage.getItem(CHIAVE) || '[]');
      return Array.isArray(a) ? a.filter(function (id, i) { return FC.trattamento(id) && a.indexOf(id) === i; }) : [];
    } catch (e) { return []; }
  }
  function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(voci)); } catch (e) { /* modalità privata: pazienza */ } }
  function elementi() { return voci.map(function (id) { return FC.trattamento(id).t; }); }
  function totDurata() { return elementi().reduce(function (s, t) { return s + t.durata; }, 0); }
  function totPrezzo() { return elementi().reduce(function (s, t) { return s + t.prezzo; }, 0); }
  function haDomicilio() { return elementi().some(function (t) { return t.domicilio; }); }

  /* ---------- Elementi della pagina ---------- */
  var foglio = document.getElementById('prenotazione');
  var $ = function (sel) { return foglio.querySelector(sel); };
  var barra = document.querySelector('[data-barra]');
  var el = {
    vuoto: $('[data-vuoto]'), scelte: $('[data-vuoto-scelte]'), pieno: $('[data-pieno]'), fatto: $('[data-fatto]'), piede: foglio.querySelector('[data-piede]'),
    corpo: $('.foglio__corpo'), righe: $('[data-voci-pren]'), durata: $('[data-t-durata]'), prezzo: $('[data-t-prezzo]'),
    bloccoZona: $('[data-blocco-zona]'), zona: $('[data-zona]'), giorni: $('[data-giorni]'), ore: $('[data-ore]'),
    aiutoDurata: $('[data-aiuto-durata]'), aiutoOrario: $('[data-aiuto-orario]'), notaAgendo: $('[data-nota-agendo]'),
    nome: $('#f-nome'), tel: $('#f-tel'), privacy: $('[data-privacy]'),
    errore: foglio.querySelector('[data-errore]'), invia: foglio.querySelector('[data-invia]'),
    inviaTesto: foglio.querySelector('[data-invia-testo]'), inviaNota: foglio.querySelector('[data-invia-nota]')
  };
  el.zona.innerHTML = '<option value="">Scegli la zona</option>' + (P.zoneDomicilio || []).map(function (z) { return '<option>' + esc(z) + '</option>'; }).join('');

  var pren = { giorno: null, ora: null };

  /* ---------- Pulsanti "Aggiungi" e barra ---------- */
  function aggiornaPulsanti() {
    document.querySelectorAll('[data-aggiungi]').forEach(function (b) {
      var id = b.getAttribute('data-aggiungi'), on = voci.indexOf(id) !== -1, t = FC.trattamento(id);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var et = b.querySelector('[data-etichetta]');
      if (et) et.textContent = on ? 'Aggiunto' : 'Aggiungi';
      if (t) b.setAttribute('aria-label', (on ? 'Togli ' : 'Aggiungi ') + t.t.nome + (on ? ' dalla prenotazione' : ' alla prenotazione'));
    });
  }
  function riassunto() {
    var n = voci.length;
    if (!n) return '';
    return (n === 1 ? elementi()[0].nome : n + ' trattamenti') + ' · ' + FC.durata(totDurata());
  }
  function aggiornaBarra(salto) {
    if (!barra) return;
    var n = voci.length, car = barra.querySelector('[data-barra-carrello]');
    barra.classList.toggle('ha-voci', n > 0);
    car.hidden = !n;
    barra.querySelector('.barra__azioni').hidden = !!n;
    var num = barra.querySelector('[data-b-numero]');
    num.textContent = n;
    barra.querySelector('[data-b-riassunto]').textContent = riassunto();
    barra.querySelector('[data-b-totale]').textContent = n ? FC.euro(totPrezzo()) : '';
    car.setAttribute('aria-label', 'Vedi la tua prenotazione: ' + riassunto() + ', totale indicativo ' + FC.euro(totPrezzo()));
    if (salto && !FC.ridotto()) { num.classList.remove('is-salto'); num.getBoundingClientRect(); num.classList.add('is-salto'); }
  }
  function cambia(id, aggiungi, zitto) {
    var t = FC.trattamento(id);
    if (!t) return;
    var i = voci.indexOf(id);
    if (aggiungi && i === -1) voci.push(id);
    if (!aggiungi && i !== -1) voci.splice(i, 1);
    salva(); aggiornaPulsanti(); aggiornaBarra(aggiungi);
    if (foglio.open) disegnaFoglio();
    if (!zitto) FC.avviso((aggiungi ? 'Aggiunto: ' : 'Tolto: ') + t.t.nome);
  }

  /* ---------- Giorni e orari (modalità WhatsApp) ----------
     Orari ogni 30 minuti dentro l'orario di apertura, con tutta la durata
     prima della chiusura. Oggi: solo da adesso + 2 ore (ora italiana). */
  // Agendo (se acceso, pronto e adatto a questi trattamenti) decide orari e giorni chiusi
  function ag() { return window.FCagendo && window.FCagendo.pronto() ? window.FCagendo : null; }
  function agAttesa() { return !!(window.FCagendo && window.FCagendo.inCarica()); }
  function orariPer(data) {
    var a = ag();
    if (a) return a.orari(data);
    if (agAttesa()) return [];   // gli orari liberi stanno arrivando
    var dur = totDurata(), r = FC.oraRoma(), out = [];
    if (data < r.data) return out;
    FC.fasce(data).forEach(function (f) {
      for (var m = f[0]; m + dur <= f[1]; m += P.intervallo) {
        if (data === r.data && m < r.min + P.anticipoMinuti) continue;
        out.push(m);
      }
    });
    return out;
  }
  function giorni() {
    var oggi = FC.oraRoma().data, out = [], a = ag(), attesa = !a && agAttesa();
    var n = a ? Math.min(P.giorni, a.giorniMax()) : P.giorni;
    for (var i = 0; i < n; i++) {
      var d = FC.piuGiorni(oggi, i);
      var chiuso = a ? !a.aperto(d) : !FC.fasce(d).length;
      var stato = chiuso ? 'chiuso' : (attesa || orariPer(d).length ? 'ok' : 'pieno');
      out.push({ data: d, stato: stato });
    }
    return out;
  }

  /* ---------- Disegno del foglio ---------- */
  var SCELTE_VUOTO = ['prima-visita-fisio', 'prima-visita-osteo', 'valutazione-funzionale', 'domicilio'];
  function disegnaVuoto() {
    el.scelte.innerHTML = SCELTE_VUOTO.map(FC.trattamento).filter(Boolean).map(function (x) {
      var t = x.t;
      return '<li><div><a href="trattamenti.html#t-' + t.id + '">' + esc(t.nome) + '</a><small>' + FC.durata(t.durata) + ' · ' + FC.prezzoTesto(t) + '</small></div>' + FC.html.pulsanteAggiungi(t, true) + '</li>';
    }).join('');
    aggiornaPulsanti();
  }
  function disegnaRighe() {
    el.righe.innerHTML = elementi().map(function (t) {
      var sotto = t.sedute ? 'Prima di ' + t.sedute + ' sedute · ' + t.durata + ' min' : FC.durata(t.durata) + (t.domicilio ? ' · a domicilio' : '');
      return '<li><span class="righe__nome">' + esc(t.nome) + '<small>' + sotto + '</small></span>' +
        '<span class="righe__prezzo">' + FC.prezzoTesto(t) + '</span>' +
        '<button class="righe__togli" type="button" data-togli="' + t.id + '" aria-label="Togli ' + esc(t.nome) + '">' + FC.html.ic('cestino') + '</button></li>';
    }).join('');
    el.durata.textContent = FC.durata(totDurata());
    el.prezzo.textContent = FC.euro(totPrezzo());
  }
  function radio(attr, valore, on, testo, extra) {
    return '<button type="button" role="radio" ' + attr + '="' + valore + '" aria-checked="' + (on ? 'true' : 'false') + '" tabindex="' + (on ? 0 : -1) + '"' + (extra || '') + '>' + testo + '</button>';
  }
  function primoFocus(box) { // nessuno scelto: il primo attivo riceve il Tab
    if (!box.querySelector('[tabindex="0"]')) { var p = box.querySelector('[role="radio"]:not([disabled])'); if (p) p.tabIndex = 0; }
  }
  function disegnaGiorni() {
    var lista = giorni(), oggi = FC.oraRoma().data;
    var ok = lista.filter(function (g) { return g.stato === 'ok'; });
    if (!ok.some(function (g) { return g.data === pren.giorno; })) { pren.giorno = ok.length ? ok[0].data : null; pren.ora = null; }
    el.giorni.innerHTML = lista.map(function (g) {
      var p = FC.partiData(g.data), on = g.data === pren.giorno;
      var sotto = g.stato === 'chiuso' ? 'chiuso' : g.stato === 'pieno' ? 'pieno' : (g.data === oggi ? 'oggi' : FC.MESI[p.m].slice(0, 3));
      var etichetta = FC.dataLunga(g.data) + (g.stato === 'chiuso' ? ', studio chiuso' : g.stato === 'pieno' ? ', nessun orario libero' : '');
      return radio('data-giorno', g.data, on, '<small>' + FC.GIORNI_BREVI[p.dow] + '</small><strong>' + p.g + '</strong><small>' + sotto + '</small>',
        ' class="giorno" aria-label="' + esc(etichetta) + '"' + (g.stato !== 'ok' ? ' disabled' : ''));
    }).join('');
    primoFocus(el.giorni);
    var scelto = el.giorni.querySelector('[aria-checked="true"]');
    if (scelto) el.giorni.scrollLeft = Math.max(0, scelto.offsetLeft - 8);
    FC.bordo(el.giorni);
  }
  function disegnaOre() {
    var ore = pren.giorno ? orariPer(pren.giorno) : [];
    if (ore.indexOf(pren.ora) === -1) pren.ora = null;
    el.ore.innerHTML = ore.map(function (m) { return radio('data-ora', m, m === pren.ora, FC.hhmm(m), ' class="ora"'); }).join('');
    primoFocus(el.ore);
    el.aiutoDurata.textContent = 'durata ' + FC.durata(totDurata());
    var oggi = FC.oraRoma().data;
    el.aiutoOrario.textContent = agAttesa() ? 'Carico gli orari liberi…'
      : !pren.giorno ? 'Nei prossimi giorni non ci sono orari per questa durata: scrivici su WhatsApp e troviamo una soluzione.'
      : !ore.length ? 'Nessun orario per questa durata in questo giorno: scegline un altro.'
      : ag() ? 'Orari liberi aggiornati in tempo reale.'
      : pren.giorno === oggi ? 'Per oggi mostriamo gli orari da qui a due ore in poi.'
      : 'È una richiesta: lo studio ti conferma giorno e ora.';
  }
  function segna(box, attr, valore) { // aggiorna la scelta senza ridisegnare (il focus resta dov'è)
    box.querySelectorAll('[' + attr + ']').forEach(function (b) {
      var on = b.getAttribute(attr) === String(valore);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
  }
  function disegnaFoglio() {
    if (foglio.classList.contains('is-fatto')) return;
    var n = voci.length;
    el.vuoto.hidden = n > 0; el.pieno.hidden = !n; el.piede.hidden = !n; el.fatto.hidden = true;
    if (!n) { disegnaVuoto(); return; }
    disegnaRighe();
    el.bloccoZona.hidden = !haDomicilio();
    if (window.FCagendo) window.FCagendo.prepara(elementi(), el, disegnaOrari);
    disegnaOrari();
    errore('');
  }
  function disegnaOrari() { disegnaGiorni(); disegnaOre(); aggiornaInvio(); }
  function aggiornaInvio() {
    var a = !!ag();
    el.inviaTesto.textContent = a ? 'Conferma la prenotazione' : 'Invia la richiesta su WhatsApp';
    el.invia.querySelector('.ic').style.display = a ? 'none' : '';
    el.inviaNota.textContent = a ? 'Ricevi la conferma dallo studio. Non serve registrarsi.' : 'Si apre WhatsApp con il messaggio già scritto: controlla e premi invia.';
  }

  /* ---------- Controllo e invio ---------- */
  function errore(testo, campo) {
    el.errore.textContent = testo || '';
    [el.nome, el.tel, el.zona].forEach(function (c) { c.removeAttribute('aria-invalid'); });
    if (campo) {
      campo.setAttribute('aria-invalid', 'true');
      // niente focus automatico (su iPhone la pagina "scatta"): si mostra il campo
      var y = campo.getBoundingClientRect().top - el.corpo.getBoundingClientRect().top + el.corpo.scrollTop - 60;
      el.corpo.scrollTo({ top: Math.max(0, y), behavior: FC.ridotto() ? 'auto' : 'smooth' });
    }
  }
  function pulisciTel(v) { return v.replace(/[^\d+ ]/g, '').replace(/\s+/g, ' ').trim(); }
  function controlla() {
    if (!voci.length) return { msg: 'Aggiungi almeno un trattamento.' };
    if (haDomicilio() && !el.zona.value) return { msg: 'Scegli la zona per la seduta a domicilio.', campo: el.zona };
    if (!pren.giorno) return { msg: 'Scegli un giorno.' };
    if (pren.ora === null) return { msg: 'Scegli un orario.' };
    if (orariPer(pren.giorno).indexOf(pren.ora) === -1) { disegnaOrari(); return { msg: 'L’orario scelto non è più disponibile: scegline un altro.' }; }
    var nome = el.nome.value.trim().replace(/\s+/g, ' ');
    if (nome.split(' ').length < 2 || nome.length < 4) return { msg: 'Scrivi nome e cognome.', campo: el.nome };
    var tel = pulisciTel(el.tel.value);
    if (!/^\+?[0-9 ]{6,20}$/.test(tel) || tel.replace(/\D/g, '').length < 6) return { msg: 'Controlla il numero di telefono.', campo: el.tel };
    if (!el.privacy.checked) return { msg: 'Per inviare la richiesta conferma di aver letto l’informativa privacy.' };
    return { ok: true, nome: nome, tel: tel };
  }
  function messaggioWa(d) {
    var righe = [];
    if (C.demo) righe.push('(Messaggio di prova dal sito dimostrativo)');
    righe.push('Ciao ' + C.studio.nome + ', vorrei prenotare:');
    elementi().forEach(function (t) {
      righe.push('• ' + t.nome + (t.sedute ? ' (prima seduta, ' + t.durata + ' min)' : ' (' + FC.durata(t.durata) + ')'));
    });
    righe.push('Giorno: ' + FC.dataLunga(pren.giorno));
    righe.push('Ora: ' + FC.hhmm(pren.ora) + (voci.length > 1 ? ' (durata totale ' + FC.durata(totDurata()) + ')' : ''));
    if (haDomicilio()) righe.push('Zona per il domicilio: ' + el.zona.value);
    righe.push('Nome: ' + d.nome);
    righe.push('Telefono: ' + d.tel);
    righe.push('Totale indicativo: ' + FC.euroWa(totPrezzo()));
    righe.push('Attendo la vostra conferma. Grazie!');
    return righe.join('\n');
  }
  function invia() {
    var d = controlla();
    if (!d.ok) { errore(d.msg, d.campo); return; }
    errore('');
    var a = ag();
    if (a) {
      a.invia({ data: pren.giorno, ora: pren.ora, nome: d.nome, tel: d.tel }, {
        attesa: function (on) { foglio.classList.toggle('is-invio', on); el.inviaTesto.textContent = on ? 'Invio in corso…' : 'Conferma la prenotazione'; },
        fatto: function (stato) { fatto(d, 'agendo', stato); },
        preso: function () { pren.ora = null; disegnaOrari(); errore('Questo orario è appena stato preso: scegline un altro.'); },
        errore: function () { errore('Il sistema di prenotazione non risponde: puoi inviare la richiesta su WhatsApp.'); window.FCagendo.spegni(); disegnaOrari(); }
      });
      return;
    }
    var url = FC.apriWa(messaggioWa(d));
    fatto(d, 'wa', url);
  }
  function fatto(d, modo, extra) {
    var righe = [['Trattamenti', elementi().map(function (t) { return t.nome; }).join(', ')], ['Giorno', FC.dataLunga(pren.giorno)], ['Ora', FC.hhmm(pren.ora)]];
    if (haDomicilio()) righe.push(['Zona', el.zona.value]);
    righe.push(['Nome', d.nome]);
    foglio.querySelector('[data-fatto-riepilogo]').innerHTML = righe.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
    var tit = foglio.querySelector('[data-fatto-titolo]'), txt = foglio.querySelector('[data-fatto-testo]');
    if (modo === 'wa') {
      tit.textContent = 'Ultimo passo: invia il messaggio';
      txt.innerHTML = 'Si è aperto WhatsApp con la richiesta già scritta. Premi invia: lo studio ti risponde per confermare. <a href="' + esc(extra) + '" target="_blank" rel="noopener">WhatsApp non si è aperto? Tocca qui</a>.';
    } else {
      tit.textContent = extra === 'confirmed' ? 'Prenotazione confermata' : 'Richiesta ricevuta';
      txt.textContent = extra === 'confirmed' ? 'Ti aspettiamo. Se non puoi venire, avvisaci almeno 24 ore prima.' : 'Lo studio la conferma a breve con un messaggio o una telefonata.';
    }
    el.vuoto.hidden = true; el.pieno.hidden = true; el.piede.hidden = true; el.fatto.hidden = false;
    foglio.classList.add('is-fatto');
    el.corpo.scrollTop = 0;
    try { el.fatto.focus({ preventScroll: true }); } catch (e) { /* niente */ }
    voci = []; salva(); aggiornaPulsanti(); aggiornaBarra();
    pren = { giorno: null, ora: null };
  }

  /* ---------- Apertura del foglio ---------- */
  function apriFoglio() {
    foglio.classList.remove('is-fatto');
    disegnaFoglio();
    el.corpo.scrollTop = 0;
    FC.apri(foglio);
  }
  foglio.addEventListener('close', function () {
    foglio.classList.remove('is-fatto', 'is-invio');
    errore('');
  });

  /* ---------- Clic ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-aggiungi]');
    if (b) { var id = b.getAttribute('data-aggiungi'); cambia(id, voci.indexOf(id) === -1); return; }
    var pv = e.target.closest('[data-prenota-visita]');
    var ap = pv || e.target.closest('[data-apri-prenotazione]');
    if (ap) {
      e.preventDefault();
      if (pv) {
        // con un trattamento indicato si aggiunge quello; altrimenti la prima visita, se manca
        var esplicito = pv.getAttribute('data-prenota-visita');
        var giaVisita = voci.some(function (v) { return v.indexOf('prima-visita') === 0; });
        if (esplicito) { if (voci.indexOf(esplicito) === -1) cambia(esplicito, true, true); }
        else if (!giaVisita) cambia(P.trattamentoPrimaVisita, true, true);
      }
      var menu = ap.closest('dialog');
      if (menu && menu !== foglio) FC.chiudi(menu).then(apriFoglio); else apriFoglio();
    }
  });
  foglio.addEventListener('click', function (e) {
    var g = e.target.closest('[data-giorno]');
    if (g && !g.disabled) { pren.giorno = g.getAttribute('data-giorno'); pren.ora = null; segna(el.giorni, 'data-giorno', pren.giorno); disegnaOre(); return; }
    var o = e.target.closest('[data-ora]');
    if (o) { pren.ora = Number(o.getAttribute('data-ora')); segna(el.ore, 'data-ora', pren.ora); errore(''); return; }
    var t = e.target.closest('[data-togli]');
    if (t) { cambia(t.getAttribute('data-togli'), false); return; }
    if (e.target.closest('[data-invia]')) invia();
  });
  el.giorni.addEventListener('scroll', function () { FC.bordo(el.giorni); }, { passive: true });
  foglio.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); invia(); });
  [el.nome, el.tel].forEach(function (c) { c.addEventListener('input', function () { c.removeAttribute('aria-invalid'); }); });
  el.zona.addEventListener('change', function () { el.zona.removeAttribute('aria-invalid'); });

  // Un'altra scheda del sito ha cambiato la prenotazione
  window.addEventListener('storage', function (e) {
    if (e.key !== CHIAVE) return;
    voci = carica(); aggiornaPulsanti(); aggiornaBarra();
    if (foglio.open) disegnaFoglio();
  });

  /* ---------- Agendo: orari liberi veri (SPENTO nella demo) ----------
     Si accende da config.js → agendo: { attivo: true, slug: "…" }.
     js/agendo.js e Firebase si caricano solo alla prima apertura del foglio
     con un trattamento. Se Agendo non risponde entro 12 secondi, o la
     prenotazione online non riesce, si torna a WhatsApp senza perdere le scelte.
     Vanno sempre su WhatsApp: il domicilio (serve la zona e, in modalità privacy,
     Agendo non accetta note), più di agendo.maxTrattamenti trattamenti insieme e i
     trattamenti che in Agendo non esistono con lo stesso nome. */
  var AGC = C.agendo || {};
  if (AGC.attivo === true && AGC.slug) window.FCagendo = (function () {
    var stato = 'attesa';   // attesa → carica → pronto, oppure errore (= WhatsApp)
    var mod = null, api = null, busy = null, stop = null, inviando = false;
    var scelti = [], ui = null, ridisegna = null, catene = {};
    var MAX = AGC.maxTrattamenti || 3;
    function conTempo(p, ms) { return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new Error('tempo-scaduto')); }, ms); })]); }
    function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); }
    function servizi() { // trattamenti scelti → servizi di Agendo con lo stesso nome; null se uno manca
      var out = [];
      for (var i = 0; i < scelti.length; i++) {
        var nome = norm(scelti[i].nome), s = null;
        api.business.services.forEach(function (x) { if (!s && norm(x.name) === nome) s = x; });
        if (!s) return null;
        out.push(s);
      }
      return out;
    }
    function soloWa() { // perché questa scelta va su WhatsApp ('' = si prenota con Agendo)
      if (scelti.some(function (t) { return t.domicilio; })) return 'La seduta a domicilio si prenota su WhatsApp: così ci indichi anche la zona.';
      if (scelti.length > MAX) return 'Per più di ' + MAX + ' trattamenti insieme mandaci la richiesta su WhatsApp: troviamo noi il momento giusto.';
      if (api && !servizi()) return 'Uno dei trattamenti scelti non si prenota online: mandaci la richiesta su WhatsApp e ti confermiamo noi.';
      return '';
    }
    function pronto() { return stato === 'pronto' && !!busy && scelti.length > 0 && !soloWa(); }
    function inCarica() { return (stato === 'carica' || (stato === 'pronto' && !busy)) && scelti.length > 0 && !soloWa(); }
    function nota() {
      if (!ui) return;
      var t = stato === 'errore' ? 'In questo momento non riusciamo a leggere gli orari liberi: scegli giorno e ora e mandaci la richiesta su WhatsApp. Ti confermiamo noi.'
        : soloWa() || (inCarica() ? 'Carico gli orari liberi…' : '');
      ui.notaAgendo.textContent = t;
      ui.notaAgendo.hidden = !t;
    }
    function aggiorna() { nota(); if (ridisegna && foglio.open) ridisegna(); }
    function spegni() { stato = 'errore'; if (stop) { stop(); stop = null; } nota(); }
    function errore(err) {
      if (stato === 'errore') return;
      console.warn('Agendo non risponde: la prenotazione passa a WhatsApp.', err);
      spegni();
      if (ridisegna && foglio.open) ridisegna();
    }
    function avvia() {
      stato = 'carica';
      conTempo(import(new URL('js/agendo.js?v=1', document.baseURI).href).then(function (m) {
        mod = m;
        return m.collega({ slug: AGC.slug, firebase: AGC.firebase, appCheckSiteKey: AGC.appCheckSiteKey });
      }), 12000).then(function (a) {
        if (stato !== 'carica') return;
        api = a; stato = 'pronto';
        var oggi = FC.oraRoma().data;
        var attesa = setTimeout(function () { errore(new Error('orari-non-arrivati')); }, 12000);
        stop = api.watchBusy(oggi, FC.piuGiorni(oggi, P.giorni - 1), function (perData) {
          clearTimeout(attesa); busy = perData; aggiorna();
        }, function (err) { clearTimeout(attesa); errore(err); });
        aggiorna();
      }).catch(errore);
    }
    return {
      pronto: pronto,
      inCarica: inCarica,
      // chiamata a ogni disegno del foglio: ricorda le scelte e, la prima volta, collega Agendo
      prepara: function (elementi, elUi, fn) {
        scelti = elementi; ui = elUi; ridisegna = fn;
        if (stato === 'attesa' && scelti.length && !soloWa()) avvia();
        nota();
      },
      orari: function (data) {
        var lista = mod.catena(api.business, data, servizi(), busy[data] || {});
        catene[data] = {};
        lista.forEach(function (c) { catene[data][c.start] = c; });
        return lista.map(function (c) { return c.start; });
      },
      aperto: function (data) { return mod.openRanges(api.business, data).length > 0; },
      giorniMax: function () { return (api.business.booking.maxDaysAhead || 0) + 1; },
      puo: pronto,
      invia: function (d, cb) {
        if (inviando) return;
        var c = catene[d.data] && catene[d.data][d.ora];
        if (!c) { cb.preso(); return; }
        inviando = true; cb.attesa(true);
        conTempo(api.prenota({ date: d.data, piano: c.piano, name: d.nome.slice(0, 80), phone: d.tel }), 25000).then(function (r) {
          inviando = false; cb.attesa(false); cb.fatto(r.status);
        }, function (err) {
          inviando = false; cb.attesa(false);
          if (err && err.code === 'slot-taken') {
            api.fetchBusy(d.data, d.data).then(function (b) { busy[d.data] = b[d.data] || {}; aggiorna(); }).catch(function () { /* arriva col prossimo aggiornamento */ });
            cb.preso();
          } else {
            console.warn('Prenotazione con Agendo non riuscita: si passa a WhatsApp.', err);
            cb.errore();
          }
        });
      },
      spegni: spegni
    };
  })();

  aggiornaPulsanti();
  aggiornaBarra();
  window.FCpren = {
    voci: function () { return voci.slice(); }, cambia: cambia, apri: apriFoglio, aggiorna: aggiornaPulsanti,
    giorni: giorni, orari: orariPer, messaggio: messaggioWa, stato: function () { return { giorno: pren.giorno, ora: pren.ora }; }
  };
})();
