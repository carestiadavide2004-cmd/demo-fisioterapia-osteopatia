/* ==========================================================================
   FULCRO · manichino.js — il manichino di legno articolato, in 3D
   Three.js 0.169 in locale (js/vendor/three). Stessa tecnica della demo
   Nova Pod: forme costruite nel codice (nessun modello da scaricare), luce da
   studio (RoomEnvironment), ombra morbida, avanzamento smorzato.
   - avviaMovimento(): home, quattro pose legate allo scorrimento
   - avviaDove(): "Dove ti fa male?", manichino da girare, zone toccabili
   - fotografa(): immagini ferme delle pose (riserva senza 3D)
   Si carica solo quando serve, disegna solo quando qualcosa cambia e si
   ferma fuori dallo schermo o con la scheda nascosta.
   ========================================================================== */
import * as THREE from './vendor/three/three.module.min.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const G = THREE.MathUtils.degToRad;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const liscio = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const smorza = (a, b, v, dt) => a + (b - a) * (1 - Math.exp(-dt * v));
const ALTEZZA = 1.9;       // il manichino in piedi, in unità della scena
const FUOCO_Y = 0.92;      // punto guardato dalla camera, a metà figura
const FOV = 22;
const ELEVAZIONE = G(7);
const TINTA = '#16806F';   // verde acqua della zona evidenziata
const telefono = () => matchMedia('(max-width: 759px), (pointer: coarse)').matches;

/* ---------- Pose ----------
   Rotazioni dei giunti in gradi [x, y, z], ordine XYZ.
   Busto e testa: x positivo = in avanti. Braccia e gambe: x negativo = in avanti.
   z positivo = verso la sinistra del manichino (+X). Le caviglie si regolano da sole:
   i piedi restano sempre appoggiati. */
const NOMI = ['radice', 'lombare', 'vita', 'collo', 'testa', 'spallaS', 'gomitoS', 'polsoS', 'spallaD', 'gomitoD', 'polsoD', 'ancaS', 'ginocchioS', 'ancaD', 'ginocchioD'];
const POSE = [
  { // 0 · In piedi: collo e spalla
    giro: -0.55, zone: ['collo', 'spalla'], punto: 'spalla',
    radice: [0, 0, -2], lombare: [2, 0, 1], vita: [-1, 0, 1.5], collo: [7, 0, 0], testa: [-6, 0, 0],
    spallaS: [-3, 0, 7], gomitoS: [-10, 0, 0], spallaD: [-2, 0, -7], gomitoD: [-12, 0, 0],
    ancaS: [-4, 0, 3], ginocchioS: [8, 0, 0], ancaD: [0, 0, -1], ginocchioD: [1, 0, 0]
  },
  { // 1 · Flessione in avanti: schiena
    giro: -1.3, zone: ['schiena-bassa'], punto: 'schiena-bassa', scala: 1.06,
    radice: [48, 0, 0], lombare: [24, 0, 0], vita: [16, 0, 0], collo: [-4, 0, 0], testa: [-6, 0, 0],
    spallaS: [-84, 0, 5], gomitoS: [-8, 0, 0], spallaD: [-84, 0, -5], gomitoD: [-8, 0, 0],
    ancaS: [-48, 0, 2], ginocchioS: [5, 0, 0], ancaD: [-48, 0, -2], ginocchioD: [5, 0, 0]
  },
  { // 2 · Rotazione con braccio alzato: anca
    giro: -0.4, zone: ['anca'], punto: 'anca',
    radice: [0, 12, 0], lombare: [0, 14, 3], vita: [0, 22, 7], collo: [0, 8, 0], testa: [-14, 4, 0],
    spallaS: [-30, -55, 10], gomitoS: [-100, 0, 0],
    spallaD: [-12, 0, -165], gomitoD: [-14, 0, 0],
    ancaS: [0, 0, 7], ginocchioS: [4, 0, 0], ancaD: [0, 0, -7], ginocchioD: [4, 0, 0]
  },
  { // 3 · Piegamento delle ginocchia: ginocchio
    giro: 0.75, zone: ['ginocchio'], punto: 'ginocchio', scala: 1.04,
    radice: [22, 0, 0], lombare: [8, 0, 0], vita: [4, 0, 0], collo: [-14, 0, 0], testa: [-14, 0, 0],
    spallaS: [-118, 0, 6], gomitoS: [-8, 0, 0], spallaD: [-118, 0, -6], gomitoD: [-8, 0, 0],
    ancaS: [-100, 0, 8], ginocchioS: [108, 0, 0], ancaD: [-100, 0, -8], ginocchioD: [108, 0, 0]
  },
  { // 4 · Fine: in piedi, rivolto verso chi guarda
    giro: -0.18, zone: [],
    radice: [0, 0, 0], lombare: [1, 0, 0], vita: [-1, 0, 0], collo: [5, 0, 0], testa: [-4, 0, 0],
    spallaS: [-2, 0, 6], gomitoS: [-8, 0, 0], spallaD: [-2, 0, -6], gomitoD: [-8, 0, 0],
    ancaS: [0, 0, 2.5], ginocchioS: [2, 0, 0], ancaD: [0, 0, -2.5], ginocchioD: [2, 0, 0]
  }
];
// "Dove ti fa male?": in piedi, braccia un po' staccate dal corpo (gomiti e polsi in vista)
const POSA_DOVE = {
  radice: [0, 0, 0], lombare: [1, 0, 0], vita: [-1, 0, 0], collo: [4, 0, 0], testa: [-3, 0, 0],
  spallaS: [-2, 0, 13], gomitoS: [-9, 0, 0], spallaD: [-2, 0, -13], gomitoD: [-9, 0, 0],
  ancaS: [0, 0, 3], ginocchioS: [2, 0, 0], ancaD: [0, 0, -3], ginocchioD: [2, 0, 0]
};
const quaternioni = (p) => {
  const m = {};
  for (const n of NOMI) { const a = p[n] || [0, 0, 0]; m[n] = new THREE.Quaternion().setFromEuler(new THREE.Euler(G(a[0]), G(a[1]), G(a[2]), 'XYZ')); }
  return m;
};
const Q = POSE.map(quaternioni);
const Q_DOVE = quaternioni(POSA_DOVE);

