/* ==========================================================================
   FULCRO · colonna.js — piccola colonna vertebrale in ceramica (Trattamenti → Osteopatia)
   Modello stilizzato costruito nel codice (nessun file da scaricare): 24 vertebre
   con dischi, sacro e coccige, su una base color sabbia. Ruota piano; le etichette
   cervicale, dorsale, lombare e sacro seguono i quattro tratti. Solo descrittiva.
   Si carica quando la sezione si avvicina, disegna solo se è sullo schermo.
   Con "riduci movimento" o senza WebGL resta l'immagine ferma (fotografaColonna).
   ========================================================================== */
import * as THREE from './vendor/three/three.module.min.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const G = THREE.MathUtils.degToRad;
const FOV = 24;
const ELEVAZIONE = G(8);
const GIRO0 = -1.0;        // tre quarti di profilo: si vede la curva a S
const VELOCITA = 0.18;     // radianti al secondo (un giro in circa 35 secondi)
const BASSO = -0.092, ALTO = 1.0;   // pavimento e cima del modello (unità della scena)
const SCARTO = 0.13;       // distanza delle etichette dal centro, in frazione della larghezza (come nel CSS)
const telefono = () => matchMedia('(max-width: 759px), (pointer: coarse)').matches;

/* ---------- Linea della colonna, di profilo (y in alto, z in avanti), alta 1 ----------
   Coccige che torna in avanti, sacro all'indietro, lordosi lombare,
   cifosi dorsale, lordosi cervicale. */
const ASSE = new THREE.CatmullRomCurve3([
  [0, 0.000, 0.030], [0, 0.045, -0.026], [0, 0.112, -0.030], [0, 0.170, 0.010],
  [0, 0.300, 0.048], [0, 0.430, 0.014], [0, 0.620, -0.044], [0, 0.830, -0.006],
  [0, 0.920, 0.020], [0, 1.000, 0.010]
].map((p) => new THREE.Vector3(...p)), false, 'centripetal');
const LUNGA = ASSE.getLength();
function uPerY(y) { // parametro (lunghezza d'arco 0…1) del punto della linea all'altezza y
  let a = 0, b = 1;
  for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (ASSE.getPointAt(m).y < y) a = m; else b = m; }
  return (a + b) / 2;
}

/* ---------- Vertebre, dal basso (L5) all'alto (C1) ----------
   h altezza del corpo, d disco sotto, r raggio; sp processo spinoso, tr trasversi */
function vertebre() {
  const V = [];
  for (let i = 0; i < 5; i++) V.push({ tratto: 'lombare', h: 0.040, d: 0.012, r: 0.037 - i * 0.0008,
    sp: { l: 0.042, a: 0.0058, b: 0.0135, inc: G(6) }, tr: { l: 0.040, r: 0.0048, ind: G(12) } });
  for (let i = 0; i < 12; i++) {
    const k = i / 11;
    V.push({ tratto: 'dorsale', h: 0.029 - k * 0.009, d: 0.0085 - k * 0.0025, r: 0.0305 - k * 0.0085,
      sp: { l: 0.050 - k * 0.010, a: 0.0046, b: 0.0068, inc: G(28 + 34 * Math.sin(Math.PI * Math.min(1, k * 1.1))) },
      tr: { l: 0.030 - k * 0.003, r: 0.0047, ind: G(30) } });
  }
  for (let i = 0; i < 7; i++) {
    const k = i / 6;
    V.push({ tratto: 'cervicale', h: 0.0165, d: 0.0058, r: 0.0195 - k * 0.0025,
      sp: { l: i === 0 ? 0.040 : i === 6 ? 0.010 : 0.027 - k * 0.009, a: 0.0038, b: 0.0050, inc: G(i === 0 ? 22 : 14) },
      tr: { l: 0.018, r: 0.0038, ind: G(4) } });
  }
  // le altezze si adattano alla linea, dalla cima del sacro alla cima
  const u0 = uPerY(0.170);
  const tot = V.reduce((s, v) => s + v.h + v.d, 0);
  const f = (1 - u0) * LUNGA / tot;
  V.forEach((v) => { v.h *= f; v.d *= f; });
  return { V, u0 };
}

