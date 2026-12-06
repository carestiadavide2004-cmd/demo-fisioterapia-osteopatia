# Decisioni — demo Fulcro, Fisioterapia e Osteopatia

## Nome (controllo del 6/12/2026)
- Ricerche web: nessuno studio "Fulcro" di fisioterapia o osteopatia in Abruzzo (Pescara, Chieti, L'Aquila, Teramo, Montesilvano, Lanciano, Vasto).
- Esistono fuori regione: "Studio Fulcro" a Chioggia (Veneto, osteopati e fisioterapisti) e "Istituto Osteopatico Fulcro" (scuola di formazione, Treviso). Il brief chiede di controllare solo l'Abruzzo, quindi il nome resta "Fulcro". Logo e grafica non somigliano ai loro. Se la demo si mostra fuori dall'Abruzzo, conviene cambiare nome (si cambia solo in config.js e nei titoli delle pagine).

## Dove il brief vince sulle regole generali (~/.claude/CLAUDE.md)
- Nessun credito "Sito realizzato da".
- Librerie tutte in locale (GSAP, ScrollTrigger, SplitText, Three.js, Leaflet, Firebase), niente cdnjs.
- Mappa: Leaflet locale + OpenStreetMap solo al tocco, non Google Maps. C'è comunque il link "Apri in Google Maps" (solo un link, non carica nulla).

## Regole del settore sanitario (come sono state applicate)
- Testi solo informativi: cosa si fa e come. Parole evitate: guarire, eliminare, risolvere, garantito, il migliore, in X sedute, senza dolore.
- Nessuna recensione, testimonianza, foto prima/dopo, numero di pazienti.
- "Le informazioni del sito non sostituiscono una visita" nel piè di pagina di ogni pagina e sempre visibile in "Dove ti fa male?".
- Prezzi "da", indicati come valori di esempio della demo. Pacchetti senza "sconto" o "risparmi": solo prezzo e prezzo a seduta.
- Prenotazione: solo nome, telefono, trattamento, giorno, ora (e zona per il domicilio). Nessun campo note o sintomi, nemmeno nel messaggio WhatsApp.
- Team: schede segnaposto con iniziali, nessuna foto di volti, nessun nome inventato.
- Dati obbligatori in config.js → legale: nome dello studio o del professionista, titolo professionale, iscrizione all'albo (per i fisioterapisti: Albo dell'Ordine dei Fisioterapisti territoriale, OFI), P.IVA, sede, direttore sanitario se previsto.

## Foto e video
- Tutto da una sola serie Pexels (studio chiaro, legno, lino), tranne la foto delle terapie strumentali (nella serie non ci sono apparecchi).
- Video dell'apertura: 5793203 (mani sulla schiena, 4K). Montato 0–6,4 s avanti e indietro (12,8 s, nessun salto nel ciclo), 25 fps costanti, senza audio.
  - Computer 1920×1080: MP4 2,1 MB, WebM 0,9 MB. Telefono 1080×1920 (ritaglio attorno alla mano): MP4 2,4 MB, WebM 1,2 MB.
- Foto in WebP a 800 e 1600 px (la verticale delle terapie strumentali 600 e 1100).

## Prenotazione
- Come Velia: barra "Vedi la tua prenotazione" con durata e totale indicativo, foglio con riepilogo, 14 giorni, orari ogni 30 minuti, oggi solo da 2 ore dopo l'ora italiana attuale.
- Il domicilio chiede la zona (elenco in config.js). Con Agendo acceso il domicilio passa sempre a WhatsApp, perché la zona non si può inviare: in modalità privacy Agendo non accetta note.