// Giri migliori per vedere ogni zona (davanti e dietro)
const VEDUTE = {
  collo: [0, Math.PI], spalla: [-0.5, Math.PI + 0.5], 'gomito-polso': [-0.55, Math.PI + 0.55],
  'schiena-alta': [Math.PI], 'schiena-bassa': [Math.PI], anca: [-0.5, Math.PI + 0.5],
  ginocchio: [0.45, Math.PI - 0.45], 'caviglia-piede': [-0.45, Math.PI + 0.45]
};

/* ---------- Forme ---------- */
// Pezzo tornito lungo Y, da y1 (basso) a y0 (alto). profilo(s) = raggio, s=0 in basso, s=1 in alto.
// k decide le estremità: alto = quasi piatte, basso = tonde. La giuntura della texture sta dietro.
function tornito(profilo, y1, y0, k = 5, n = 40, giri = 32) {
  const punti = [];
  for (let i = 0; i <= n; i++) {
    const s = (1 - Math.cos(Math.PI * i / n)) / 2;
    const capo = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * s - 1), k)), 1 / k);
    punti.push(new THREE.Vector2(Math.max(1e-4, profilo(s) * capo), y1 + (y0 - y1) * s));
  }
  return new THREE.LatheGeometry(punti, giri, Math.PI);
}
const palla = (r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 28, 18).scale(sx, sy, sz);
// Testa a uovo, un po' più stretta in basso (normali calcolate a mano: niente cuciture di luce)
function uovo() {
  const g = new THREE.SphereGeometry(1, 40, 28);
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), sotto = Math.max(0, -y);
    const ax = 0.082 * (1 - 0.2 * sotto), ay = 0.112, az = 0.095 * (1 - 0.08 * sotto);
    p.setXYZ(i, x * ax, y * ay, z * az + 0.01 * sotto);
    const v = new THREE.Vector3(x / ax, y / ay, z / az).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

/* ---------- Materiale: legno, con la zona che si accende ---------- */
function materiali(mappa, rilievo) {
  const zona = {
    uZ1: { value: new THREE.Vector4(0, -9, 0, 0.1) },
    uZ2: { value: new THREE.Vector4(0, -9, 0, 0.1) },
    uZK: { value: new THREE.Vector2(0, 0) },
    uZCol: { value: new THREE.Color(TINTA) }
  };
  const legno = (colore) => {
    const m = new THREE.MeshPhysicalMaterial({
      color: colore, map: mappa, normalMap: rilievo, normalScale: new THREE.Vector2(0.4, 0.4),
      roughness: 0.58, clearcoat: 0.12, clearcoatRoughness: 0.5
    });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, zona);
      sh.vertexShader = 'varying vec3 vPosM;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vPosM = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vPosM;\nuniform vec4 uZ1;\nuniform vec4 uZ2;\nuniform vec2 uZK;\nuniform vec3 uZCol;\n' + sh.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
  float zk = max(uZK.x * (1.0 - smoothstep(uZ1.w * 0.5, uZ1.w, distance(vPosM, uZ1.xyz))),
                 uZK.y * (1.0 - smoothstep(uZ2.w * 0.5, uZ2.w, distance(vPosM, uZ2.xyz))));`)
        .replace('#include <opaque_fragment>', `float zl = dot(outgoingLight, vec3(0.299, 0.587, 0.114));
  outgoingLight = mix(outgoingLight, uZCol * (0.3 + 1.1 * zl), zk * 0.9);
  #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'fulcro-zona';
    return m;
  };
  return { corpo: legno(0xF6F1E6), giunto: legno(0xDCD2C4), zona };
}

