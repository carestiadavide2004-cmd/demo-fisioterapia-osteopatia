# Progresso — demo "Fulcro – Fisioterapia e Osteopatia"

Brief completo: messaggio iniziale della sessione del 6/12/2026 (copiato in sintesi qui sotto). Se ti fermi, riparti da qui.
Cartella: ~/Desktop/SITI WEB DI PROVA/demo servizi/demo-fisioterapia. Repository previsto: carestiadavide2004-cmd/demo-fisioterapia-osteopatia (pubblico, GitHub Pages).

## Riferimenti letti (non modificati)
- Velia (demo-centro-estetico): carrello, foglio, Agendo (js/agendo.js), 3D con Three.js locale.
- preventivatore-edile/per-imprese.html: struttura della pagina per i titolari.
- Agendo (~/Desktop/WEB-APP DI PROVA/app prenotazioni): tipo "fisioterapista" = modalità privacy obbligatoria (niente note, mai), preavviso modello 12 h.
- Studio Riflesso: collegamento Agendo con idSalone (Velia usa lo slug: si segue Velia).
- Nova Pod: Three.js 0.169, RoomEnvironment, ombra morbida con gradiente, scorrimento "sticky" con avanzamento smorzato, etichette proiettate.

## Fasi
- [x] 1. Nome controllato (ok), DIREZIONE.md, config.js, base comune (stili, componenti)
- [x] 2. Home e Trattamenti con prenotazione completa (WhatsApp) — la sezione 3D della home per ora mostra le pose ferme (immagini in fase 4)
- [x] 3. Dove ti fa male? (versione 2D con zone, vista davanti/dietro, pannello; il 3D si aggancia in fase 4 con window.FCdove.attiva3D), Prima visita, Lo studio (mappa al clic, js/mappa.js), per-studi (QR fatto con Core Image di macOS e verificato), privacy, 404 (base href per GitHub Pages), og.jpg, icona iPhone
- [ ] 4. 3D: manichino, 4 pose nella home, versione interattiva, controllo qualità (max 3 giri); poi colonna vertebrale se c'è tempo
  - FATTO: js/manichino.js (manichino costruito nel codice, legno con venatura, zona in verde acqua, ombra che sfuma), js/scena-movimento.js (home: 4 pose con lo scorrimento, schede, pallino e linea; immagini di riserva caricate solo se servono). Home controllata a 390 e 1440: ok, 0 errori.
  - FATTO: "Dove ti fa male?" in 3D (caricato in fondo a js/dove.js): zone, cambio davanti/dietro e rotazione automatica verso la zona funzionano (prova del 6/12 a 1440).
  - DA FARE: 1) trascinamento e tocco sul manichino non hanno risposto nella prova Playwright (aiuto non sparito, zona non scelta): controllare gli eventi pointer in avviaDove. 2) Prova a 390 (foglio aperto + zoom sulla zona). 3) Creare le immagini assets/3d/posa-N-600/-1000.webp con tools/foto3d.mjs (fotografa() in js/manichino.js), oggi mancano (404). 4) Commit fase 4.
  - Strumenti di prova in scratchpad/tools: scena.mjs (home), dove3d.mjs (pagina dove), foto3d.mjs (immagini ferme), sufondo.mjs. Texture legno rifatta con scratchpad/gen/legno.mjs (contrasto x2.1).
- [ ] 5. Agendo preparato e spento
- [ ] 6. Revisione da art director (390/768/1440), almeno 10 difetti corretti, ricontrollo testi sanitari
- [ ] 7. Playwright veloce su Chromium (max 6 minuti)
- [ ] 8. Pubblicazione: repository pubblico, Pages, verifica online

## Materiali pronti
- Foto Pexels scelte e convertite (assets/img), originali in _foto-originali (non in git). Codici in credits.md.
- Video apertura in assets/video (orizzontale e verticale, MP4 + WebM + locandine), originale 4K in _video-originali.
- Texture legno Poly Haven in assets/3d, originali in _texture-originali.
- Caratteri in fonts/, librerie in js/vendor.
- Strumenti di lavoro (provini Pexels, codifica video): /private/tmp/claude-501/s/661390386181/scratchpad/tools (temporanei).

## Come è fatto (per riprendere)
- Parti comuni (testata, menu, piè di pagina, barra, foglio prenotazione) in _parti/. Dopo ogni modifica: `node _strumenti/parti.mjs` le copia in tutte le pagine (tra <!-- @nome --> e <!-- /@nome -->).
- css/style.css unico. JS: config.js → js/comune.js (dati, ora italiana, finestre) → js/contenuti.js (listino, ambiti, team) → js/prenota.js (carrello, foglio, WhatsApp; aggancio Agendo con window.FCagendo) → js/movimento.js (GSAP).
- La sezione 3D della home parte in "movimento--fermo" (immagini ferme): js/scena-movimento.js (fase 4) la accende.
- Prova veloce prenotazione: script in scratchpad (prova-pren.mjs). Risultato 6/12: messaggio WhatsApp corretto, zona obbligatoria per il domicilio, nessun errore in console.
