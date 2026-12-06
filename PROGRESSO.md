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
- [x] 4. 3D: manichino, 4 pose nella home, versione interattiva, controllo qualità (max 3 giri)
  - js/manichino.js (manichino costruito nel codice, legno con venatura, zona in verde acqua, ombra che sfuma), js/scena-movimento.js (home: 4 pose con lo scorrimento). Home controllata a 390 e 1440: ok, 0 errori.
  - "Dove ti fa male?" in 3D (caricato in fondo a js/dove.js). Prova del 6/12 sera con la scheda grafica vera: trascinamento col mouse (1440) e col dito (390) ok, tocco sulla coscia → "Ginocchio" ok, 60 fps, suggerimento corto sul telefono che non copre più "Davanti". Il blocco della prova precedente era colpa dell'emulazione SwiftShader (lentissima), non del sito. Per non appesantire: il controllo "zona coperta" (raggi) si fa solo a manichino fermo.
  - Immagini ferme delle pose in assets/3d/posa-N-600/-1000.webp (fatte con fotografa()).
  - PROVE: usare Playwright con chromium.launch({ channel: 'chromium' }) → usa la GPU del Mac (Metal). Mai SwiftShader (lentissimo).
  - Colonna vertebrale (facoltativa) FATTA: js/colonna.js, scheda sotto i trattamenti di Osteopatia (trattamenti.html), testi in config.js → categorie[osteopatia].colonna. Immagini ferme assets/3d/colonna-600/-1000.webp (posizioni delle etichette in js/contenuti.js → TRATTI, da rifare con tools/colonna-foto.mjs se cambia la forma). 60 fps, si carica solo vicino alla sezione.
- [x] 5. Agendo preparato e spento: js/agendo.js + ponte in fondo a js/prenota.js. Provato con un Firebase finto (scratchpad/finto + tools/agendo.mjs): 6 casi ok. Istruzioni per accenderlo in DECISIONI.md.
- [x] 6. Revisione da art director (390/768/1440), almeno 10 difetti corretti, ricontrollo testi sanitari
  - Corretti 12: orari che andavano a capo a metà (home e piè di pagina); casella grigia vuota in "Da sapere" (prima visita, tablet); doppio spazio in "Trascina per girare il manichino"; suggerimento che restava sopra il manichino dopo la scelta di una zona; schede trattamento più compatte (durata e "Aggiungi" sulla stessa riga); "Vedi tutti i 6 trattamenti" al telefono; foto di categoria accanto al titolo sul tablet; avviso sanitario non più tutto in grassetto; pagine del piè di pagina su due colonne al telefono e colonne ribilanciate al computer; foto d'apertura della prima visita più pertinente (valutazione dell'anca al posto del portatile); schede che dopo un salto comparivano in ritardo; riga del domicilio accorciata.
  - Trattamenti al telefono: da 10.500 a circa 9.300 px.
  - Testi: due ritocchi prudenti ("cosa è emerso dai test" al posto di "i risultati"; "un solo metodo" al posto di "un unico metodo"). Nessuna promessa, superlativo, recensione o numero di pazienti.
  - La fascia vuota dopo la hero nelle foto a pagina intera è solo un effetto della foto (sezione 3D "sticky"): dal vero scorre bene.
- [x] 7. Playwright veloce su Chromium (max 6 minuti): 38 controlli su 38 in 60 secondi (tools/fase7.mjs).
  - 8 pagine a 390 e 1440: 0 errori, noindex, niente scorrimento laterale, nessuna richiesta esterna, 0 cookie. Prenotazione → messaggio WhatsApp giusto (393240806426), privacy obbligatoria, zona per il domicilio. Dove ti fa male? 3D (computer e telefono) e 2D. Mappa: niente prima del clic, tessere OpenStreetMap dopo. robots.txt, ?v= su CSS e JS, nessun campo per dati di salute.
  - Trovato e corretto: nella versione 2D (movimento ridotto) il manichino era più alto del riquadro e ginocchio e caviglia finivano sotto la nota (css: .figura2d con righe definite).
  - Pesi stimati con la compressione di GitHub Pages, telefono: home circa 1,7 MB (video 1,2 MB, 3D circa 260 KB); Dove ti fa male? circa 460 KB (3D circa 210 KB).
- [x] 8. Pubblicazione (6/12): repository pubblico carestiadavide2004-cmd/demo-fisioterapia-osteopatia, GitHub Pages dal ramo main.
  - Indirizzo: https://carestiadavide2004-cmd.github.io/demo-fisioterapia-osteopatia/
  - Verifica online (tools/online.mjs): 8 indirizzi a 390 e 1440 (404 compresa), 0 errori, 0 file mancanti, 0 richieste esterne, 0 cookie, 3D acceso, mappa solo al clic.
  - Pesi veri al telefono: home 1,8 MB (video 1,2 MB, 3D circa 360 KB); Dove ti fa male? 470 KB (3D circa 210 KB).

## Materiali pronti
- Foto Pexels scelte e convertite (assets/img), originali in _foto-originali (non in git). Codici in credits.md.
- Video apertura in assets/video (orizzontale e verticale, MP4 + WebM + locandine), originale 4K in _video-originali.
- Texture legno Poly Haven in assets/3d, originali in _texture-originali.
- Caratteri in fonts/, librerie in js/vendor.
- Strumenti di lavoro (provini Pexels, codifica video, prove Playwright): /private/tmp/claude-501/s/661390386181/scratchpad/tools, copiati in /private/tmp/claude-501/s/369618908837/scratchpad/tools (temporanei: tocco.mjs = prova manichino, home.mjs = home, foto3d.mjs = immagini ferme).

## Come è fatto (per riprendere)
- Parti comuni (testata, menu, piè di pagina, barra, foglio prenotazione) in _parti/. Dopo ogni modifica: `node _strumenti/parti.mjs` le copia in tutte le pagine (tra <!-- @nome --> e <!-- /@nome -->).
- css/style.css unico. JS: config.js → js/comune.js (dati, ora italiana, finestre) → js/contenuti.js (listino, ambiti, team) → js/prenota.js (carrello, foglio, WhatsApp; aggancio Agendo con window.FCagendo) → js/movimento.js (GSAP).
- La sezione 3D della home parte in "movimento--fermo" (immagini ferme): js/scena-movimento.js (fase 4) la accende.
- Prova veloce prenotazione: script in scratchpad (prova-pren.mjs). Risultato 6/12: messaggio WhatsApp corretto, zona obbligatoria per il domicilio, nessun errore in console.