/* ---------- Il manichino ---------- */
function costruisci(mat) {
  const g = {}, pezzi = [], macchie = {}, ancore = {}, suole = [], campioni = [];
  const nodo = (nome, padre, x = 0, y = 0, z = 0) => { const o = new THREE.Group(); o.position.set(x, y, z); if (padre) padre.add(o); if (nome) g[nome] = o; return o; };
  const pezzo = (geo, m, padre, x = 0, y = 0, z = 0) => {
    const me = new THREE.Mesh(geo, m); me.position.set(x, y, z);
    me.castShadow = true; me.receiveShadow = true; padre.add(me); pezzi.push(me); return me;
  };
  const punto = (padre, x, y, z) => nodo(null, padre, x, y, z);
  const ancora = (id, padre, x, y, z, nx, ny, nz) => (ancore[id] = ancore[id] || []).push({ o: punto(padre, x, y, z), n: new THREE.Vector3(nx, ny, nz).normalize() });
  const macchia = (id, padre, x, y, z, r) => (macchie[id] = macchie[id] || []).push({ o: punto(padre, x, y, z), r });
  const { corpo, giunto } = mat;

  const figura = nodo('radice', null);
  // Bacino, addome, torace (sezione ovale) con i due snodi della vita
  pezzo(tornito((s) => 0.112 + 0.03 * Math.sin(Math.PI * Math.pow(s, 0.75)), -0.115, 0.088, 3.2).scale(1, 1, 0.68), corpo, figura);
  const lombare = nodo('lombare', figura, 0, 0.088, 0);
  pezzo(palla(1, 0.088, 0.072, 0.07), giunto, lombare, 0, 0.05, 0);
  const vita = nodo('vita', lombare, 0, 0.1, 0);
  const torace = (s) => s < 0.66 ? 0.092 + 0.071 * Math.pow(Math.sin(Math.PI / 2 * s / 0.66), 1.1) : 0.163 - 0.055 * Math.pow((s - 0.66) / 0.34, 2);
  pezzo(tornito(torace, -0.012, 0.392, 3.0, 48, 40).scale(1, 1, 0.6), corpo, vita);
  // Collo e testa
  const collo = nodo('collo', vita, 0, 0.375, 0.005);
  pezzo(tornito(() => 0.036, -0.02, 0.105, 3), corpo, collo);
  const testa = nodo('testa', collo, 0, 0.085, 0);
  pezzo(uovo(), corpo, testa, 0, 0.105, 0.012);
  // Braccia
  for (const [L, sx] of [['S', 1], ['D', -1]]) {
    const spalla = nodo('spalla' + L, vita, 0.188 * sx, 0.32, 0);
    pezzo(palla(0.05), giunto, spalla);
    pezzo(tornito((s) => 0.029 + 0.012 * s + 0.004 * Math.sin(Math.PI * s), -0.268, -0.028), corpo, spalla);
    const gomito = nodo('gomito' + L, spalla, 0, -0.29, 0);
    pezzo(palla(0.034), giunto, gomito);
    pezzo(tornito((s) => 0.021 + 0.009 * s + 0.006 * Math.sin(Math.PI * Math.pow(s, 1.4)), -0.24, -0.02), corpo, gomito);
    const polso = nodo('polso' + L, gomito, 0, -0.255, 0);
    pezzo(palla(0.023), giunto, polso);
    pezzo(tornito((s) => 0.022 + 0.016 * Math.sin(Math.PI * Math.pow(1 - s, 0.9)), -0.168, -0.008, 2.2).scale(0.42, 1, 1), corpo, polso);
    const pollice = nodo(null, polso, 0.004 * sx, -0.036, 0.024);
    pollice.rotation.set(-0.5, 0, 0.12 * sx);
    pezzo(tornito((s) => 0.0105 + 0.002 * s, -0.062, 0, 2.5, 20, 16), corpo, pollice);
    campioni.push(punto(spalla, 0, 0, 0), punto(gomito, 0, 0, 0), punto(polso, 0, -0.17, 0));
  }
  // Gambe
  for (const [L, sx] of [['S', 1], ['D', -1]]) {
    const anca = nodo('anca' + L, figura, 0.092 * sx, -0.068, 0);
    pezzo(palla(0.061), giunto, anca);
    pezzo(tornito((s) => 0.046 + 0.024 * Math.pow(s, 0.9) + 0.006 * Math.sin(Math.PI * s), -0.415, -0.03), corpo, anca);
    const ginocchio = nodo('ginocchio' + L, anca, 0, -0.44, 0);
    pezzo(palla(0.048), giunto, ginocchio);
    pezzo(tornito((s) => 0.028 + 0.016 * s + 0.013 * Math.exp(-Math.pow((s - 0.74) / 0.17, 2)), -0.4, -0.025), corpo, ginocchio);
    const caviglia = nodo('caviglia' + L, ginocchio, 0, -0.42, 0);
    pezzo(palla(0.032), giunto, caviglia);
    const piede = tornito((s) => 0.036 + 0.014 * Math.sin(Math.PI * Math.pow(s, 1.3)), 0, 0.235, 2.6, 32, 28);
    piede.rotateX(Math.PI / 2).scale(1.05, 0.72, 1).translate(0, -0.047, -0.065);
    pezzo(piede, corpo, caviglia);
    suole.push(punto(caviglia, 0, -0.083, -0.06), punto(caviglia, 0, -0.083, 0.165));
    campioni.push(punto(ginocchio, 0, 0, 0), punto(caviglia, 0, -0.05, 0.17), punto(caviglia, 0, -0.05, -0.065));
  }
  campioni.push(punto(testa, 0, 0.105, 0.012), punto(testa, 0, 0.217, 0), punto(figura, 0, 0, 0));

  // Zone: punti sulla superficie (per i pallini) e "macchie" di luce sul legno
  ancora('collo', collo, 0, 0.045, 0.04, 0, 0, 1); ancora('collo', collo, 0, 0.045, -0.04, 0, 0, -1);
  macchia('collo', collo, 0, 0.045, 0, 0.07);
  ancora('spalla', vita, 0.19, 0.33, 0.05, 0.3, 0.2, 1); ancora('spalla', vita, 0.19, 0.33, -0.05, 0.3, 0.2, -1);
  macchia('spalla', vita, 0.19, 0.32, 0, 0.085);
  ancora('gomito-polso', g.gomitoS, 0, -0.13, 0.03, 0, 0, 1); ancora('gomito-polso', g.gomitoS, 0, -0.13, -0.03, 0, 0, -1);
  macchia('gomito-polso', g.gomitoS, 0, 0, 0, 0.06); macchia('gomito-polso', g.polsoS, 0, 0, 0, 0.05);
  ancora('schiena-alta', vita, 0, 0.27, -0.1, 0, 0.1, -1);
  macchia('schiena-alta', vita, 0, 0.26, -0.1, 0.13);
  ancora('schiena-bassa', lombare, 0, 0.05, -0.072, 0, 0, -1);
  macchia('schiena-bassa', lombare, 0, 0.05, -0.07, 0.11);
  ancora('anca', figura, 0.1, -0.045, 0.085, 0.4, 0, 1); ancora('anca', figura, 0.1, -0.03, -0.09, 0.4, 0, -1);
  macchia('anca', g.ancaS, 0.035, -0.005, 0.025, 0.115);
  ancora('ginocchio', g.ginocchioD, 0, 0, 0.047, 0, 0, 1); ancora('ginocchio', g.ginocchioD, 0, 0, -0.045, 0, 0, -1);
  macchia('ginocchio', g.ginocchioD, 0, 0, 0, 0.075);
  ancora('caviglia-piede', g.cavigliaS, 0, -0.02, 0.04, 0, 0.3, 1); ancora('caviglia-piede', g.cavigliaS, 0, -0.01, -0.035, 0, 0, -1);
  macchia('caviglia-piede', g.cavigliaS, 0, -0.03, 0.02, 0.1);

  return { figura, g, pezzi, macchie, ancore, suole, campioni };
}

