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