/* ---------- Forme ---------- */
const profilo = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y));
// corpo vertebrale: cilindro con i bordi arrotondati e la "vita" stretta
const formaCorpo = () => new THREE.LatheGeometry(profilo([[0, -0.5], [0.74, -0.5], [0.93, -0.46], [1.0, -0.36], [0.92, 0], [1.0, 0.36], [0.93, 0.46], [0.74, 0.5], [0, 0.5]]), 28);
const formaDisco = () => new THREE.LatheGeometry(profilo([[0, -0.5], [0.86, -0.5], [0.99, -0.2], [1.0, 0], [0.99, 0.2], [0.86, 0.5], [0, 0.5]]), 28);
const formaArco = () => new THREE.TorusGeometry(1, 0.3, 8, 20, Math.PI);
const formaProcesso = () => new THREE.CapsuleGeometry(0.5, 1, 4, 10);

/* ---------- Costruzione ---------- */
function costruisci(mat) {
  const gruppo = new THREE.Group();
  const { V, u0 } = vertebre();
  const Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
  const p = new THREE.Vector3(), t = new THREE.Vector3(), q = new THREE.Quaternion();
  const mV = new THREE.Matrix4(), mL = new THREE.Matrix4(), m = new THREE.Matrix4();
  const qL = new THREE.Quaternion(), pL = new THREE.Vector3(), sL = new THREE.Vector3();
  const corpi = [], dischi = [], archi = [], processi = [];
  const centri = { cervicale: [], dorsale: [], lombare: [] };
  let s = u0 * LUNGA;
  const posa = (dist) => { const u = Math.min(1, dist / LUNGA); ASSE.getPointAt(u, p); ASSE.getTangentAt(u, t); q.setFromUnitVectors(Y, t); mV.compose(p, q, sL.set(1, 1, 1)); };
  const locale = (x, y, z, dir, sx, sy, sz) => { // matrice locale: posizione, direzione dell'asse Y, scala
    qL.setFromUnitVectors(Y, dir.clone().normalize());
    mL.compose(pL.set(x, y, z), qL, sL.set(sx, sy, sz));
    return m.multiplyMatrices(mV, mL).clone();
  };
  for (const v of V) {
    posa(s + v.d / 2);
    dischi.push(locale(0, 0, 0, Y, v.r * 1.1, v.d, v.r * 0.86));
    posa(s + v.d + v.h / 2);
    corpi.push(locale(0, 0, 0, Y, v.r * 1.18, v.h, v.r * 0.92));
    centri[v.tratto].push(p.clone());
    // arco dietro il corpo (lascia il passaggio del midollo)
    const rho = v.r * 0.6, zA = -v.r * 0.78;
    qL.setFromAxisAngle(X, -Math.PI / 2);
    mL.compose(pL.set(0, 0, zA), qL, sL.set(rho, rho, v.h * 1.05));
    archi.push(m.multiplyMatrices(mV, mL).clone());
    // processo spinoso: indietro e verso il basso
    const dir = new THREE.Vector3(0, -Math.sin(v.sp.inc), -Math.cos(v.sp.inc));
    const z0 = zA - rho * 0.92;
    processi.push(locale(dir.x * v.sp.l / 2, dir.y * v.sp.l / 2, z0 + dir.z * v.sp.l / 2, dir, v.sp.a * 2, v.sp.l / 2, v.sp.b * 2));
    // processi trasversi, a destra e a sinistra
    for (const lato of [-1, 1]) {
      const d2 = new THREE.Vector3(lato * Math.cos(v.tr.ind), 0, -Math.sin(v.tr.ind));
      const x0 = lato * rho * 0.82, zt = zA - rho * 0.35;
      processi.push(locale(x0 + d2.x * v.tr.l / 2, 0, zt + d2.z * v.tr.l / 2, d2, v.tr.r * 2, v.tr.l / 2, v.tr.r * 2));
    }
    s += v.d + v.h;
  }
  const istanze = (geo, materiale, lista) => {
    const im = new THREE.InstancedMesh(geo, materiale, lista.length);
    lista.forEach((mm, i) => im.setMatrixAt(i, mm));
    im.castShadow = im.receiveShadow = true;
    gruppo.add(im);
    return im;
  };
  istanze(formaCorpo(), mat.ceramica, corpi);
  istanze(formaDisco(), mat.disco, dischi);
  istanze(formaArco(), mat.ceramica, archi);
  istanze(formaProcesso(), mat.ceramica, processi);

  // sacro: cinque vertebre unite che si stringono verso il basso, con le ali in alto
  const sacro = [], forami = [];
  [[0.152, 0.050, 0.029], [0.128, 0.043, 0.026], [0.106, 0.035, 0.023], [0.085, 0.027, 0.020], [0.066, 0.020, 0.017]].forEach(([y, w, dz], j) => {
    const u = uPerY(y); ASSE.getPointAt(u, p); ASSE.getTangentAt(u, t); q.setFromUnitVectors(Y, t);
    mV.compose(p, q, sL.set(1, 1, 1));
    sacro.push(locale(0, 0, -0.004, Y, w, 0.03, dz));
    if (j < 2) for (const lato of [-1, 1]) sacro.push(locale(lato * (w + 0.01), 0.004 - j * 0.006, -0.008, new THREE.Vector3(lato * 0.35, 1, 0), 0.028 - j * 0.006, 0.026, 0.017));
    if (j > 0) for (const lato of [-1, 1]) forami.push(locale(lato * w * 0.55, 0.012, dz * 0.82 - 0.004, Y, 0.0042, 0.0042, 0.0042));
  });
  istanze(formaCorpo(), mat.ceramica, sacro);
  const forma = new THREE.SphereGeometry(1, 10, 8);
  istanze(forma, mat.foro, forami);
  const cocc = [];
  [[0.044, 0.0125], [0.032, 0.0102], [0.021, 0.0082], [0.011, 0.0064]].forEach(([y, r]) => {
    const u = uPerY(y); ASSE.getPointAt(u, p); ASSE.getTangentAt(u, t); q.setFromUnitVectors(Y, t);
    mV.compose(p, q, sL.set(1, 1, 1));
    mL.compose(pL.set(0, 0, -0.004), qL.identity(), sL.set(r * 2.6, r * 1.9, r * 1.9));
    cocc.push(m.multiplyMatrices(mV, mL).clone());
  });
  const sfera = new THREE.SphereGeometry(0.5, 16, 12);
  istanze(sfera, mat.ceramica, cocc);

  // sostegno: asta di metallo satinato e base tonda
  const lungaAsta = 0.105 - (BASSO + 0.028);
  const asta = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, lungaAsta, 16), mat.metallo);
  asta.position.set(0, BASSO + 0.028 + lungaAsta / 2, -0.046); asta.castShadow = true;
  const base = new THREE.Mesh(new THREE.LatheGeometry(profilo([[0, 0], [0.124, 0], [0.13, 0.005], [0.131, 0.021], [0.126, 0.0265], [0.118, 0.028], [0, 0.028]]), 64), mat.base);
  base.position.set(0, BASSO, -0.012); base.castShadow = base.receiveShadow = true;
  gruppo.add(asta, base);

  const media = (l) => l.reduce((a, b) => a.add(b), new THREE.Vector3()).multiplyScalar(1 / l.length);
  const ancore = {
    cervicale: media(centri.cervicale), dorsale: media(centri.dorsale), lombare: media(centri.lombare),
    sacro: ASSE.getPointAt(uPerY(0.11))
  };
  return { gruppo, ancore };
}