// Ombra di contatto: un alone morbido sotto i piedi
function ombraContatto() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(58,40,26,.42)'); gr.addColorStop(0.45, 'rgba(58,40,26,.16)'); gr.addColorStop(1, 'rgba(58,40,26,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.002; m.scale.set(0.78, 0.62, 1); m.renderOrder = 1;
  return m;
}

/* ---------- Scena comune ---------- */
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion();
const ASSE_Y = new THREE.Vector3(0, 1, 0);

async function creaScena(tela, opz = {}) {
  const piccolo = opz.piccolo ?? telefono();
  const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, preserveDrawingBuffer: !!opz.conserva, powerPreference: 'high-performance' });
  renderer.setPixelRatio(opz.dpr || Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scena.environmentIntensity = 0.7;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  const chiave = new THREE.DirectionalLight(0xfff6ee, 1.75);
  chiave.position.set(-2.4, 4.4, 3.4);
  chiave.target.position.set(0, 0.9, 0);
  chiave.castShadow = true;
  chiave.shadow.mapSize.set(piccolo ? 1024 : 2048, piccolo ? 1024 : 2048);
  Object.assign(chiave.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: 1, far: 12 });
  chiave.shadow.bias = -0.0005; chiave.shadow.normalBias = 0.02;
  scena.add(chiave, chiave.target);
  const contro = new THREE.DirectionalLight(0xeaf0f4, 0.8);
  contro.position.set(3, 2.6, -3.6);
  scena.add(contro);
  const centroOmbra = { value: new THREE.Vector2(0, 0) };
  const ombraMat = new THREE.ShadowMaterial({ color: 0x3b2a1c, opacity: 0.16 });
  ombraMat.onBeforeCompile = (sh) => {
    sh.uniforms.uCentro = centroOmbra;
    sh.vertexShader = 'varying vec2 vXZ;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vXZ = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = 'varying vec2 vXZ;\nuniform vec2 uCentro;\n' + sh.fragmentShader.replace('opacity * ( 1.0 - getShadowMask() )', 'opacity * ( 1.0 - getShadowMask() ) * ( 1.0 - smoothstep( 0.35, 1.25, distance( vXZ, uCentro ) ) )');
  };
  const pavimento = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), ombraMat);
  pavimento.rotation.x = -Math.PI / 2; pavimento.receiveShadow = true;
  scena.add(pavimento);

  const lato = piccolo ? 512 : 1024;
  const carica = (nome) => new THREE.TextureLoader().loadAsync(new URL(`../assets/3d/${nome}-${lato}.webp`, import.meta.url).href);
  const [mappa, rilievo] = await Promise.all([carica('legno'), carica('legno-normale')]);
  for (const t of [mappa, rilievo]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; t.repeat.set(0.5, 1);
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }
  mappa.colorSpace = THREE.SRGBColorSpace;

  const mat = materiali(mappa, rilievo);
  const m = costruisci(mat);
  const palco = new THREE.Group(), giro = new THREE.Group();
  scena.add(palco); palco.add(giro); giro.add(m.figura, ombraContatto());

  const S = { renderer, scena, camera, palco, giro, m, mat, centroOmbra, W: 1, H: 1 };
  S.dimensiona = (W, H) => { S.W = Math.max(1, W); S.H = Math.max(1, H); renderer.setSize(S.W, S.H, false); };
  return S;
}

