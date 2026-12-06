/* ==========================================================================
   FULCRO · agendo.js — collegamento ad Agendo (prenotazioni con orari liberi veri)
   SPENTO nella demo. Si carica SOLO se config.js → agendo.attivo è true e SOLO
   quando il paziente apre la prenotazione (vedi il ponte in fondo a js/prenota.js).
   Firebase è dentro il sito (js/vendor/firebase): nessun CDN.
   Calcoli di orari e disponibilità copiati da Agendo (src/lib/time.js, hours.js,
   availability.js, booking.js), come nelle demo Studio Riflesso e Velia:
   se cambiano lì, vanno aggiornati qui.
   Studio di fisioterapia = modalità privacy di Agendo: la prenotazione contiene
   solo trattamento, giorno, ora, nome e telefono. MAI note o dati sulla salute
   (le regole di Agendo rifiutano il campo "notes" per i fisioterapisti).
   Più trattamenti uno dopo l'altro, salvati in UNA sola transazione.
   ========================================================================== */

const BASE = new URL('./vendor/firebase/', import.meta.url).href;

/* ---------- Da Agendo: src/lib/time.js ---------- */
const TIME_ZONE = 'Europe/Rome';
const BLOCK_MINUTES = 5;
export const FASCIA_MINUTES = 30;

const partsFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
export function romeParts(instant = new Date()) {
  const p = {};
  for (const { type, value } of partsFormatter.formatToParts(instant)) p[type] = value;
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}
function parseDate(dateStr) { const [y, m, d] = dateStr.split('-').map(Number); return { y, m, d }; }
export function addDays(dateStr, days) { const { y, m, d } = parseDate(dateStr); return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10); }
export function daysBetween(a, b) {
  const pa = parseDate(a), pb = parseDate(b);
  return Math.round((Date.UTC(pb.y, pb.m - 1, pb.d) - Date.UTC(pa.y, pa.m - 1, pa.d)) / 86400000);
}
const DAY_KEYS_BY_INDEX = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
export function weekdayKey(dateStr) { const { y, m, d } = parseDate(dateStr); return DAY_KEYS_BY_INDEX[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]; }
function timeToMinutes(time) { const [h, m] = time.split(':').map(Number); return h * 60 + m; }
function romeOffsetMinutes(utcMs) {
  const flooredMs = Math.floor(utcMs / 60000) * 60000;
  const { date, minutes } = romeParts(new Date(flooredMs));
  const { y, m, d } = parseDate(date);
  return (Date.UTC(y, m - 1, d) + minutes * 60000 - flooredMs) / 60000;
}
export function romeToDate(dateStr, minutes) {
  const { y, m, d } = parseDate(dateStr);
  const wallAsUtc = Date.UTC(y, m - 1, d) + minutes * 60000;
  const firstOffset = romeOffsetMinutes(wallAsUtc);
  let ts = wallAsUtc - firstOffset * 60000;
  const secondOffset = romeOffsetMinutes(ts);
  if (secondOffset !== firstOffset) ts = wallAsUtc - secondOffset * 60000;
  return new Date(ts);
}
function blocksForRange(startMinutes, durationMinutes) {
  const first = Math.floor(startMinutes / BLOCK_MINUTES);
  const count = Math.ceil(durationMinutes / BLOCK_MINUTES);
  return Array.from({ length: count }, (_, i) => first + i);
}
function fasceForRange(startMinutes, durationMinutes) {
  const starts = [];
  for (let m = Math.floor(startMinutes / FASCIA_MINUTES) * FASCIA_MINUTES; m < startMinutes + durationMinutes; m += FASCIA_MINUTES) starts.push(m);
  return starts;
}

/* ---------- Da Agendo: src/lib/hours.js e availability.js ---------- */
function sortRanges(ranges = []) { return [...ranges].sort((a, b) => timeToMinutes(a.from) - timeToMinutes(b.from)); }
export const usesBusySlots = (business) => business.website?.enabled === true;
export function openRanges(business, date) {
  if (business.closedDays?.[date] != null) return [];
  return sortRanges(business.hours?.[weekdayKey(date)] ?? []).map((r) => ({ from: timeToMinutes(r.from), to: timeToMinutes(r.to) }));
}
export function timeState(date, start, booking, now = new Date()) {
  const ms = romeToDate(date, start).getTime() - now.getTime();
  if (ms <= 0) return 'past';
  if (daysBetween(romeParts(now).date, date) > booking.maxDaysAhead) return 'far';
  if (ms < booking.minNoticeHours * 3600000) return 'soon';
  return 'ok';
}
export function eligibleStaff(service, staff) { return staff.filter((s) => s.active && service.staffIds.includes(s.id)); }
export function orderStaffForBooking(freeStaffIds, busy) { return [...freeStaffIds].sort((a, b) => (busy[a]?.size ?? 0) - (busy[b]?.size ?? 0)); }