/* ---------- Scena ---------- */
async function creaScena(tela, opz = {}) {
  const piccolo = opz.piccolo ?? telefono();
  const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, preserveDrawingBuffer: !!opz.conserva, powerPreference: 'high-performance' });
  renderer.setPixelRatio(opz.dpr || Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scena.environmentIntensity = 0.75;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 40);
  const chiave = new THREE.DirectionalLight(0xfff6ee, 1.6);
  chiave.position.set(-1.6, 3.2, 2.4);
  chiave.target.position.set(0, 0.45, 0);
  chiave.castShadow = true;
  chiave.shadow.mapSize.set(piccolo ? 1024 : 2048, piccolo ? 1024 : 2048);
  Object.assign(chiave.shadow.camera, { left: -0.6, right: 0.6, top: 0.8, bottom: -0.6, near: 1, far: 8 });
  chiave.shadow.bias = -0.0004; chiave.shadow.normalBias = 0.012;
  const contro = new THREE.DirectionalLight(0xeaf0f4, 0.7);
  contro.position.set(2.2, 1.8, -2.6);
  scena.add(chiave, chiave.target, contro);

  // pavimento invisibile che riceve solo l'ombra, che sfuma
  const ombraMat = new THREE.ShadowMaterial({ color: 0x3b2a1c, opacity: 0.18 });
  ombraMat.onBeforeCompile = (sh) => {
    sh.vertexShader = 'varying vec2 vXZ;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vXZ = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = 'varying vec2 vXZ;\n' + sh.fragmentShader.replace('opacity * ( 1.0 - getShadowMask() )', 'opacity * ( 1.0 - getShadowMask() ) * ( 1.0 - smoothstep( 0.12, 0.42, length( vXZ ) ) )');
  };
  const pavimento = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), ombraMat);
  pavimento.rotation.x = -Math.PI / 2; pavimento.position.y = BASSO; pavimento.receiveShadow = true;
  scena.add(pavimento);

  const mat = {
    ceramica: new THREE.MeshPhysicalMaterial({ color: 0xF4F1EB, roughness: 0.52, clearcoat: 0.35, clearcoatRoughness: 0.42 }),
    disco: new THREE.MeshPhysicalMaterial({ color: 0xB9C8BE, roughness: 0.6, clearcoat: 0.2, clearcoatRoughness: 0.5 }),
    metallo: new THREE.MeshStandardMaterial({ color: 0xBFC4C2, metalness: 0.85, roughness: 0.32 }),
    base: new THREE.MeshPhysicalMaterial({ color: 0xDDCFBC, roughness: 0.62, clearcoat: 0.12, clearcoatRoughness: 0.55 }),
    foro: new THREE.MeshStandardMaterial({ color: 0x8E8A82, roughness: 0.8 })
  };
  const { gruppo, ancore } = costruisci(mat);
  const giro = new THREE.Group();
  giro.add(gruppo);
  scena.add(giro);
  const S = { renderer, scena, camera, giro, ancore, W: 1, H: 1 };
  S.dimensiona = (W, H) => { S.W = Math.max(1, W); S.H = Math.max(1, H); renderer.setSize(S.W, S.H, false); };
  return S;
}

