# Direzione artistica — Fulcro, Fisioterapia e Osteopatia (demo)

## In una frase
Uno studio luminoso e preciso: carta calda, legno chiaro e verde acqua profondo, titoli serif leggeri e testi molto leggibili. Il filo conduttore è un manichino di legno snodato: il movimento al centro, senza promesse.

## Parole guida
Competenza, calma, fiducia. Moderno e luminoso, con un tocco premium. Mai ospedaliero freddo, mai palestra.

## Caratteri (in fonts/, woff2, font-display: swap)
- **Source Serif 4** (variabile, con dimensione ottica) per i titoli: peso 330–420, interlinea 1,04–1,12, dimensione ottica alta sui titoli grandi. Niente corsivo (si risparmiano 130 KB).
- **Atkinson Hyperlegible Next** (variabile) per testi, pulsanti e moduli: 17–18 px, peso 400; 600 per etichette e pulsanti. È un carattere disegnato per la leggibilità (Braille Institute): adatto a uno studio sanitario con pazienti di ogni età.
- Mai usati nelle altre demo (Fraunces, Figtree, Instrument, Besley, Hanken, Newsreader, Albert Sans).

## Palette (contrasti calcolati, WCAG)
| Nome | Hex | Uso |
|---|---|---|
| Carta | #FAF7F2 | fondo principale |
| Lino | #F2ECE3 | sezioni alternate, schede |
| Sabbia | #E6DACA | pastiglie, bordi pieni, fondi piccoli |
| Legno | #CDAA80 | solo decorazione: filetti, punti delle giunture (mai testo) |
| Salvia | #A9BCB0 | solo decorazione su chiaro; testo su scuro (9,4:1 su Notte) |
| Verde acqua | #1F5A54 | colore principale: pulsanti, link (7,4:1 su Carta; testo Carta sopra 7,4:1) |
| Notte | #14231F | sezioni scure e piè di pagina (Carta sopra 15,2:1) |
| Inchiostro | #1C2523 | testi (14,7:1 su Carta) |
| Inchiostro tenue | #56635E | testi secondari (5,9:1 su Carta, 5,4:1 su Lino, 4,6:1 su Sabbia) |
| Noce | #7A5A36 | etichette e numeri d'accento (5,9:1 su Carta) |

## Firma visiva: "il punto di fulcro"
- Un anello sottile con un punto al centro (una giuntura vista di fronte). È il segno del logo, i punti toccabili sul manichino, le tappe della prima visita (una linea con 4 giunture che si accendono) e le linee che collegano le etichette al manichino.
- Il manichino di legno 3D nella home ("Il corpo in movimento") e in "Dove ti fa male?".
- Foto tutte della stessa serie (studio chiaro, legno, lino bianco): raggio 18 px, entrano con una tenda (clip-path) e un leggero zoom.

## Spazi e forme
- Margini laterali clamp(20px, 5vw, 72px); sezioni 80 px telefono, 150 px computer.
- Pulsanti a pillola (altezza 48–52 px); schede raggio 18 px; foto raggio 18 px.
- Aree toccabili ≥ 44 px, campi a 16 px o più.

## Movimento (GSAP + ScrollTrigger + SplitText, in locale)
- Solo transform, opacity e clip-path. Niente scroll-jacking: la sezione 3D è "sticky" e segue lo scorrimento normale.
- Titoli delle sezioni divisi in righe che salgono da una maschera, una volta sola.
- Foto: tenda che si apre (clip-path) e zoom da 1,08 a 1.
- Apertura: parallasse leggera del video e del testo mentre si scorre.
- Schede dei trattamenti in sequenza (0,06–0,1 s).
- Prima visita: la linea si riempie e le 4 giunture si accendono una dopo l'altra.
- prefers-reduced-motion: tutto visibile subito, video fermo sulla locandina, 3D sostituito da immagini ferme.

## Regole da non violare
- Pubblicità sanitaria solo informativa: niente promesse, superlativi, recensioni, prima/dopo, numeri inventati.
- Un solo pulsante pieno per vista. Il verde acqua è anche il colore del pulsante WhatsApp (niente secondo verde).
- Niente volti in primo piano, niente persone del team inventate (solo iniziali).
- Mai testo sopra la parte importante di una foto o del video.