/* ---------- Più trattamenti in fila (solo per questo sito) ----------
   Ogni trattamento è una prenotazione di Agendo (le regole ne accettano uno
   per prenotazione) e deve iniziare a una mezz'ora: il successivo parte alla
   prima mezz'ora libera dopo la fine del precedente. Tutta la fila deve stare
   nella stessa fascia di apertura. Se possibile resta lo stesso professionista. */
export function catena(business, date, servizi, busyDay, now = new Date()) {
  const out = [];
  if (!servizi.length) return out;
  for (const r of openRanges(business, date)) {
    for (let s = Math.ceil(r.from / FASCIA_MINUTES) * FASCIA_MINUTES; s < r.to; s += FASCIA_MINUTES) {
      if (timeState(date, s, business.booking, now) !== 'ok') continue;
      let t = s, ok = true, prev = null;
      const piano = [];
      for (const svc of servizi) {
        const end = t + svc.durationMin;
        if (end > r.to || end > 1800) { ok = false; break; }
        const blocks = blocksForRange(t, svc.durationMin);
        const free = eligibleStaff(svc, business.staff).filter((p) => !blocks.some((b) => busyDay[p.id]?.has(b))).map((p) => p.id);
        if (!free.length) { ok = false; break; }
        const ord = orderStaffForBooking(free, busyDay);
        if (prev && ord.includes(prev)) { ord.splice(ord.indexOf(prev), 1); ord.unshift(prev); }
        piano.push({ svc, start: t, end, staffIds: ord });
        prev = ord[0];
        t = Math.ceil(end / FASCIA_MINUTES) * FASCIA_MINUTES;
      }
      if (ok) out.push({ start: s, fine: piano[piano.length - 1].end, piano });
    }
  }
  return out;
}

/* ---------- Errori ---------- */
export class SlotTakenError extends Error {
  constructor() { super('slot-taken'); this.code = 'slot-taken'; }
}

/* ---------- Collegamento a Firestore ---------- */
let appCheck = null;

/**
 * Carica Firebase e i dati pubblici dello studio dal suo slug di Agendo.
 * Fallisce (e il sito torna a WhatsApp) se l'anti-spam non parte, se lo studio
 * non esiste, non è pubblicato o non ha il sito collegato.
 */