// Camera: il modello intero dentro il riquadro, con un po' d'aria sopra e sotto
function inquadra(S) {
  const { camera, W, H } = S;
  const alto = ALTO - BASSO, margine = 0.84;
  const scala = Math.min(H * margine / alto, W * 1.7 / alto);    // pixel per unità
  const fuoco = new THREE.Vector3(0, (ALTO + BASSO) / 2 - 0.01, 0);
  const d = H / (2 * Math.tan(G(FOV) / 2) * scala);
  camera.position.set(0, fuoco.y + d * Math.sin(ELEVAZIONE), d * Math.cos(ELEVAZIONE));
  camera.lookAt(fuoco);
  camera.aspect = W / H;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
const _v = new THREE.Vector3();
function proietta(S) { // ancore → pixel nel riquadro
  const out = {};
  for (const k in S.ancore) {
    _v.copy(S.ancore[k]).applyMatrix4(S.giro.matrixWorld).project(S.camera);
    out[k] = { x: (_v.x * 0.5 + 0.5) * S.W, y: (-_v.y * 0.5 + 0.5) * S.H };
  }
  return out;
}

/* ==========================================================================
   AVVIO nella pagina: figure [data-colonna]
   ========================================================================== */
export async function avviaColonna(fig) {
  const box = fig.querySelector('[data-colonna-palco]');
  const tela = box.querySelector('canvas');
  const S = await creaScena(tela);
  const nomi = {}, linee = {}, segni = {};
  box.querySelectorAll('[data-tratto]').forEach((el) => { nomi[el.getAttribute('data-tratto')] = el; });
  box.querySelectorAll('[data-linea]').forEach((el) => { linee[el.getAttribute('data-linea')] = el; });
  box.querySelectorAll('[data-segno]').forEach((el) => { (segni[el.getAttribute('data-segno')] ??= []).push(el); });

  let giro = GIRO0, visibile = false, raf = 0, ultimo = 0;
  function disegna() {
    S.giro.rotation.y = giro;
    S.giro.updateMatrixWorld(true);
    S.renderer.render(S.scena, S.camera);
    // etichette a una distanza fissa dal centro (13% della larghezza), alla stessa altezza del loro tratto
    const P = proietta(S), cx = S.W / 2, scarto = S.W * SCARTO;
    for (const k in P) {
      const sx = nomi[k].classList.contains('a-sinistra'), xL = sx ? cx - scarto : cx + scarto;
      nomi[k].style.transform = `translate3d(${xL.toFixed(1)}px, ${P[k].y.toFixed(1)}px, 0) translate(${sx ? '-100%' : '0'}, -50%)`;
      const l = linee[k];
      l.setAttribute('x1', xL.toFixed(1)); l.setAttribute('y1', P[k].y.toFixed(1));
      l.setAttribute('x2', P[k].x.toFixed(1)); l.setAttribute('y2', P[k].y.toFixed(1));
      for (const c of segni[k]) { c.setAttribute('cx', P[k].x.toFixed(1)); c.setAttribute('cy', P[k].y.toFixed(1)); }
    }
  }
  const passo = (ora) => {
    raf = 0;
    const dt = Math.min(0.05, ultimo ? (ora - ultimo) / 1000 : 0.016);
    ultimo = ora;
    giro += VELOCITA * dt;
    disegna();
    if (visibile && !document.hidden) raf = requestAnimationFrame(passo); else ultimo = 0;
  };
  const sveglia = () => { if (!raf && visibile && !document.hidden) raf = requestAnimationFrame(passo); };
  const misura = () => { S.dimensiona(box.clientWidth, box.clientHeight); inquadra(S); disegna(); };

  misura();
  box.classList.add('is-3d');
  new IntersectionObserver((e) => { visibile = e[0].isIntersecting; if (visibile) sveglia(); }, { rootMargin: '60px 0px' }).observe(box);
  document.addEventListener('visibilitychange', sveglia);
  let ultimaW = box.clientWidth;
  new ResizeObserver(() => { if (box.clientWidth === ultimaW) return; ultimaW = box.clientWidth; misura(); }).observe(box);
  tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); visibile = false; box.classList.remove('is-3d'); });
  return S;
}

/* ==========================================================================
   IMMAGINE FERMA (sviluppo): dataURL WebP quadrata e posizione delle etichette in %
   ========================================================================== */
export async function fotografaColonna({ lato = 1000, qualita = 0.9, giro = GIRO0 } = {}) {
  const tela = document.createElement('canvas');
  const S = await creaScena(tela, { conserva: true, dpr: 1, piccolo: false });
  S.dimensiona(lato, lato);
  inquadra(S);
  S.giro.rotation.y = giro;
  S.giro.updateMatrixWorld(true);
  S.renderer.render(S.scena, S.camera);
  const P = proietta(S), pct = {};
  for (const k in P) pct[k] = { x: +(P[k].x / lato * 100).toFixed(2), y: +(P[k].y / lato * 100).toFixed(2) };
  const url = tela.toDataURL('image/webp', qualita);
  S.renderer.dispose(); S.renderer.forceContextLoss();
  return { url, pct };
}