// Mette il manichino nella posa t (anche a metà tra due pose), con i piedi a terra e al centro
function metti(S, t, tabella = Q) {
  const { m } = S;
  if (tabella === Q) {
    const a = Math.min(POSE.length - 1, Math.floor(t)), b = Math.min(POSE.length - 1, a + 1), f = t - a;
    for (const n of NOMI) m.g[n].quaternion.slerpQuaternions(Q[a][n], Q[b][n], f);
  } else {
    for (const n of NOMI) m.g[n].quaternion.copy(tabella[n]);
  }
  m.figura.position.set(0, 0, 0);
  S.palco.updateMatrixWorld(true);
  S.giro.getWorldQuaternion(_qb).invert();
  for (const L of ['S', 'D']) {
    // la caviglia annulla l'inclinazione della gamba: il piede resta piatto e segue il ginocchio
    const cav = m.g['caviglia' + L];
    cav.parent.getWorldQuaternion(_qa).premultiply(_qb);
    _a.set(0, 0, 1).applyQuaternion(_qa);
    const dritto = new THREE.Quaternion().setFromAxisAngle(ASSE_Y, Math.atan2(_a.x, _a.z));
    cav.quaternion.copy(_qa.invert().multiply(dritto));
  }
  S.palco.updateMatrixWorld(true);
  let minY = Infinity, sx = 0, sz = 0;
  for (const s of m.suole) { s.getWorldPosition(_a); S.giro.worldToLocal(_a); minY = Math.min(minY, _a.y); sx += _a.x; sz += _a.z; }
  m.figura.position.set(-sx / m.suole.length, -minY, -sz / m.suole.length);
  S.palco.updateMatrixWorld(true);
}
// Sposta tutto in orizzontale perché la figura (anche piegata) resti al centro
function centra(S) {
  S.palco.position.x = 0;
  S.palco.updateMatrixWorld(true);
  let x0 = Infinity, x1 = -Infinity;
  for (const o of S.m.campioni) { o.getWorldPosition(_a); x0 = Math.min(x0, _a.x); x1 = Math.max(x1, _a.x); }
  S.palco.position.x = -(x0 + x1) / 2;
  S.palco.updateMatrixWorld(true);
  S.centroOmbra.value.set(S.palco.position.x, 0);
}
// Altezza della figura nella posa attuale (con il braccio alzato supera quella in piedi)
function altezza(S) {
  let y = 0;
  for (const o of S.m.campioni) y = Math.max(y, o.getWorldPosition(_a).y);
  return Math.max(ALTEZZA, y + 0.04);
}
// Camera: il punto "fuoco" va in (cx, cy) sulla tela, con "scala" pixel per unità
function inquadra(S, fuoco, scala, cx, cy) {
  const { camera, W, H } = S;
  const d = H / (2 * Math.tan(G(FOV) / 2) * scala);
  camera.position.set(fuoco.x, fuoco.y + d * Math.sin(ELEVAZIONE), fuoco.z + d * Math.cos(ELEVAZIONE));
  camera.lookAt(fuoco);
  camera.aspect = W / H;
  camera.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
// Inquadratura "figura intera": piedi sulla linea yb, figura centrata in cx
function inquadraIntera(S, scala, cx, yb) {
  const f = new THREE.Vector3(0, FUOCO_Y, 0);
  inquadra(S, f, scala, cx, S.H / 2);
  _a.set(0, 0, 0).project(S.camera);
  const yPav = (-_a.y * 0.5 + 0.5) * S.H;
  const cy = S.H / 2 + (yb - yPav);
  inquadra(S, f, scala, cx, cy);
  return { fuoco: f, scala, cx, cy };
}
// Accende la luce sulle zone (al massimo due macchie insieme)
function accendi(S, zone, forza) {
  const U = S.mat.zona, lista = [];
  for (const id of zone) for (const mc of S.m.macchie[id] || []) lista.push(mc);
  [U.uZ1, U.uZ2].forEach((u, i) => { const mc = lista[i]; if (mc) { mc.o.getWorldPosition(_a); u.value.set(_a.x, _a.y, _a.z, mc.r); } });
  U.uZK.value.set(lista[0] ? forza : 0, lista[1] ? forza : 0);
}
function aSchermo(S, o, out) {
  o.getWorldPosition(_a).project(S.camera);
  out.x = (_a.x * 0.5 + 0.5) * S.W; out.y = (-_a.y * 0.5 + 0.5) * S.H; out.z = _a.z;
  return out;
}
// Il punto di una zona più rivolto verso chi guarda (e quanto lo è)
function migliore(S, id) {
  let best = null, dot = -2;
  for (const an of S.m.ancore[id] || []) {
    an.o.getWorldPosition(_a);
    an.o.getWorldQuaternion(_qa);
    _b.copy(an.n).applyQuaternion(_qa);
    _c.copy(S.camera.position).sub(_a).normalize();
    const d = _b.dot(_c);
    if (d > dot) { dot = d; best = an; }
  }
  return { an: best, dot };
}
const raggio = new THREE.Raycaster();
function nascosto(S, o) {
  o.getWorldPosition(_a);
  const dist = _a.distanceTo(S.camera.position);
  raggio.set(S.camera.position, _b.copy(_a).sub(S.camera.position).normalize());
  raggio.far = dist;
  const hit = raggio.intersectObjects(S.m.pezzi, false)[0];
  return !!hit && hit.distance < dist - 0.03;
}
function avviaCiclo(disegna) {
  let raf = 0, ultimo = 0, visibile = true;
  const ciclo = (ora) => {
    raf = 0;
    const dt = Math.min(0.05, ultimo ? (ora - ultimo) / 1000 : 0.016);
    ultimo = ora;
    if (disegna(dt)) raf = requestAnimationFrame(ciclo);
    else ultimo = 0;
  };
  const sveglia = () => { if (!raf && visibile && !document.hidden) raf = requestAnimationFrame(ciclo); };
  const ferma = () => { if (raf) cancelAnimationFrame(raf); raf = 0; ultimo = 0; };
  document.addEventListener('visibilitychange', () => { if (document.hidden) ferma(); else sveglia(); });
  return { sveglia, ferma, visibile: (v) => { visibile = v; if (v) sveglia(); else ferma(); } };
}

/* ==========================================================================
   HOME · quattro pose legate allo scorrimento
   mov = window.FCmov (js/scena-movimento.js): progresso(), tempo(p), costanti
   ========================================================================== */
export async function avviaMovimento({ sez, palco: box, tela, punto, linea, mov, spento }) {
  const S = await creaScena(tela);
  const testa = sez.querySelector('.movimento__testa'), elencoPose = sez.querySelector('[data-pose]');
  const passiEl = sez.querySelector('[data-passi]'), fineEl = sez.querySelector('.movimento__fine');
  const schede = [...sez.querySelectorAll('.posa')];
  let cornici = null, largo = false, pCorr = mov.progresso(), sporco = true;
  const SW = 0.34; // rotazione lenta mentre una posa resta ferma

  function misura() {
    S.dimensiona(box.clientWidth, box.clientHeight);
    const W = S.W, H = S.H;
    largo = W >= 1024;
    const t = document.querySelector('[data-testata]'), tH = t ? t.offsetHeight : 64;
    const barra = document.querySelector('[data-barra]');
    const bH = barra && getComputedStyle(barra).display !== 'none' ? barra.offsetHeight : 0;
    const fineTop = fineEl.offsetTop;
    if (largo) {
      const x0 = elencoPose.offsetLeft + elencoPose.offsetWidth + 40, x1 = passiEl.offsetLeft - 30;
      const pose = { x0, x1, y0: tH + 30, y1: H - 48 };
      cornici = { intro: pose, pose, fine: { x0: 0, x1: W, y0: tH + 30, y1: fineTop - 22 } };
    } else {
      const alta = Math.max(...schede.map((s) => s.offsetHeight));
      cornici = {
        intro: { x0: 16, x1: W - 16, y0: testa.offsetTop + testa.offsetHeight + 14, y1: H - bH - 18 },
        pose: { x0: 16, x1: W - 16, y0: tH + 14, y1: elencoPose.offsetTop - alta - 12 },
        fine: { x0: 16, x1: W - 16, y0: tH + 14, y1: fineTop - 14 }
      };
    }
    sporco = true;
  }
  const mescola = (a, b, f) => ({ x0: a.x0 + (b.x0 - a.x0) * f, x1: a.x1 + (b.x1 - a.x1) * f, y0: a.y0 + (b.y0 - a.y0) * f, y1: a.y1 + (b.y1 - a.y1) * f });
  const sp = { x: 0, y: 0, z: 0 };

  function disegna(p) {
    const { t, g, k } = mov.tempo(p);
    const a = Math.min(POSE.length - 1, Math.floor(t)), b = Math.min(POSE.length - 1, a + 1), f = t - a;
    // giro: lento mentre la posa è ferma, poi passa al giro della posa successiva
    const giro = t >= POSE.length - 1 ? POSE[POSE.length - 1].giro
      : f === 0 ? POSE[a].giro + SW * g
        : (POSE[a].giro + SW / 2) + ((b === POSE.length - 1 ? POSE[b].giro : POSE[b].giro - SW / 2) - (POSE[a].giro + SW / 2)) * f;
    S.giro.rotation.y = giro;
    metti(S, t);
    centra(S);
    // cornice: introduzione → pose → fine
    const c = mescola(mescola(cornici.intro, cornici.pose, liscio((p - mov.P0 * 0.3) / (mov.P0 * 0.9))), cornici.fine, liscio((p - mov.PF) / (mov.PE - mov.PF)));
    const zoom = (POSE[a].scala || 1) + ((POSE[b].scala || 1) - (POSE[a].scala || 1)) * f;
    inquadraIntera(S, (c.y1 - c.y0) * 0.94 / altezza(S) * zoom, (c.x0 + c.x1) / 2, c.y1 - (c.y1 - c.y0) * 0.015);
    // luce sulla zona della posa più vicina
    const r = Math.round(t), w = liscio(1 - Math.abs(t - r) * 2.2);
    accendi(S, POSE[r].zone, w);
    S.renderer.render(S.scena, S.camera);
    // pallino sulla zona e linea verso la scheda
    const on = !!POSE[r].punto && w > 0.75 && k === r;
    if (on) {
      const { an } = migliore(S, POSE[r].punto);
      aSchermo(S, an.o, sp);
      punto.style.transform = `translate3d(${sp.x.toFixed(1)}px, ${sp.y.toFixed(1)}px, 0)`;
      const scheda = schede[r];
      if (largo && scheda) {
        const rs = scheda.getBoundingClientRect(), rp = box.getBoundingClientRect();
        linea.setAttribute('x1', sp.x.toFixed(1)); linea.setAttribute('y1', sp.y.toFixed(1));
        linea.setAttribute('x2', (rs.right - rp.left + 14).toFixed(1)); linea.setAttribute('y2', (rs.top - rp.top + 44).toFixed(1));
      }
    }
    punto.classList.toggle('on', on);
    linea.classList.toggle('on', on && largo);
  }

  const ciclo = avviaCiclo((dt) => {
    const meta = mov.progresso();
    pCorr = smorza(pCorr, meta, 9, dt);
    if (Math.abs(meta - pCorr) < 1e-4) pCorr = meta;
    const muove = pCorr !== meta;
    if (muove || sporco) { disegna(pCorr); sporco = false; }
    return muove;
  });
  misura();
  disegna(pCorr); sporco = false;
  mov.sveglia = ciclo.sveglia;
  new IntersectionObserver((e) => ciclo.visibile(e[0].isIntersecting), { rootMargin: '60px 0px' }).observe(sez);
  let ultimaW = box.clientWidth, ultimaH = box.clientHeight;
  new ResizeObserver(() => {
    if (box.clientWidth === ultimaW && box.clientHeight === ultimaH) return;
    ultimaW = box.clientWidth; ultimaH = box.clientHeight;
    misura(); ciclo.sveglia();
  }).observe(box);
  if (document.fonts) document.fonts.ready.then(() => { misura(); ciclo.sveglia(); });
  tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ciclo.ferma(); mov.sveglia = null; punto.classList.remove('on'); linea.classList.remove('on'); if (spento) spento(); });
  return { S, misura };
}