## Agendo (fase 5): preparato e SPENTO
- File: js/agendo.js (calcoli degli orari e Firestore, copiati da Velia, che è allineata all'ultima versione di Agendo) + "ponte" in fondo a js/prenota.js (window.FCagendo). Esiste solo con agendo.attivo: true; Firebase si carica alla prima apertura del foglio con un trattamento. Da spento non si scarica nulla.
- Modalità privacy: la prenotazione contiene solo trattamento, giorno, ora, nome e telefono. Mai note: le regole di Agendo le rifiutano per i fisioterapisti.
- Più trattamenti (al massimo 3, agendo.maxTrattamenti): uno dopo l'altro alle mezz'ore, stesso fisioterapista se possibile, tutti in UNA transazione con le fasce da 30 minuti.
- Vanno sempre su WhatsApp: il domicilio (serve la zona), più di 3 trattamenti insieme, i trattamenti che in Agendo non hanno lo stesso nome. Il foglio spiega il motivo.
- Se Agendo non risponde entro 12 secondi, o l'invio non riesce, il foglio lo dice e torna a WhatsApp.
- Con Agendo acceso valgono orari, chiusure, preavviso e giorni di anticipo di Agendo, non quelli di config.js.
- Prova del 6/12 con un Firebase finto (mai toccato il vero Agendo, nessuna prenotazione creata): orari liberi, giorno chiuso, prenotazione con i campi esatti e senza note, due trattamenti in fila, domicilio, anti-spam guasto, invio rifiutato, Agendo spento. Tutto ok.

### Cosa devi fare in Agendo per accenderlo
1. Crea l'attività di tipo "Fisioterapista" (ad appuntamenti, la modalità privacy si accende da sola) e pubblicala.
2. Inserisci i servizi con gli STESSI NOMI del listino di config.js (es. "Prima visita fisioterapica", "Seduta di terapia manuale") e la stessa durata. Anche "Pacchetto 5 sedute" e "Pacchetto 10 sedute" se vuoi prenotarli online (durata della prima seduta: 45 minuti). "Fisioterapia a domicilio" non serve: va sempre su WhatsApp.
3. Inserisci i fisioterapisti e, per ogni servizio, chi lo esegue.
4. Controlla orari, giorni di chiusura, preavviso e giorni di anticipo (il modello parte da 12 ore e 60 giorni): con Agendo acceso valgono questi.
5. Impostazioni → Sito web: accendi "Ricevi prenotazioni dal sito", scegli se usare la "Conferma automatica" e scrivi l'indirizzo del sito. Gli orari passano a ogni 30 minuti.
6. Anti-spam (App Check con reCAPTCHA Enterprise): nella console Google Cloud controlla che il dominio del sito sia tra quelli permessi dalla chiave (per la demo: carestiadavide2004-cmd.github.io). Non verificato da me.
7. In config.js: agendo.attivo: true e agendo.slug = la parte dopo /prenota/ nel link pubblico della pagina Agendo. Attenzione: non è il "Codice dell'attività" mostrato in Impostazioni → Sito web.
8. Prova: aprendo la prenotazione deve comparire "Orari liberi aggiornati in tempo reale". Fai una prenotazione di prova e poi annullala dal pannello.

## Colonna vertebrale (facoltativa, fatta il 6/12)
- Dove: pagina Trattamenti, scheda "La colonna vertebrale" sotto i due trattamenti di Osteopatia (sul computer in colonna a destra, dove c'era spazio vuoto). Nella home no: lì c'è già il manichino e si tiene un solo 3D per pagina.
- Com'è: modello stilizzato costruito nel codice (24 vertebre con dischi color salvia, sacro come 5 vertebre unite, coccige), ceramica bianca opaca, asta di metallo satinato e base color sabbia. Ruota piano (un giro in circa 35 secondi). Etichette Cervicale, Dorsale, Lombare, Sacro con il numero di vertebre e il segno "anello con punto".
- Testo solo descrittivo (in config.js): cosa sono i quattro tratti e che in visita si osserva come si muove la colonna. Nessuna frase tipo "riallineare".
- Peso: js/colonna.js 17 KB, Three.js condiviso con il resto del sito, nessuna texture. Immagine ferma 12 KB (telefono) o 22 KB.
- Con "riduci movimento" o senza WebGL resta l'immagine ferma con le stesse etichette.

## Revisione da art director (fase 6, 6/12)
- Orari: giorno sempre su una riga; le fasce stanno su una riga se c'è spazio, altrimenti una sotto l'altra senza puntino (container query in css/style.css, sezione ORARI).
- Trattamenti al telefono: le categorie con più di 3 trattamenti mostrano i primi 3 e il pulsante "Vedi tutti". Arrivando da un link "#t-…" la categoria si apre da sola. Soglia in js/contenuti.js (CORTO = 3).
- Prima visita: la foto d'apertura ora è assets/img/trattamento-anca-*. La foto colloquio-appunti-* non è più usata: lasciata nella cartella (non cancellata).
