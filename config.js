/* ==========================================================================
   FULCRO · config.js — TUTTI i dati dello studio stanno qui.
   Per un cliente vero si cambia solo questo file (e le foto).
   Tutti i valori di questa demo sono DI ESEMPIO: nomi, prezzi, orari,
   indirizzo, dati legali e professionisti sono segnaposto da sostituire.
   ========================================================================== */
window.CONFIG = {
  /* true = mostra le scritte "demo" / "valori di esempio". Per un cliente vero: false */
  demo: true,

  studio: {
    nome: "Fulcro",
    nomeCompleto: "Fulcro – Fisioterapia e Osteopatia",
    sottotitolo: "Fisioterapia e Osteopatia",
    citta: "Pescara",
    indirizzo: "Via Esempio 12",
    cap: "65121",
    provincia: "PE",
    indirizzoBreve: "Via Esempio 12, Pescara",
    indirizzoCompleto: "Via Esempio 12, 65121 Pescara (PE)",
    telefono: "324 080 6426",
    telefonoLink: "+393240806426",
    whatsapp: "393240806426",          // solo cifre, con 39 davanti
    email: "info@esempio.it",
    social: {
      instagram: { nome: "@fulcro.esempio", url: "" },  // con l'indirizzo vero diventa un link
      facebook: { nome: "Fulcro Fisioterapia", url: "" }
    },
    /* Mappa: si carica SOLO dopo il tocco su "Mostra la mappa" */
    mappa: {
      lat: 42.46437,
      lng: 14.21362,
      zoom: 16,
      tile: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribuzione: "© <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener\">OpenStreetMap</a> contributors"
    },
    googleMaps: "https://www.google.com/maps/search/?api=1&query=Via%20Esempio%2012%2C%2065121%20Pescara",
    comeArrivare: {
      parcheggio: "Parcheggio a pagamento in Via Esempio (strisce blu) e parcheggio gratuito a 300 metri, in Piazza Esempio. [Da confermare con lo studio]",
      mezzi: "Fermata dell’autobus “Esempio” a 2 minuti a piedi; stazione centrale a 10 minuti. [Da confermare con lo studio]",
      accesso: "Studio al piano terra, senza gradini, con bagno accessibile. [Da confermare con lo studio]"
    }
  },

  /* Dati obbligatori. Nelle demo: segnaposto evidenti. */
  legale: {
    nomeStudio: "Nome dello studio S.r.l.",
    titolare: "Nome Cognome",
    titoloProfessionale: "Fisioterapista",
    albo: "Iscrizione all’Albo dei Fisioterapisti – OFI [territorio] n. 0000",
    piva: "00000000000",
    sede: "Via Esempio 12, 65121 Pescara (PE)",
    direttoreSanitario: "Nome Cognome, [titolo professionale], Iscrizione all’albo n. 0000",
    emailPrivacy: "privacy@esempio.it",
    pec: "studio@pec.esempio.it",
    aggiornamentoPrivacy: "6 dicembre 2026"
  },

  /* Orari: 0 = domenica … 6 = sabato. [] = chiuso. Più fasce per giorno. */
  orari: {
    0: [],
    1: [["08:30", "13:00"], ["14:30", "19:30"]],
    2: [["08:30", "13:00"], ["14:30", "19:30"]],
    3: [["08:30", "13:00"], ["14:30", "19:30"]],
    4: [["08:30", "13:00"], ["14:30", "19:30"]],
    5: [["08:30", "13:00"], ["14:30", "19:00"]],
    6: [["09:00", "13:00"]]
  },
  /* Giorni di chiusura (festività, ferie): "AAAA-MM-GG" */
  chiusure: [
    "2026-12-08", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31",
    "2027-01-01", "2027-01-06", "2027-03-29", "2027-04-25", "2027-05-01",
    "2027-06-02", "2027-08-15", "2027-10-10", "2027-11-01", "2027-12-08",
    "2027-12-24", "2027-12-25", "2027-12-26", "2027-12-31"
  ],

  prenotazione: {
    giorni: 14,            // quanti giorni mostrare
    intervallo: 30,        // orari ogni 30 minuti
    anticipoMinuti: 120,   // per oggi: solo orari almeno 2 ore dopo adesso (ora italiana)
    trattamentoPrimaVisita: "prima-visita-fisio",   // cosa aggiunge "Prenota la prima visita"
    zoneDomicilio: [
      "Pescara – centro",
      "Pescara – Porta Nuova",
      "Pescara – Colli",
      "Montesilvano",
      "Spoltore",
      "Francavilla al Mare",
      "Altra zona (da concordare)"
    ]
  },

  /* AGENDO: prenotazioni con orari liberi veri. SPENTO nella demo.
     Per accenderlo: attivo: true e lo slug dell'attività (vedi DECISIONI.md).
     La configurazione Firebase qui sotto è pubblica per natura: non contiene password. */
  agendo: {
    attivo: false,
    slug: "",
    maxTrattamenti: 3,     // oltre questo numero la prenotazione passa a WhatsApp
    appCheckSiteKey: "6LcaP_otAAAAACYeT1E2h0CFvpEplZ8cIaGfg1vC",
    firebase: {
      apiKey: "AIzaSyCby7n0tVroB-t5s4NDCI-EyORJXj6LaxU",
      authDomain: "app-prenotazioni-dbe8b.firebaseapp.com",
      projectId: "app-prenotazioni-dbe8b",
      storageBucket: "app-prenotazioni-dbe8b.firebasestorage.app",
      messagingSenderId: "545925371307",
      appId: "1:545925371307:web:8dd60ff727b644ba4c2eee"
    }
  },

  /* Trattamenti. durata in minuti, prezzo = prezzo "da" in euro (VALORI DI ESEMPIO).
     I nomi devono essere uguali ai servizi di Agendo (se acceso).
     domicilio: true = chiede la zona. sedute: numero di sedute del pacchetto. */
  categorie: [
    {
      id: "fisioterapia", nome: "Fisioterapia", foto: "spalla-mobilizzazione",
      fotoAlt: "La fisioterapista guida il braccio di una paziente seduta sul lettino",
      /* foto della home (sezione "Cosa facciamo") e punto da tenere al centro del ritaglio */
      fotoHome: "fisioterapia-spalla", fotoHomePos: "62% 50%",
      fotoHomeAlt: "Le mani della fisioterapista appoggiate sulla spalla di una paziente",
      intro: "Valutazione, tecniche manuali ed esercizio terapeutico, scelti dopo la prima visita.",
      trattamenti: [
        { id: "prima-visita-fisio", nome: "Prima visita fisioterapica", durata: 60, prezzo: 60,
          descrizione: "Il primo incontro: colloquio sulla tua storia, osservazione del movimento e test specifici. Alla fine ti spieghiamo cosa abbiamo osservato e, se serve, proponiamo un piano di trattamento." },
        { id: "terapia-manuale", nome: "Seduta di terapia manuale", durata: 45, prezzo: 50,
          descrizione: "Tecniche eseguite con le mani su muscoli, articolazioni e tessuti, scelte dopo la valutazione. Spesso la seduta si completa con esercizi da ripetere a casa." },
        { id: "post-operatoria", nome: "Rieducazione post-operatoria", durata: 45, prezzo: 50,
          descrizione: "Percorso dopo un intervento, per esempio a ginocchio, anca o spalla, in accordo con le indicazioni del chirurgo. Si lavora su movimento, forza ed equilibrio, con tempi adatti a ogni fase." },
        { id: "posturale", nome: "Rieducazione posturale individuale", durata: 60, prezzo: 55,
          descrizione: "Seduta individuale dedicata alla postura e al controllo del movimento: esercizi attivi, respiro e consapevolezza del corpo, guidati dal fisioterapista." },
        { id: "linfodrenaggio", nome: "Linfodrenaggio manuale", durata: 60, prezzo: 50,
          descrizione: "Tecnica manuale lenta e delicata che segue il percorso del sistema linfatico. Si esegue dopo la valutazione, quando indicato anche in accordo con il medico." },
        { id: "kinesio-taping", nome: "Kinesio taping", durata: 20, prezzo: 20, foto: "kinesio-taping",
          descrizione: "Applicazione di nastri elastici adesivi sulla pelle, spesso insieme a un’altra seduta. Ti spieghiamo quanto tenerli e come toglierli." }
      ]
    },
    {
      id: "osteopatia", nome: "Osteopatia", foto: "osteopatia-schiena",
      fotoAlt: "L’osteopata appoggia le mani sulla schiena di una paziente sdraiata",
      fotoHome: "osteopatia-bacino", fotoHomePos: "34% 50%",
      fotoHomeAlt: "Le mani dell’osteopata sul bacino di una paziente sdraiata su un fianco",
      intro: "Un approccio manuale che osserva il corpo nel suo insieme.",
      /* Piccola colonna vertebrale in 3D sotto i trattamenti, solo descrittiva. Per toglierla cancella questa voce. */
      colonna: {
        occhiello: "Per orientarsi",
        titolo: "La colonna vertebrale",
        testo: "Dal collo al bacino, quattro tratti che lavorano insieme. Nella visita osteopatica si osserva come si muove tutta la colonna, non un solo punto."
      },
      trattamenti: [
        { id: "prima-visita-osteo", nome: "Prima visita osteopatica", durata: 60, prezzo: 70,
          descrizione: "Colloquio, osservazione della postura e del movimento, test manuali. Se indicato, il primo trattamento si svolge nella stessa seduta." },
        { id: "trattamento-osteo", nome: "Trattamento osteopatico", durata: 45, prezzo: 60,
          descrizione: "Seduta di tecniche manuali osteopatiche, scelte in base a quanto emerso nella prima visita. Si lavora con indumenti comodi." }
      ]
    },
    {
      id: "sportiva", nome: "Riabilitazione sportiva", foto: "sportiva-gamba",
      fotoAlt: "Il fisioterapista solleva la gamba di una paziente sdraiata sul lettino",
      fotoHome: "sportiva-squat", fotoHomePos: "18% 50%",
      fotoHomeAlt: "Una paziente esegue un piegamento sulle gambe guidata dalla fisioterapista",
      intro: "Dalla valutazione funzionale al ritorno all’allenamento, un passo alla volta.",
      trattamenti: [
        { id: "valutazione-funzionale", nome: "Valutazione funzionale", durata: 60, prezzo: 70,
          descrizione: "Test di movimento, forza, mobilità ed equilibrio, utili per capire da dove partire. Alla fine ti spieghiamo cosa è emerso dai test e gli obiettivi del percorso." },
        { id: "seduta-riabilitazione", nome: "Seduta di riabilitazione", durata: 60, prezzo: 50,
          descrizione: "Esercizio terapeutico guidato, con carichi e difficoltà che crescono per gradi, adattato al tuo sport e alla fase del recupero." },
        { id: "ritorno-sport", nome: "Ritorno all’attività sportiva", durata: 60, prezzo: 55,
          descrizione: "Seduta dedicata ai gesti del tuo sport (corsa, salti, cambi di direzione) e ai test per valutare insieme quando e come riprendere." }
      ]
    },
    {
      id: "strumentali", nome: "Terapie strumentali", foto: "",
      fotoHome: "terapie-strumentali", fotoHomePos: "50% 40%",
      fotoHomeAlt: "Elettrodi appoggiati sulla schiena durante una terapia strumentale",
      intro: "Apparecchi usati insieme al trattamento manuale e all’esercizio, quando indicati.",
      trattamenti: [
        { id: "tecarterapia", nome: "Tecarterapia", durata: 30, prezzo: 35,
          descrizione: "Terapia con un apparecchio che trasferisce energia ai tessuti attraverso elettrodi appoggiati sulla pelle. Si usa da sola o insieme ad altre tecniche, su indicazione del fisioterapista." },
        { id: "laserterapia", nome: "Laserterapia", durata: 20, prezzo: 30,
          descrizione: "Applicazione di luce laser sulla zona da trattare, con occhiali di protezione. Durata e numero di sedute dipendono dalla valutazione." },
        { id: "onde-urto", nome: "Onde d’urto", durata: 20, prezzo: 50,
          descrizione: "Impulsi acustici trasmessi alla zona da trattare con una sonda. Prima della seduta si verifica che non ci siano controindicazioni." }
      ]
    },
    {
      id: "domicilio", nome: "Domicilio", foto: "",
      intro: "Per chi ha difficoltà a spostarsi: veniamo noi.",
      trattamenti: [
        { id: "domicilio", nome: "Fisioterapia a domicilio", durata: 60, prezzo: 70, domicilio: true,
          descrizione: "Seduta a casa tua, con valutazione e trattamento. Scegli la zona quando prenoti: il prezzo può cambiare in base alla distanza." }
      ]
    },
    {
      id: "pacchetti", nome: "Pacchetti", foto: "",
      intro: "Per i percorsi già definiti dopo la prima visita. Prenoti la prima seduta, le altre le fissiamo insieme.",
      trattamenti: [
        { id: "pacchetto-5", nome: "Pacchetto 5 sedute", durata: 45, prezzo: 225, sedute: 5,
          descrizione: "Cinque sedute di fisioterapia da 45 minuti (terapia manuale o esercizio terapeutico), da usare entro tre mesi." },
        { id: "pacchetto-10", nome: "Pacchetto 10 sedute", durata: 45, prezzo: 430, sedute: 10,
          descrizione: "Dieci sedute di fisioterapia da 45 minuti (terapia manuale o esercizio terapeutico), da usare entro sei mesi." }
      ]
    }
  ],

  /* "Dove ti fa male?": testi solo informativi, nessuna diagnosi.
     trattamenti = id dei trattamenti collegati (vedi sopra). */
  zone: [
    { id: "collo", nome: "Collo",
      testo: "Il collo regge la testa e le permette di girarsi e piegarsi. Rigidità e fastidi possono comparire, per esempio, dopo molte ore al computer, in periodi di tensione o dopo un colpo di frusta. Non sempre l’origine è nel collo: per questo la prima visita parte dal colloquio e dall’osservazione del movimento.",
      trattamenti: ["prima-visita-fisio", "terapia-manuale", "posturale", "prima-visita-osteo"] },
    { id: "spalla", nome: "Spalla",
      testo: "La spalla è l’articolazione più mobile del corpo, e per questo anche delicata. Fastidi possono comparire alzando il braccio, durante lo sport o dopo gesti ripetuti. Prima di proporre un percorso si osserva come si muovono insieme spalla, scapola e collo.",
      trattamenti: ["prima-visita-fisio", "terapia-manuale", "post-operatoria", "tecarterapia", "kinesio-taping"] },
    { id: "gomito-polso", nome: "Gomito e polso",
      testo: "Gomito, polso e mano lavorano insieme in quasi ogni gesto. Sovraccarichi possono nascere da lavori manuali, sport con la racchetta, uso prolungato di mouse e telefono. Nella prima visita si osservano i movimenti di tutto il braccio.",
      trattamenti: ["prima-visita-fisio", "terapia-manuale", "laserterapia", "onde-urto", "kinesio-taping"] },
    { id: "schiena-alta", nome: "Schiena alta",
      testo: "La parte alta della schiena collega collo, spalle e torace. Tensioni e rigidità possono essere legate alla postura, al respiro o a lunghi periodi seduti. La valutazione guarda come si muove la colonna nel suo insieme.",
      trattamenti: ["prima-visita-fisio", "posturale", "terapia-manuale", "trattamento-osteo"] },
    { id: "schiena-bassa", nome: "Schiena bassa",
      testo: "Il fastidio alla schiena bassa è uno dei motivi più comuni per cui ci si rivolge a un fisioterapista. Può comparire dopo uno sforzo, stando seduti a lungo o senza un motivo chiaro. Se è accompagnato da formicolii alle gambe, perdita di forza o febbre, rivolgiti prima al tuo medico.",
      trattamenti: ["prima-visita-fisio", "prima-visita-osteo", "terapia-manuale", "posturale"] },
    { id: "anca", nome: "Anca",
      testo: "L’anca sostiene il peso del corpo quando cammini, ti siedi o sali le scale. Fastidi all’anca o all’inguine possono avere origini diverse, anche nella schiena: per questo la valutazione guarda il bacino e tutta la gamba.",
      trattamenti: ["prima-visita-fisio", "post-operatoria", "seduta-riabilitazione", "trattamento-osteo"] },
    { id: "ginocchio", nome: "Ginocchio",
      testo: "Il ginocchio lavora tra anca e caviglia e risente di come si muovono entrambe. Fastidi possono comparire con la corsa, le scale, dopo un trauma o un intervento. La valutazione osserva come carichi il peso e come ti muovi.",
      trattamenti: ["prima-visita-fisio", "post-operatoria", "valutazione-funzionale", "ritorno-sport", "tecarterapia"] },
    { id: "caviglia-piede", nome: "Caviglia e piede",
      testo: "Caviglia e piede sono la base d’appoggio del corpo. Distorsioni e fastidi sotto il piede o al tallone sono frequenti in chi corre o sta molto in piedi. Nella prima visita si osservano appoggio, equilibrio e cammino.",
      trattamenti: ["prima-visita-fisio", "seduta-riabilitazione", "onde-urto", "kinesio-taping"] }
  ],

  /* Team: SEGNAPOSTO. Niente foto di volti: si mostrano le iniziali. */
  team: [
    { iniziali: "NC", nome: "Nome Cognome", ruolo: "Fisioterapista", albo: "Iscrizione all’albo n. …", ambiti: "Terapia manuale, riabilitazione post-operatoria" },
    { iniziali: "NC", nome: "Nome Cognome", ruolo: "Osteopata", albo: "Iscrizione all’albo n. …", ambiti: "Prima visita e trattamento osteopatico" },
    { iniziali: "NC", nome: "Nome Cognome", ruolo: "Fisioterapista", albo: "Iscrizione all’albo n. …", ambiti: "Riabilitazione sportiva, valutazione funzionale" }
  ],

  /* Prima visita: testi che lo studio deve confermare */
  primaVisita: {
    prescrizione: "Per una visita privata dal fisioterapista o dall’osteopata di solito non serve la prescrizione del medico. Può servire per alcune assicurazioni o fondi sanitari, o se il medico ti ha già indicato un percorso: in quel caso portala con te.",
    prescrizioneNota: "[Testo da confermare con lo studio]",
    disdetta: "Se non puoi venire, avvisaci almeno 24 ore prima con una telefonata o un messaggio WhatsApp."
  }
};