/* ==========================================================================
   DOVE TI FA MALE? · manichino da girare, zone toccabili
   ========================================================================== */
export async function avviaDove({ dove, palco: box, tela, punti, FCdove }) {
  const S = await creaScena(tela);
  const aiuto = dove.querySelector('.dove__aiuto');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  punti.innerHTML = FCdove.ZONE.map((z) => '<button class="punto is-dietro" type="button" data-zona="' + z.id + '" aria-pressed="' + (FCdove.stato.zona === z.id) + '" aria-label="' + esc(z.nome) + '"><span class="punto__nome" aria-hidden="true">' + esc(z.nome) + '</span></button>').join('');
  const bottoni = {};
  punti.querySelectorAll('[data-zona]').forEach((b) => { bottoni[b.getAttribute('data-zona')] = b; });

  let giro = -0.7, giroMeta = 0, vel = 0, modo = 'verso', trascina = null;
  let zona = null, forza = 0, banda = null, lato = 'davanti', sporco = true;
  let cur = null;   // inquadratura attuale (si avvicina piano a quella voluta)
  const sp = { x: 0, y: 0, z: 0 };

  const misura = () => { S.dimensiona(box.clientWidth, box.clientHeight); sporco = true; };
  const vicino = (base) => base + Math.round((giro - base) / (Math.PI * 2)) * Math.PI * 2;
  function meta() {
    const W = S.W, H = S.H, y0 = 58, y1 = H - 52;
    const intera = inquadraIntera(S, (y1 - y0) * 0.95 / ALTEZZA, W / 2, y1);
    if (!banda || !zona) return { fuoco: intera.fuoco.clone(), scala: intera.scala, cx: intera.cx, cy: intera.cy };
    const mc = S.m.macchie[zona][0];
    return { fuoco: mc.o.getWorldPosition(new THREE.Vector3()), scala: intera.scala * 1.5, cx: W / 2, cy: (banda[0] + banda[1]) / 2 };
  }
  function disegna(dt) {
    let muove = false;
    if (trascina && trascina.mosso) { /* il giro lo decide il dito */ }
    else if (modo === 'libero') {
      giro += vel * dt; vel *= Math.exp(-dt * 3.2);
      if (Math.abs(vel) < 0.02) { vel = 0; modo = 'fermo'; } else muove = true;
    } else if (modo === 'verso') {
      giro = smorza(giro, giroMeta, 5.5, dt);
      if (Math.abs(giro - giroMeta) < 1e-3) { giro = giroMeta; modo = 'fermo'; } else muove = true;
    }
    S.giro.rotation.y = giro;
    // davanti o dietro: aggiorna i pulsanti quando si gira con il dito
    const a = ((giro % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const ora = a > Math.PI / 2 && a < Math.PI * 1.5 ? 'dietro' : 'davanti';
    if (ora !== lato) {
      lato = ora; FCdove.stato.vista = ora;
      dove.querySelectorAll('[data-vista]').forEach((b) => b.setAttribute('aria-pressed', b.getAttribute('data-vista') === ora ? 'true' : 'false'));
    }
    metti(S, 0, Q_DOVE);
    const f = zona ? 1 : 0;
    if (Math.abs(forza - f) > 0.002) { forza = smorza(forza, f, 7, dt); muove = true; } else forza = f;
    accendi(S, zona ? [zona] : [], forza);
    const m = meta();
    if (!cur) cur = m;
    else {
      const k = 1 - Math.exp(-dt * 6.5);
      const prima = cur.scala;
      cur.fuoco.lerp(m.fuoco, k); cur.scala += (m.scala - cur.scala) * k; cur.cx += (m.cx - cur.cx) * k; cur.cy += (m.cy - cur.cy) * k;
      if (Math.abs(m.scala - prima) > 0.05 || cur.fuoco.distanceTo(m.fuoco) > 0.001 || Math.abs(m.cy - cur.cy) > 0.3) muove = true;
      else { cur.fuoco.copy(m.fuoco); cur.scala = m.scala; cur.cx = m.cx; cur.cy = m.cy; }
    }
    inquadra(S, cur.fuoco, cur.scala, cur.cx, cur.cy);
    S.renderer.render(S.scena, S.camera);
    // pallini delle zone. Mentre il manichino si muove basta sapere da che parte guardano;
    // il controllo esatto (la zona è coperta da un'altra parte del corpo?) si fa quando si ferma.
    const fermo = !(muove || (trascina && trascina.mosso));
    for (const z of FCdove.ZONE) {
      const b = bottoni[z.id], { an, dot } = migliore(S, z.id);
      if (!an) continue;
      aSchermo(S, an.o, sp);
      const fuori = sp.x < 8 || sp.x > S.W - 8 || sp.y < 8 || sp.y > S.H - 8;
      const via = fuori || (fermo ? dot < 0.12 || nascosto(S, an.o) : dot < 0.25);
      b.classList.toggle('is-dietro', via);
      b.tabIndex = via ? -1 : 0;
      if (!via) b.style.transform = `translate3d(${sp.x.toFixed(1)}px, ${sp.y.toFixed(1)}px, 0)`;
    }
    sporco = false;
    return muove || !!(trascina && trascina.mosso);
  }
  const ciclo = avviaCiclo((dt) => disegna(dt) || sporco);

  // Girare con il dito o il mouse (lo scorrimento verticale resta alla pagina)
  box.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('button, a')) return;
    trascina = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, t: performance.now(), mosso: false };
  });
  window.addEventListener('pointermove', (e) => {
    if (!trascina || e.pointerId !== trascina.id) return;
    const dx = e.clientX - trascina.x0, dy = e.clientY - trascina.y;
    if (!trascina.mosso) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) { trascina = null; return; }
      trascina.mosso = true; modo = 'trascina'; vel = 0;
      try { box.setPointerCapture(e.pointerId); } catch (err) { /* niente */ }
      if (aiuto) aiuto.classList.add('is-via');
    }
    const ora = performance.now(), d = (e.clientX - trascina.x) * 0.0095;
    giro += d;
    vel = vel * 0.6 + (d / Math.max(0.008, (ora - trascina.t) / 1000)) * 0.4;
    trascina.x = e.clientX; trascina.t = ora;
    ciclo.sveglia();
  });
  const fine = (e) => {
    if (!trascina || e.pointerId !== trascina.id) return;
    const t = trascina; trascina = null;
    if (t.mosso) { modo = performance.now() - t.t > 90 ? 'fermo' : 'libero'; ciclo.sveglia(); return; }
    if (e.type === 'pointerup' && e.target === tela) tocca(e);
  };
  window.addEventListener('pointerup', fine);
  window.addEventListener('pointercancel', fine);
  // Tocco sul manichino: sceglie la zona più vicina al punto toccato
  function tocca(e) {
    const r = tela.getBoundingClientRect();
    raggio.far = Infinity;
    raggio.setFromCamera({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }, S.camera);
    const hit = raggio.intersectObjects(S.m.pezzi, false)[0];
    if (!hit) return;
    let scelta = null, dm = 0.17;
    for (const id in S.m.macchie) for (const mc of S.m.macchie[id]) { const d = mc.o.getWorldPosition(_a).distanceTo(hit.point); if (d < dm) { dm = d; scelta = id; } }
    if (scelta) FCdove.scegli(scelta);
  }

  const api = {
    evidenzia(id) {
      zona = id; forza = 0;
      const vedute = VEDUTE[id] || [0];
      const a = ((giro % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const scarto = (v) => { const d = Math.abs(((a - v) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI); return d; };
      const giaBene = vedute.some((v) => scarto(v) < 0.75);
      if (!giaBene) {
        const v = vedute.reduce((x, y) => (scarto(y) < scarto(x) ? y : x));
        giroMeta = vicino(v); modo = 'verso';
      }
      ciclo.sveglia();
    },
    vista(v) { giroMeta = vicino(v === 'dietro' ? Math.PI : 0); modo = 'verso'; ciclo.sveglia(); },
    inquadra(b) { banda = b; ciclo.sveglia(); }
  };

  misura();
  disegna(0.016);
  new IntersectionObserver((e) => ciclo.visibile(e[0].isIntersecting), { rootMargin: '40px 0px' }).observe(box);
  let ultimaW = box.clientWidth, ultimaH = box.clientHeight;
  new ResizeObserver(() => {
    if (box.clientWidth === ultimaW && box.clientHeight === ultimaH) return;
    ultimaW = box.clientWidth; ultimaH = box.clientHeight;
    misura(); ciclo.sveglia();
  }).observe(box);
  tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ciclo.ferma(); punti.innerHTML = ''; FCdove.spegni3D(); });
  FCdove.attiva3D(api);
  ciclo.sveglia();
  return { S, api };
}

/* ==========================================================================
   IMMAGINI FERME delle pose (sfondo trasparente), per la riserva senza 3D.
   Si usano solo in sviluppo: fotografa({ posa: 0..3, larghezza, altezza }) → dataURL WebP
   ========================================================================== */
export async function fotografa({ posa = 0, larghezza = 1000, altezza: alto = 1250, qualita = 0.9, formato = 'image/webp' } = {}) {
  const tela = document.createElement('canvas');
  const S = await creaScena(tela, { conserva: true, dpr: 1, piccolo: false });
  S.dimensiona(larghezza, alto);
  S.giro.rotation.y = POSE[posa].giro;
  metti(S, posa);
  centra(S);
  const y0 = alto * 0.035, y1 = alto * 0.965;
  inquadraIntera(S, (y1 - y0) * 0.95 / altezza(S), larghezza / 2, y1 - (y1 - y0) * 0.01);
  accendi(S, POSE[posa].zone, 1);
  S.renderer.render(S.scena, S.camera);
  const url = tela.toDataURL(formato, qualita);
  S.renderer.dispose();
  S.renderer.forceContextLoss();
  return url;
}