export async function collega({ slug, firebase, appCheckSiteKey }) {
  const [{ initializeApp, getApps }, ac, fs] = await Promise.all([
    import(BASE + 'firebase-app.js'),
    import(BASE + 'firebase-app-check.js'),
    import(BASE + 'firebase-firestore.js')
  ]);
  const app = getApps().find((a) => a.name === 'agendo') || initializeApp(firebase, 'agendo');

  // Anti-spam: App Check con reCAPTCHA Enterprise, prima di Firestore
  if (!appCheckSiteKey) throw new Error('app-check-senza-chiave');
  appCheck ??= ac.initializeAppCheck(app, { provider: new ac.ReCaptchaEnterpriseProvider(appCheckSiteKey), isTokenAutoRefreshEnabled: true });
  await ac.getToken(appCheck, false);

  const db = fs.getFirestore(app);
  const slugSnap = await fs.getDoc(fs.doc(db, 'slugs', slug));
  if (!slugSnap.exists()) throw new Error('slug-non-trovato');
  const idStudio = slugSnap.data().businessId;
  const bizRef = fs.doc(db, 'businesses', idStudio);
  const bizSnap = await fs.getDoc(bizRef);
  if (!bizSnap.exists()) throw new Error('studio-non-trovato');
  const business = { id: idStudio, ...bizSnap.data() };
  if (!(business.published === true && business.active === true && business.mode === 'appuntamenti' && usesBusySlots(business))) {
    throw new Error('prenotazioni-non-attive');
  }
  const loadList = async (name) => {
    const snap = await fs.getDocs(fs.query(fs.collection(bizRef, name), fs.orderBy('order')));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((x) => x.active);
  };
  const [services, staff] = await Promise.all([loadList('services'), loadList('staff')]);
  Object.assign(business, { services, staff });

  /* Orari occupati: { "YYYY-MM-DD": { staffId: Set(blocchi da 5 min) } },
     come watchBusyBlocks() di Agendo: fasce del sito più blocchi della pagina. */
  const byDate = (docs) => {
    const out = {};
    const add = (date, staffId, blocks) => { const day = (out[date] ??= {}); blocks.forEach((b) => (day[staffId] ??= new Set()).add(b)); };
    docs.slots.forEach((s) => add(s.date, s.staffId, s.blocks || []));
    docs.busySlots.forEach((f) => add(f.date, f.staffId, blocksForRange(f.start, f.durationMin)));
    return out;
  };
  const rangeQuery = (name, from, to) => fs.query(fs.collection(bizRef, name), fs.where('date', '>=', from), fs.where('date', '<=', to));

  function watchBusy(from, to, onChange, onError) {
    const parts = { slots: null, busySlots: null };
    const emit = () => { if (parts.slots && parts.busySlots) onChange(byDate(parts)); };
    const stops = ['slots', 'busySlots'].map((name) =>
      fs.onSnapshot(rangeQuery(name, from, to), (snap) => { parts[name] = snap.docs.map((d) => d.data()); emit(); }, onError));
    return () => stops.forEach((stop) => stop());
  }
  async function fetchBusy(from, to) {
    const [slots, busySlots] = await Promise.all(['slots', 'busySlots'].map(async (name) =>
      (await fs.getDocsFromServer(rangeQuery(name, from, to))).docs.map((d) => d.data())));
    return byDate({ slots, busySlots });
  }

  const busySlotRef = (staffId, date, start) => fs.doc(bizRef, 'busySlots', `${staffId}_${date}_${start}`);

  /**
   * Prenotazione dal sito: in UNA transazione tutte le prenotazioni della fila
   * (una per trattamento) e tutte le fasce da 30 minuti che occupano.
   * Prima tutte le letture, poi tutte le scritture (regola delle transazioni).
   * Stato "confirmed" solo se lo studio ha la conferma automatica accesa.
   * I campi sono esattamente quelli che le regole accettano (validSiteBooking),
   * senza "notes": modalità privacy.
   */
  async function prenota({ date, piano, name, phone }) {
    const esito = [];
    let status = 'pending';
    await fs.runTransaction(db, async (tx) => {
      const scelte = [];
      for (const passo of piano) {
        const fasce = fasceForRange(passo.start, passo.svc.durationMin);
        let staffId = null;
        for (const id of passo.staffIds) {
          const snaps = await Promise.all(fasce.map((m) => tx.get(busySlotRef(id, date, m))));
          if (snaps.every((s) => !s.exists())) { staffId = id; break; }
        }
        if (!staffId) throw new SlotTakenError();
        scelte.push({ passo, staffId, fasce });
      }
      const bizNow = await tx.get(bizRef);
      status = bizNow.data()?.website?.autoConfirm === true ? 'confirmed' : 'pending';
      esito.length = 0;
      scelte.forEach(({ passo, staffId, fasce }) => {
        const bookingRef = fs.doc(fs.collection(bizRef, 'bookings'));
        const person = business.staff.find((s) => s.id === staffId);
        const booking = {
          source: 'sito', status, mode: 'appuntamenti', date,
          start: passo.start, end: passo.start + passo.svc.durationMin,
          serviceId: passo.svc.id, serviceName: passo.svc.name,
          staffId, staffName: person.name, noPreference: true,
          name, phone, sequence: 0,
          createdAt: fs.serverTimestamp(), updatedAt: fs.serverTimestamp()
        };
        tx.set(bookingRef, booking);
        fasce.forEach((m) => tx.set(busySlotRef(staffId, date, m), { staffId, date, start: m, durationMin: FASCIA_MINUTES, bookingId: bookingRef.id }));
        esito.push({ id: bookingRef.id, servizio: passo.svc.name, start: passo.start, end: booking.end, professionista: person.name });
      });
    });
    return { status, prenotazioni: esito };
  }

  return { business, watchBusy, fetchBusy, prenota };
}
