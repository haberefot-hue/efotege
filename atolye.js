// ─────────────────────────────────────────────────────────────
// EFOT Atölye — sanal fotoğraf makinesi
// Gerçek ölçülerle (metre) kurulmuş bir sokak sahnesi, ince mercek formülleriyle
// hesaplanan alan derinliği, deklanşör süresince gerçekten hareket eden bisikletli,
// ISO'ya bağlı gren ve ışık ölçerle hesaplanan pozlama.
// Sayfa açılınca index.html bu dosyayı yükler: import('./atolye.js').then(m => m.baslat())
// ─────────────────────────────────────────────────────────────
import * as THREE from './vendor/three.module.min.js';

const SENSOR_W = 36;   // mm, tam kare (35 mm film)
const SENSOR_H = 24;
const COC = 0.03;      // mm, tam kare için kabul edilen bulanıklık dairesi
const BISIKLET_HIZ = 6.5;   // m/sn, yaklaşık 23 km/sa

const ISO = [100, 200, 400, 800, 1600, 3200, 6400, 12800];
const DIYAFRAM = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22];
// enstantane: [etiket, saniye]
const ND_AD = { 3: 8, 6: 64, 10: '1000' };
const ENSTANTANE = [
  ['1/4000', 1/4000], ['1/2000', 1/2000], ['1/1000', 1/1000], ['1/500', 1/500], ['1/250', 1/250], ['1/125', 1/125],
  ['1/60', 1/60], ['1/30', 1/30], ['1/15', 1/15], ['1/8', 1/8], ['1/4', 1/4], ['1/2', 1/2], ['1"', 1], ['2"', 2], ['4"', 4], ['8"', 8], ['15"', 15], ['30"', 30]
];
const ISIK = {
  gunes:  { ad: 'Güneşli öğle',     ev: 15, gok: 0x8fb6dc, sis: 0xb8cde0, gunes: 3.4, gunesRenk: 0xfff4e2, gunesYon: [-0.45, 1, 0.35], hemi: 0.9, hemiGok: 0xbfd8f0, hemiYer: 0x6b6258, kazanc: 0.62, lamba: 0 },
  bulut:  { ad: 'Kapalı hava',      ev: 12, gok: 0xbcc3ca, sis: 0xc4cad0, gunes: 0.55, gunesRenk: 0xe8eef4, gunesYon: [-0.2, 1, 0.3], hemi: 2.3, hemiGok: 0xdfe6ee, hemiYer: 0x6f6a64, kazanc: 0.62, lamba: 0 },
  aksam:  { ad: 'Gün batımı',       ev: 10, gok: 0xe8a56c, sis: 0xd59a72, gunes: 2.4, gunesRenk: 0xffb36b, gunesYon: [-1, 0.18, -0.35], hemi: 0.75, hemiGok: 0xf0b48a, hemiYer: 0x4a3c36, kazanc: 0.8, lamba: 0.4 },
  alaca:  { ad: 'Alacakaranlık',    ev: 7,  gok: 0x3b4a6e, sis: 0x46557a, gunes: 0.12, gunesRenk: 0x9fb0d8, gunesYon: [-1, 0.05, -0.4], hemi: 0.9, hemiGok: 0x6d7fb0, hemiYer: 0x24232a, kazanc: 1.5, lamba: 1 },
  gece:   { ad: 'Gece, sokak lambaları', ev: 4, gok: 0x0b1020, sis: 0x101626, gunes: 0, gunesRenk: 0x8090c0, gunesYon: [0.3, 1, 0.2], hemi: 0.12, hemiGok: 0x34405e, hemiYer: 0x111014, kazanc: 3.2, lamba: 1 }
};

const $ = id => document.getElementById(id);
const tr = (n, d = 1) => Number(n).toLocaleString('tr-TR', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const fStr = n => 'f/' + String(n).replace('.', ',');

// ── Sahne ────────────────────────────────────────────────────
function rnd(seed){ let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }

function pencereDokusu(gece){
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d'), R = rnd(gece ? 7 : 3);
  g.fillStyle = gece ? '#000' : '#fff'; g.fillRect(0, 0, 128, 128);
  for(let y = 0; y < 4; y++) for(let x = 0; x < 4; x++){
    if(gece){ g.fillStyle = R() < 0.45 ? `rgb(${255},${200 + R() * 40 | 0},${120 + R() * 60 | 0})` : '#000'; }
    else g.fillStyle = '#5d6670';
    g.fillRect(x * 32 + 8, y * 32 + 7, 16, 19);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function sahneKur(){
  const sahne = new THREE.Scene();
  const R = rnd(42);
  const std = (renk, opts = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: renk, roughness: 0.85, metalness: 0 }, opts));

  // zemin, yol, kaldırım, şerit çizgileri
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), std(0x55524c));
  zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; sahne.add(zemin);
  const yol = new THREE.Mesh(new THREE.PlaneGeometry(7, 3000), std(0x2e2f31, { roughness: 0.95 }));
  yol.rotation.x = -Math.PI / 2; yol.position.set(0, 0.005, -1400); yol.receiveShadow = true; sahne.add(yol);
  for(const s of [-1, 1]){
    const k = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 3000), std(0x9a948b));
    k.position.set(s * 5.1, 0.07, -1400); k.receiveShadow = true; sahne.add(k);
  }
  const serit = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.01, 2.4), std(0xe9e4d8), 200);
  const m4 = new THREE.Matrix4();
  for(let i = 0; i < 200; i++){ m4.makeTranslation(0, 0.012, 30 - i * 6); serit.setMatrixAt(i, m4); }
  serit.receiveShadow = true; sahne.add(serit);

  // sokak lambaları (iki sıra, 8 m arayla) — gece kafaları yanar
  const direkGeo = new THREE.CylinderGeometry(0.06, 0.08, 5, 8); direkGeo.translate(0, 2.5, 0);
  const kolGeo = new THREE.BoxGeometry(0.9, 0.06, 0.06); kolGeo.translate(-0.42, 4.95, 0);
  const basGeo = new THREE.BoxGeometry(0.42, 0.14, 0.24); basGeo.translate(-0.82, 4.88, 0);
  const lambaZ = []; for(let z = 30; z > -300; z -= 8) lambaZ.push(z);
  const n = lambaZ.length * 2;
  const direk = new THREE.InstancedMesh(direkGeo, std(0x26282b, { metalness: 0.4, roughness: 0.5 }), n);
  const kol = new THREE.InstancedMesh(kolGeo, std(0x26282b, { metalness: 0.4, roughness: 0.5 }), n);
  const basMat = std(0xdedad0, { emissive: 0xffc97a, emissiveIntensity: 0 });
  const bas = new THREE.InstancedMesh(basGeo, basMat, n);
  let k = 0; const q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1);
  for(const z of lambaZ) for(const s of [-1, 1]){
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), s < 0 ? Math.PI : 0);
    m4.compose(new THREE.Vector3(s * 4.3, 0.14, z), q, sc);
    direk.setMatrixAt(k, m4); kol.setMatrixAt(k, m4); bas.setMatrixAt(k, m4); k++;
  }
  [direk, kol, bas].forEach(m => { m.castShadow = true; sahne.add(m); });

  // ağaçlar
  const govdeGeo = new THREE.CylinderGeometry(0.11, 0.16, 2.6, 6); govdeGeo.translate(0, 1.3, 0);
  const tacGeo = new THREE.IcosahedronGeometry(1.6, 1); tacGeo.translate(0, 3.6, 0);
  const agacZ = []; for(let z = 26; z > -300; z -= 8) agacZ.push(z);
  const govde = new THREE.InstancedMesh(govdeGeo, std(0x4a3a2c), agacZ.length * 2);
  const tac = new THREE.InstancedMesh(tacGeo, std(0x4f6b3a, { flatShading: true }), agacZ.length * 2);
  k = 0; const yesil = [0x4f6b3a, 0x5c7a3f, 0x445e33, 0x6a8448].map(c => new THREE.Color(c));
  for(const z of agacZ) for(const s of [-1, 1]){
    const b = 0.8 + R() * 0.45;
    m4.compose(new THREE.Vector3(s * 7.4, 0.14, z + 4), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * 6), new THREE.Vector3(b, b, b));
    govde.setMatrixAt(k, m4); tac.setMatrixAt(k, m4); tac.setColorAt(k, yesil[k % 4]); k++;
  }
  [govde, tac].forEach(m => { m.castShadow = true; m.receiveShadow = true; sahne.add(m); });

  // binalar (iki yanda, pencereli)
  const binalar = [], cephe = [0xd9cbb2, 0xc4775a, 0x9aa0a6, 0xe2c27a, 0xb8a58c, 0x7f8c8d, 0xd1b38a];
  const pGunduz = pencereDokusu(false), pGece = pencereDokusu(true);
  for(const s of [-1, 1]){
    let z = 22;
    while(z > -420){
      const d = 10 + R() * 12, w = 9 + R() * 8, h = 9 + R() * 24;
      const t1 = pGunduz.clone(); t1.repeat.set(Math.round(d / 3.2) / 4, Math.round(h / 3.4) / 4); t1.needsUpdate = true;
      const t2 = pGece.clone(); t2.repeat.copy(t1.repeat); t2.needsUpdate = true;
      const mat = std(cephe[(R() * cephe.length) | 0], { map: t1, emissiveMap: t2, emissive: 0xffffff, emissiveIntensity: 0 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      b.position.set(s * (11 + w / 2 + R() * 2), h / 2, z - d / 2);
      b.castShadow = true; b.receiveShadow = true; sahne.add(b); binalar.push(b);
      z -= d + 0.5 + R() * 3;
    }
  }
  // uzak tepeler
  const tepeMat = std(0x6d7a86, { flatShading: true });
  for(let i = 0; i < 14; i++){
    const r = 140 + R() * 220, h = 70 + R() * 160;
    const t = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), tepeMat);
    t.position.set(-900 + i * 140 + R() * 60, h / 2 - 10, -1150 - R() * 400); sahne.add(t);
  }

  // model: sarı ceketli, boynunda analog makine olan bir EFOT üyesi (1,75 m)
  const model = new THREE.Group();
  const ten = std(0xc99b7a, { roughness: 0.7 }), ceket = std(0xffc61e, { roughness: 0.75 }), pantolon = std(0x2a2d34), sac = std(0x221a14), siyah = std(0x151515, { roughness: 0.4, metalness: 0.3 });
  const parca = (geo, mat, x, y, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; m.receiveShadow = true; model.add(m); return m; };
  parca(new THREE.CapsuleGeometry(0.085, 0.72, 4, 10), pantolon, -0.1, 0.46, 0);
  parca(new THREE.CapsuleGeometry(0.085, 0.72, 4, 10), pantolon, 0.1, 0.46, 0);
  parca(new THREE.CapsuleGeometry(0.19, 0.42, 6, 14), ceket, 0, 1.17, 0);
  parca(new THREE.CapsuleGeometry(0.06, 0.52, 4, 10), ceket, -0.26, 1.13, 0.02, 0, 0.12);
  parca(new THREE.CapsuleGeometry(0.06, 0.52, 4, 10), ceket, 0.26, 1.13, 0.02, 0, -0.12);
  parca(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 10), ten, 0, 1.49, 0);
  parca(new THREE.SphereGeometry(0.115, 20, 16), ten, 0, 1.63, 0);
  parca(new THREE.SphereGeometry(0.12, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), sac, 0, 1.645, -0.01);
  parca(new THREE.BoxGeometry(0.15, 0.09, 0.06), siyah, 0, 1.24, 0.2);
  parca(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 14), siyah, 0, 1.24, 0.24, Math.PI / 2);
  sahne.add(model);

  // bisikletli: deklanşör açıkken gerçekten yol alır
  const bisiklet = new THREE.Group();
  const lastik = std(0x111111), kadro = std(0x1f6f8b, { metalness: 0.5, roughness: 0.4 }), mont = std(0xc8392b);
  const bp = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; bisiklet.add(m); return m; };
  bp(new THREE.TorusGeometry(0.34, 0.03, 8, 28), lastik, -0.52, 0.36, 0);
  bp(new THREE.TorusGeometry(0.34, 0.03, 8, 28), lastik, 0.52, 0.36, 0);
  bp(new THREE.CylinderGeometry(0.022, 0.022, 0.95, 8), kadro, 0, 0.62, 0, 0, 0, Math.PI / 2 - 0.25);
  bp(new THREE.CylinderGeometry(0.022, 0.022, 0.7, 8), kadro, -0.2, 0.55, 0, 0, 0, 0.55);
  bp(new THREE.CylinderGeometry(0.022, 0.022, 0.6, 8), kadro, 0.42, 0.66, 0, 0, 0, -0.25);
  bp(new THREE.CapsuleGeometry(0.16, 0.42, 6, 12), mont, 0.02, 1.18, 0, 0, 0, -0.75);
  bp(new THREE.CapsuleGeometry(0.07, 0.5, 4, 10), pantolon, -0.12, 0.74, 0.08, 0, 0, 0.5);
  bp(new THREE.CapsuleGeometry(0.07, 0.5, 4, 10), pantolon, -0.06, 0.72, -0.08, 0, 0, -0.3);
  bp(new THREE.CapsuleGeometry(0.05, 0.45, 4, 10), mont, 0.36, 1.22, 0.1, 0, 0, -1.25);
  bp(new THREE.SphereGeometry(0.11, 16, 12), ten, 0.36, 1.5, 0);
  bp(new THREE.SphereGeometry(0.125, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), std(0xf2f2f2, { roughness: 0.3 }), 0.34, 1.54, 0);
  bisiklet.position.set(2, 0, -9); bisiklet.rotation.y = Math.PI;   // sola doğru gider
  sahne.add(bisiklet);

  // ışıklar
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); sahne.add(hemi);
  const gunes = new THREE.DirectionalLight(0xffffff, 3);
  gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048);
  Object.assign(gunes.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 220 });
  gunes.shadow.bias = -0.0004; gunes.shadow.normalBias = 0.02;
  sahne.add(gunes); sahne.add(gunes.target);
  // gece için en yakın lambaların ışığı
  const noktalar = [];
  for(const z of [6, -2, -10, -18, -26]) for(const s of [-1, 1]){
    const p = new THREE.PointLight(0xffc98a, 0, 40, 2); p.position.set(s * 3.5, 4.75, z); sahne.add(p); noktalar.push(p);
  }
  sahne.fog = new THREE.Fog(0xb8cde0, 120, 1700);

  function isikAyarla(key){
    const L = ISIK[key];
    sahne.background = new THREE.Color(L.gok);
    sahne.fog.color.set(L.sis);
    hemi.intensity = L.hemi; hemi.color.set(L.hemiGok); hemi.groundColor.set(L.hemiYer);
    gunes.intensity = L.gunes; gunes.color.set(L.gunesRenk);
    const yon = new THREE.Vector3(...L.gunesYon).normalize();
    gunes.position.copy(yon.multiplyScalar(120)).add(new THREE.Vector3(0, 0, -8)); gunes.target.position.set(0, 0, -8);
    gunes.castShadow = L.gunes > 0.3;
    basMat.emissiveIntensity = L.lamba * 60;
    binalar.forEach(b => { b.material.emissiveIntensity = L.lamba * (key === 'gece' ? 6 : 2.5); });
    noktalar.forEach(p => { p.intensity = L.lamba * 36; });
    return L;
  }
  return { sahne, model, bisiklet, isikAyarla };
}

// ── Görüntü işleme: alan derinliği + çekim sonrası ───────────
const QUAD_VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const DOF_FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor; uniform sampler2D tDepth;
uniform vec2 res; uniform float near, far, S, F, N, maxR, sensorW;
float uzaklik(vec2 uv){ float d = texture2D(tDepth, uv).x; return (near * far) / (far - d * (far - near)); }
// ince mercek: sensör üzerindeki bulanıklık dairesinin yarıçapı (piksel)
float coc(float D){
  float f = F / 1000.0;
  float c = (f * f * abs(D - S)) / (N * D * max(S - f, 1e-4)) * 1000.0;   // mm
  return min(c / sensorW * res.x * 0.5, maxR);
}
void main(){
  float Dc = uzaklik(vUv), cc = coc(Dc);
  vec3 c0 = texture2D(tColor, vUv).rgb;
  if(cc < 0.6){ gl_FragColor = vec4(c0, 1.0); return; }
  vec3 sum = c0; float ws = 1.0;
  const int NS = 72; const float GA = 2.39996323;
  for(int i = 0; i < NS; i++){
    float r = sqrt((float(i) + 0.5) / float(NS)) * cc;
    float a = float(i) * GA;
    vec2 o = vec2(cos(a), sin(a)) * r;
    vec2 uv = vUv + o / res;
    float Ds = uzaklik(uv); float cs = coc(Ds);
    float reach = Ds > Dc ? min(cs, cc) : cs;    // arka plan, netteki ön planın üstüne taşmaz
    float w = clamp(reach - r + 1.0, 0.0, 1.0);
    sum += texture2D(tColor, uv).rgb * w; ws += w;
  }
  gl_FragColor = vec4(sum / ws, 1.0);
}`;
const SON_FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor; uniform vec2 res, titreme; uniform float poz, gren, tohum, doygunluk;
float hash(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main(){
  vec3 col = vec3(0.0);
  if(length(titreme) > 0.5){
    for(int i = 0; i < 16; i++){ float t = float(i) / 15.0 - 0.5; vec2 o = titreme * t + vec2(0.0, titreme.x * 0.18 * (t * t * 4.0 - 0.33)); col += texture2D(tColor, vUv + o / res).rgb; }
    col /= 16.0;
  } else col = texture2D(tColor, vUv).rgb;
  col *= poz;
  col = aces(col * 1.35);
  float v = length((vUv - 0.5) * vec2(1.0, res.y / res.x)) * 1.35;
  col *= mix(1.0, 0.8, smoothstep(0.35, 1.0, v));
  col = pow(col, vec3(1.0 / 2.2));
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  vec2 p = floor(vUv * res) + tohum;
  float n = hash(p) - 0.5;
  vec3 nc = vec3(hash(p + 17.0), hash(p + 41.0), hash(p + 73.0)) - 0.5;
  float a = gren * (1.25 - l * 0.7);
  col += a * (n * 1.1 + nc * 0.5);
  col = mix(vec3(l), col, doygunluk);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

class SanalKamera {
  constructor(canvas, kur = sahneKur){
    this.canvas = canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    r.outputColorSpace = THREE.LinearSRGBColorSpace;
    r.toneMapping = THREE.NoToneMapping;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    const s = this.s = kur();
    this.kamera = new THREE.PerspectiveCamera(40, 1.5, 0.1, 3000);
    this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quadSahne = new THREE.Scene(); this.quadSahne.add(this.quad);
    this.matDof = new THREE.ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: DOF_FS, uniforms: { tColor: { value: null }, tDepth: { value: null }, res: { value: new THREE.Vector2() }, near: { value: 0.1 }, far: { value: 3000 }, S: { value: 5 }, F: { value: 50 }, N: { value: 4 }, maxR: { value: 40 }, sensorW: { value: SENSOR_W } }, depthTest: false, depthWrite: false });
    this.matSon = new THREE.ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: s.foto ? FOTO_SON_FS : SON_FS, uniforms: { tColor: { value: null }, res: { value: new THREE.Vector2() }, titreme: { value: new THREE.Vector2() }, poz: { value: 1 }, gren: { value: 0 }, tohum: { value: 0 }, doygunluk: { value: 1 } }, depthTest: false, depthWrite: false });
    this.matKopya = new THREE.ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D t; uniform float w; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb * w, 1.0); }`, uniforms: { t: { value: null }, w: { value: 1 } }, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, transparent: true });
    this.p = { F: 50, N: 4, t: 1/125, iso: 100, isik: 'gunes', pozOfset: 0, tripod: false, kamPos: new THREE.Vector3(0, 1.5, 5), hedef: new THREE.Vector3(0.4, 1.2, -4), bisikletX: 1.6, otomatikPoz: false };
    this.w = 0; this.h = 0;
  }
  boyut(){
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.round(this.canvas.clientWidth * dpr)), h = Math.max(2, Math.round(this.canvas.clientHeight * dpr));
    if(w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    this.renderer.setPixelRatio(1); this.renderer.setSize(w, h, false);
    [this.rtSahne, this.rtTop, this.rtDof].forEach(rt => rt && rt.dispose());
    const opt = { type: rtTuru(this.renderer), minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.rtSahne = new THREE.WebGLRenderTarget(w, h, Object.assign({ samples: rtTuru(this.renderer) === THREE.HalfFloatType ? 4 : 0, depthTexture: new THREE.DepthTexture(w, h, THREE.FloatType) }, opt));
    this.rtTop = new THREE.WebGLRenderTarget(w, h, opt);
    this.rtDof = new THREE.WebGLRenderTarget(w, h, opt);
  }
  ciz(){
    this.boyut();
    const r = this.renderer, p = this.p, k = this.kamera;
    const L = this.s.isikAyarla(p.isik);
    // kamera: 3:2 tam kare, dikey görüş açısı odak uzaklığından
    k.aspect = this.w / this.h;
    k.fov = 2 * Math.atan(SENSOR_H / (2 * p.F)) * 180 / Math.PI;
    if(k.aspect < SENSOR_W / SENSOR_H) k.fov = 2 * Math.atan((SENSOR_W / k.aspect) / (2 * p.F)) * 180 / Math.PI;
    k.position.copy(p.kamPos); k.lookAt(p.hedef); k.updateProjectionMatrix(); k.updateMatrixWorld();
    // odak: modelin yüzüne, optik eksen boyunca
    const yuz = new THREE.Vector3(0, 1.6, 0), dir = new THREE.Vector3(); k.getWorldDirection(dir);
    const S = Math.max(0.3, yuz.clone().sub(k.position).dot(dir));
    // hareket: bisikletli deklanşör açıkken yol alır (alt kareleri toplayarak)
    const yol = BISIKLET_HIZ * p.t, adim = Math.min(32, Math.max(1, Math.ceil(yol / 0.05)));
    r.shadowMap.needsUpdate = true;
    if(adim === 1){
      this.s.bisiklet.position.x = p.bisikletX;
      r.setRenderTarget(this.rtSahne); r.render(this.s.sahne, k);
      this.matDof.uniforms.tColor.value = this.rtSahne.texture;
    } else {
      r.setRenderTarget(this.rtTop); r.setClearColor(0x000000, 1); r.clear();
      for(let i = 0; i < adim; i++){
        this.s.bisiklet.position.x = p.bisikletX + yol * (0.5 - (i + 0.5) / adim);
        r.shadowMap.needsUpdate = true;
        r.setRenderTarget(this.rtSahne); r.render(this.s.sahne, k);
        this.quad.material = this.matKopya; this.matKopya.uniforms.t.value = this.rtSahne.texture; this.matKopya.uniforms.w.value = 1 / adim;
        r.setRenderTarget(this.rtTop); r.autoClear = false; r.render(this.quadSahne, this.quadCam); r.autoClear = true;
      }
      this.matDof.uniforms.tColor.value = this.rtTop.texture;
    }
    // alan derinliği
    const U = this.matDof.uniforms;
    U.tDepth.value = this.rtSahne.depthTexture; U.res.value.set(this.w, this.h);
    U.near.value = k.near; U.far.value = k.far; U.S.value = S; U.F.value = p.F; U.N.value = p.N;
    U.maxR.value = Math.round(this.w / 1600 * 46) + 6;
    this.quad.material = this.matDof; r.setRenderTarget(this.rtDof); r.render(this.quadSahne, this.quadCam);
    // pozlama, titreme, gren
    const V = this.matSon.uniforms;
    V.tColor.value = this.rtDof.texture; V.res.value.set(this.w, this.h);
    const evAyar = Math.log2(p.N * p.N / p.t) - Math.log2(p.iso / 100);
    const ofset = p.otomatikPoz ? 0 : (L.ev - evAyar);
    this.sonOfset = L.ev - evAyar;
    V.poz.value = L.kazanc * Math.pow(2, ofset);
    // elde çekimde titreme: enstantane, odak uzaklığının tersinden yavaşsa
    let tt = 0;
    if(!p.tripod && p.t > 1 / (1.5 * p.F)) tt = Math.min(90, (this.w / 1600) * 90 * p.t * (p.F / 50));
    V.titreme.value.set(Math.cos(0.4) * tt, Math.sin(0.4) * tt);
    V.gren.value = 0.006 * Math.pow(p.iso / 100, 0.62);
    V.doygunluk.value = 1 - Math.min(0.35, Math.log2(p.iso / 100) * 0.04);
    V.tohum.value = (Math.random() * 1000) | 0;
    this.quad.material = this.matSon; r.setRenderTarget(null); r.render(this.quadSahne, this.quadCam);
    return { S };
  }
}

// Bazı telefon ve ekran kartları 16 bitlik ara görüntülere çizemez; o zaman 8 bite düşülür
function rtTuru(r){
  const e = r.extensions;
  return e && (e.has('EXT_color_buffer_float') || e.has('EXT_color_buffer_half_float')) ? THREE.HalfFloatType : THREE.UnsignedByteType;
}
function webglVar(){
  try{ const c = document.createElement('canvas'); return !!(c.getContext('webgl2')); }catch(e){ return false; }
}

// alan derinliği hesapları (metre)
function alanDerinligi(Fmm, N, S){
  const f = Fmm / 1000, c = COC / 1000;
  const H = f * f / (N * c) + f;
  const yakin = S * (H - f) / (H + S - 2 * f);
  const uzak = S < H ? S * (H - f) / (H - S) : Infinity;
  return { H, yakin, uzak, toplam: uzak - yakin };
}
const metre = m => !isFinite(m) ? 'sonsuz' : m < 1 ? tr(m * 100, 0) + ' cm' : m < 10 ? tr(m, 2) + ' m' : tr(m, 1) + ' m';

// ── Fotoğraf üzerinden pozlama (Gemini / Nano Banana ile üretilen kare) ──
// Her yer net çekilmiş bir fotoğraf, aynı kareye oturan derinlik haritası, bisikletli
// maskesi ve bisikletlinin silindiği boş plaka. Diyafram derinlik haritasından, enstantane
// bisikletlinin deklanşör süresince aldığı yoldan, ISO gren olarak hesaplanır.
const FOTO_ISIK = {
  gunduz: { ad: 'Gündüz',     ev: 14, dosya: 'gunduz' },
  aksam:  { ad: 'Gün batımı', ev: 11, dosya: 'aksam' },
  gece:   { ad: 'Gece',       ev: 5,  dosya: 'gece' }
};
const FOTO_KOK = 'images/atolye/';
const FOTO_ODAK = 5;          // m, modelin uzaklığı
const FOTO_MODEL_GRI = 0.72;  // derinlik haritasında modelin değeri

const HAREKET_FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tFoto, tBos, tMaske; uniform float yol;   // yol: bisikletlinin kaydığı mesafe (uv)
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
void main(){
  if(yol < 0.0008){ gl_FragColor = vec4(lin(texture2D(tFoto, vUv).rgb), 1.0); return; }
  vec3 C = vec3(0.0); float A = 0.0;
  const int NS = 48;
  for(int i = 0; i < NS; i++){
    float t = (float(i) + 0.5) / float(NS) - 0.5;
    vec2 uv = vUv - vec2(yol * t, 0.0);
    float m = texture2D(tMaske, uv).r;
    C += lin(texture2D(tFoto, uv).rgb) * m; A += m;
  }
  C /= float(NS); A /= float(NS);
  gl_FragColor = vec4(lin(texture2D(tBos, vUv).rgb) * (1.0 - A) + C, 1.0);
}`;
const FOTO_DOF_FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor, tDerinlik;
uniform vec2 res; uniform float S, F, N, maxR, sensorW, gri;
float uzaklik(vec2 uv){ float g = texture2D(tDerinlik, uv).r; return clamp(S * gri / max(g, 0.004), 1.0, 2000.0); }
float coc(float D){
  float f = F / 1000.0;
  float c = (f * f * abs(D - S)) / (N * D * max(S - f, 1e-4)) * 1000.0;
  return min(c / sensorW * res.x * 0.5, maxR);
}
void main(){
  float Dc = uzaklik(vUv), cc = coc(Dc);
  vec3 c0 = texture2D(tColor, vUv).rgb;
  if(cc < 0.6){ gl_FragColor = vec4(c0, 1.0); return; }
  vec3 sum = c0; float ws = 1.0;
  const int NS = 96; const float GA = 2.39996323;
  for(int i = 0; i < NS; i++){
    float r = sqrt((float(i) + 0.5) / float(NS)) * cc;
    float a = float(i) * GA;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * r / res;
    float Ds = uzaklik(uv); float cs = coc(Ds);
    float reach = Ds > Dc ? min(cs, cc) : cs;
    float w = clamp(reach - r + 1.0, 0.0, 1.0);
    vec3 s = texture2D(tColor, uv).rgb;
    w *= 1.0 + 2.0 * smoothstep(0.6, 1.0, max(s.r, max(s.g, s.b)));   // parlak noktalar bokeh'te öne çıkar
    sum += s * w; ws += w;
  }
  gl_FragColor = vec4(sum / ws, 1.0);
}`;
const FOTO_SON_FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor; uniform vec2 res, titreme; uniform float poz, gren, tohum, doygunluk;
float hash(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
vec3 omuz(vec3 x){ return mix(x, 0.8 + 0.2 * (1.0 - exp(-(x - 0.8) / 0.2)), step(0.8, x)); }
void main(){
  vec3 col = vec3(0.0);
  if(length(titreme) > 0.5){
    for(int i = 0; i < 20; i++){ float t = float(i) / 19.0 - 0.5; vec2 o = titreme * t + vec2(0.0, titreme.x * 0.18 * (t * t * 4.0 - 0.33)); col += texture2D(tColor, vUv + o / res).rgb; }
    col /= 20.0;
  } else col = texture2D(tColor, vUv).rgb;
  col *= poz;
  float tepe = max(col.r, max(col.g, col.b));
  col = omuz(col);
  col = mix(col, vec3(1.0), smoothstep(1.0, 3.5, tepe) * 0.9);   // patlayan alanlar beyaza döner
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  vec2 p = floor(vUv * res) + tohum;
  float n = hash(p) - 0.5;
  vec3 nc = vec3(hash(p + 17.0), hash(p + 41.0), hash(p + 73.0)) - 0.5;
  float a = gren * (1.25 - l * 0.7);
  col += a * (n * 1.1 + nc * 0.5);
  col = mix(vec3(l), col, doygunluk);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

const FILTRE_VAR = (() => { try{ const g = document.createElement('canvas').getContext('2d'); if(!('filter' in g)) return false; g.filter = 'blur(2px)'; return g.filter === 'blur(2px)'; }catch(_){ return false; } })();
// WebGL olmadan: aynı fotoğraflar, pozlama parlaklıkla, alan derinliği bulanıklıkla yaklaşık gösterilir
class FotoKamera2B {
  constructor(canvas, hazir){
    this.canvas = canvas; this.g = canvas.getContext('2d');
    this.p = { N: 4, t: 1/125, iso: 100, isik: 'gunduz', tripod: false, nd: 0 };
    this.doku = {};
    this.yukle = ad => new Promise((ok, hata) => { const im = new Image(); im.onload = () => { this.doku[ad] = im; ok(im); }; im.onerror = hata; im.src = FOTO_KOK + ad; });
    this.hazir = Promise.all(['derinlik.webp', 'gunduz.webp'].map(this.yukle)).then(() => { hazir && hazir(); });
  }
  async isikYukle(k){ const a = FOTO_ISIK[k].dosya + '.webp'; if(!this.doku[a]) await this.yukle(a); }
  ciz(){
    const p = this.p, im = this.doku[FOTO_ISIK[p.isik].dosya + '.webp'];
    if(!im) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(2, Math.round(this.canvas.clientWidth * dpr)), h = Math.round(w * 848 / 1264);
    if(this.canvas.width !== w){ this.canvas.width = w; this.canvas.height = h; }
    const ev = Math.log2(p.N * p.N / p.t) - Math.log2(p.iso / 100) + (p.nd || 0), of = FOTO_ISIK[p.isik].ev - ev;
    const bul = Math.max(0, (5.6 / p.N - 0.7)) * w / 500;
    const tit = !p.tripod && p.t > 1 / 75 ? Math.min(12, p.t * 40) * w / 1264 : 0;
    const k = Math.pow(2, Math.max(-6, Math.min(5, of))), g = this.g, bl = Math.min(6, bul * 0.35) + tit;
    // Safari'nin bazı sürümlerinde tuvalde filtre yok: parlaklık katmanlarla, bulanıklık küçültüp büyütmeyle yapılır
    if(FILTRE_VAR){ g.filter = `brightness(${k.toFixed(3)}) blur(${bl.toFixed(1)}px)`; g.drawImage(im, 0, 0, w, h); g.filter = 'none'; return true; }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true;
    if(bl > 0.6){ const o = Math.max(0.08, 1 / (1 + bl * 0.9)), t = this.t || (this.t = document.createElement('canvas')); t.width = Math.max(2, Math.round(w * o)); t.height = Math.max(2, Math.round(h * o)); t.getContext('2d').drawImage(im, 0, 0, t.width, t.height); g.drawImage(t, 0, 0, w, h); }
    else g.drawImage(im, 0, 0, w, h);
    if(k < 1){ g.fillStyle = `rgba(0,0,0,${(1 - k).toFixed(3)})`; g.fillRect(0, 0, w, h); }
    else if(k > 1){ g.globalCompositeOperation = 'lighter'; let kalan = k - 1; while(kalan > 0.01){ g.globalAlpha = Math.min(1, kalan); g.drawImage(this.canvas, 0, 0); kalan -= 1; if(k > 8 && kalan > 2) kalan = Math.max(0, kalan - 2); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    return true;
  }
}
class FotoKamera {
  constructor(canvas, hazir){
    this.canvas = canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
    this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quadSahne = new THREE.Scene(); this.quadSahne.add(this.quad);
    const mat = (fs, u) => new THREE.ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    this.matHareket = mat(HAREKET_FS, { tFoto: { value: null }, tBos: { value: null }, tMaske: { value: null }, yol: { value: 0 } });
    this.matDof = mat(FOTO_DOF_FS, { tColor: { value: null }, tDerinlik: { value: null }, res: { value: new THREE.Vector2() }, S: { value: FOTO_ODAK }, F: { value: 50 }, N: { value: 4 }, maxR: { value: 40 }, sensorW: { value: SENSOR_W }, gri: { value: FOTO_MODEL_GRI } });
    this.matSon = mat(FOTO_SON_FS, { tColor: { value: null }, res: { value: new THREE.Vector2() }, titreme: { value: new THREE.Vector2() }, poz: { value: 1 }, gren: { value: 0 }, tohum: { value: 0 }, doygunluk: { value: 1 } });
    this.p = { N: 4, t: 1/125, iso: 100, isik: 'gunduz', tripod: false };
    this.doku = {}; this.w = 0; this.h = 0;
    const y = new THREE.TextureLoader();
    const yukle = ad => new Promise((ok, hata) => y.load(FOTO_KOK + ad, t => { t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; this.doku[ad] = t; ok(t); }, undefined, hata));
    this.yukle = yukle;
    this.hazir = Promise.all(['derinlik.webp', 'maske.png', 'gunduz.webp', 'gunduz-bos.webp'].map(yukle)).then(() => { hazir && hazir(); });
  }
  async isikYukle(k){
    const d = FOTO_ISIK[k].dosya;
    await Promise.all([d + '.webp', d + '-bos.webp'].filter(a => !this.doku[a]).map(this.yukle));
  }
  boyut(){
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.min(1264 * 1.5, Math.round(this.canvas.clientWidth * dpr))), h = Math.round(w * 848 / 1264);
    if(w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    this.renderer.setPixelRatio(1); this.renderer.setSize(w, h, false);
    [this.rtA, this.rtB].forEach(rt => rt && rt.dispose());
    const opt = { type: rtTuru(this.renderer), minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.rtA = new THREE.WebGLRenderTarget(w, h, opt); this.rtB = new THREE.WebGLRenderTarget(w, h, opt);
  }
  ciz(){
    const p = this.p, d = FOTO_ISIK[p.isik].dosya;
    if(!this.doku[d + '.webp'] || !this.doku[d + '-bos.webp'] || !this.doku['derinlik.webp']) return null;
    this.boyut();
    const r = this.renderer, q = (m, hedef) => { this.quad.material = m; r.setRenderTarget(hedef); r.render(this.quadSahne, this.quadCam); };
    // 1. bisikletli: deklanşör açıkken aldığı yol, kadrajın genişliği oranında (kare ~6,5 m genişliğinde, 9,7 m uzakta)
    const genislik = 9.7 * SENSOR_W / 50;   // m, bisikletlinin uzaklığında kadrajın yatay genişliği
    const H = this.matHareket.uniforms;
    H.tFoto.value = this.doku[d + '.webp']; H.tBos.value = this.doku[d + '-bos.webp']; H.tMaske.value = this.doku['maske.png'];
    H.yol.value = Math.min(0.6, BISIKLET_HIZ * p.t / genislik);
    q(this.matHareket, this.rtA);
    // 2. alan derinliği
    const U = this.matDof.uniforms;
    U.tColor.value = this.rtA.texture; U.tDerinlik.value = this.doku['derinlik.webp']; U.res.value.set(this.w, this.h);
    U.N.value = p.N; U.maxR.value = Math.round(this.w / 1264 * 34) + 4;
    q(this.matDof, this.rtB);
    // 3. pozlama, titreme, gren
    const V = this.matSon.uniforms, L = FOTO_ISIK[p.isik];
    V.tColor.value = this.rtB.texture; V.res.value.set(this.w, this.h);
    const evAyar = Math.log2(p.N * p.N / p.t) - Math.log2(p.iso / 100) + (p.nd || 0);
    V.poz.value = Math.pow(2, L.ev - evAyar);
    let tt = 0;
    if(!p.tripod && p.t > 1 / 75) tt = Math.min(70, (this.w / 1264) * 70 * p.t);
    V.titreme.value.set(Math.cos(0.4) * tt, Math.sin(0.4) * tt);
    V.gren.value = p.iso <= 100 ? 0 : 0.007 * Math.pow(p.iso / 100, 0.62);
    V.doygunluk.value = 1 - Math.min(0.35, Math.log2(p.iso / 100) * 0.04);
    V.tohum.value = (Math.random() * 1000) | 0;
    q(this.matSon, null);
    return true;
  }
}

// ── Lens sahnesi: Gemini (Nano Banana) karelerinden kurulan 3B sokak ──
// Boş sokağın 16 mm'lik geniş açısı, Gemini'nin derinlik haritası ve sokağın
// kutu biçimli geometrisiyle (zemin + iki cephe) 3B yüzeye dönüştürülür. Ortadaki
// bölgeye aynı sokağın 50 mm'lik yüksek çözünürlüklü karesi giydirilir. Model ve
// bisikletli kendi uzaklıklarına yerleştirilmiş kesik fotoğraflardır.
const LENS = { nx: 317, ny: 213, adim: 4, W: 1264, H: 848, f: 553.0, ufukY: 430, merkezX: 632, h: 1.7, kamZ: 5.0,
  yakinOlcek: 0.315, yakinX: 433, yakinY: 291 };
const LENS_YUZEY_VS = `
varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const LENS_ZEMIN_VS = `
varying vec2 vUv; varying vec3 vDunya;
void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vDunya = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const LENS_YUZEY_FS = `
precision highp float;
varying vec2 vUv; varying vec3 vDunya;
uniform sampler2D tGenis, tYakin, tMaske, tAyrinti; uniform vec4 kutu;   // kutu: yakın karenin geniş karedeki yeri (u0, v0, u1, v1)
uniform float maskeli, ayrinti;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
void main(){
  if(maskeli > 0.5 && texture2D(tMaske, vUv).r < 0.5) discard;
  vec3 c = texture2D(tGenis, vUv).rgb;
  vec2 q = (vUv - kutu.xy) / (kutu.zw - kutu.xy);
  if(q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0){
    vec2 k = min(q, 1.0 - q);
    float w = smoothstep(0.0, 0.06, min(k.x * 1.5, k.y));
    c = mix(c, texture2D(tYakin, q).rgb, w);
  }
  // kameraya yakın kaldırım: geniş karenin düşük çözünürlüğünü, Gemini'nin ürettiği kaldırım dokusunun ince ayrıntısıyla destekle
  if(ayrinti > 0.5 && vDunya.y < 0.12){
    float yakinlik = smoothstep(-7.0, -0.5, vDunya.z) * (1.0 - smoothstep(0.02, 0.12, vDunya.y));
    float d = texture2D(tAyrinti, vDunya.xz * 0.55).r * 2.0;
    vec3 yumusak = texture2D(tGenis, vUv, 2.5).rgb;   // gerilmiş çizgileri at, yalnızca rengi ve tonu koru
    c = mix(c, yumusak * d, 0.85 * yakinlik);
  }
  gl_FragColor = vec4(lin(c), 1.0);
}`;

function fotoSahneKur(hazir){
  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color(0.62, 0.66, 0.70);
  const y = new THREE.TextureLoader();
  const doku = ad => new Promise((ok, hata) => y.load(FOTO_KOK + ad, t => { t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; ok(t); }, undefined, hata));
  const yuzeyMat = new THREE.ShaderMaterial({ vertexShader: LENS_ZEMIN_VS, fragmentShader: LENS_YUZEY_FS, uniforms: {
    tGenis: { value: null }, tYakin: { value: null }, tMaske: { value: null }, maskeli: { value: 0 }, tAyrinti: { value: null }, ayrinti: { value: 0 },
    kutu: { value: new THREE.Vector4(LENS.yakinX / LENS.W, 1 - (LENS.yakinY + LENS.H * LENS.yakinOlcek) / LENS.H, (LENS.yakinX + LENS.W * LENS.yakinOlcek) / LENS.W, 1 - LENS.yakinY / LENS.H) } } });
  // kesik fotoğraflar için düz düzlem (alfa ile)
  const kesik = (gen, yuk) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(gen, yuk), new THREE.ShaderMaterial({ vertexShader: LENS_YUZEY_VS,
      // yumuşak kenar: alfa keskin bir eşikle kesilmez, ince bir geçişle karışır
      fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D t; void main(){ vec4 c = texture2D(t, vUv); float a = smoothstep(0.12, 0.88, c.a); if(a < 0.03) discard; gl_FragColor = vec4(pow(c.rgb, vec3(2.2)), a); }`,
      uniforms: { t: { value: null } }, side: THREE.DoubleSide, transparent: true }));
    m.geometry.translate(0, yuk / 2, 0); return m;
  };
  // model: 1,66 m boyunda, sokağın ortasında (dünyanın merkezi)
  const model = kesik(1.66 * 323 / 964, 1.66); model.position.set(0.05, 0, 0); model.renderOrder = 2; sahne.add(model);
  // bisikletli: 50 mm karede 312–555 / 463–725 piksel; tekerlek altı zemine, 10,1 m uzağa
  const f50 = 50 / SENSOR_W * LENS.W, zB = LENS.h * f50 / (725 - LENS.ufukY);
  const bisiklet = new THREE.Group();
  const bis = kesik(243 / f50 * zB, 262 / f50 * zB); bis.renderOrder = 2; bisiklet.add(bis);
  bisiklet.position.set(((312 + 555) / 2 - LENS.merkezX) / f50 * zB, 0, LENS.kamZ - zB); bisiklet.userData.x = bisiklet.position.x;
  sahne.add(bisiklet);
  // temas gölgeleri doku içine işlenmiştir (araclar/atolye-lens-hazirla.py)
  // yedek zemin: geniş karenin altından devam eden kaldırım
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(40, 120), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.30, 0.29, 0.27) }));
  zemin.rotation.x = -Math.PI / 2; zemin.position.set(0, -0.02, 0); sahne.add(zemin);

  const izgara = zv => {
    const z = zv.z, { nx, ny, adim, W, H, f, ufukY, merkezX, h, kamZ } = LENS;
    const poz = new Float32Array(nx * ny * 3), uv = new Float32Array(nx * ny * 2);
    for(let j = 0; j < ny; j++) for(let i = 0; i < nx; i++){
      const k = j * nx + i, px = Math.min(i * adim, W - 1), py = Math.min(j * adim, H - 1), zz = z[k] / 100;
      poz[k * 3] = (px - merkezX) / f * zz; poz[k * 3 + 1] = h - (py - ufukY) / f * zz; poz[k * 3 + 2] = kamZ - zz;
      uv[k * 2] = px / (W - 1); uv[k * 2 + 1] = 1 - py / (H - 1);
    }
    const ind = [];
    for(let j = 0; j < ny - 1; j++) for(let i = 0; i < nx - 1; i++){ const a = j * nx + i, b = a + 1, c = a + nx, e = c + 1; ind.push(a, c, b, b, c, e); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(poz, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ind);
    return g;
  };
  // direkler: 2 piksellik ızgarada yalnızca direk noktaları; dört köşesi de direk olan kareler çizilir
  const direkler = zv => {
    const sec = []; for(let i = 0; i < zv.m.length; i++) if(zv.m[i]) sec.push(i);
    const n = sec.length, idx = Uint32Array.from(sec), zz = Uint16Array.from(sec, i => zv.z[i]);
    const { W, H, f, ufukY, merkezX, h, kamZ } = LENS, nx = Math.floor(W / 2) + 1;
    const sira = new Map(); idx.forEach((v, i) => sira.set(v, i));
    const poz = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    for(let i = 0; i < n; i++){
      const px = Math.min((idx[i] % nx) * 2, W - 1), py = Math.min(Math.floor(idx[i] / nx) * 2, H - 1), z = zz[i] / 100;
      poz[i * 3] = (px - merkezX) / f * z; poz[i * 3 + 1] = h - (py - ufukY) / f * z; poz[i * 3 + 2] = kamZ - z;
      uv[i * 2] = px / (W - 1); uv[i * 2 + 1] = 1 - py / (H - 1);
    }
    const ind = [];
    for(let i = 0; i < n; i++){
      const v = idx[i], b = sira.get(v + 1), c = sira.get(v + nx), e = sira.get(v + nx + 1);
      if(b === undefined || c === undefined || e === undefined || (v % nx) >= nx - 1) continue;
      const za = zz[i], zs = [zz[b], zz[c], zz[e]], en = Math.max(za, ...zs), ek = Math.min(za, ...zs);
      if(en > ek * 1.08 + 5) continue;   // derinlikte kopukluk: gerilmiş üçgen çizme
      ind.push(i, c, b, b, c, e);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(poz, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ind);
    return g;
  };
  // derinlik PNG: kırmızı = santimetrenin yüksek baytı, yeşil = düşük baytı, mavi = direk maskesi
  const bin = ad => fetch(FOTO_KOK + ad).then(r => r.blob()).then(b => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })).then(bm => {
    const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bm, 0, 0);
    const d = g.getImageData(0, 0, bm.width, bm.height).data, n = bm.width * bm.height, z = new Uint16Array(n), m = new Uint8Array(n);
    for(let i = 0; i < n; i++){ z[i] = d[i * 4] * 256 + d[i * 4 + 1]; m[i] = d[i * 4 + 2] > 127 ? 1 : 0; }
    return { z, m };
  });
  doku('lens-kaldirim-ayrinti.webp').then(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; yuzeyMat.uniforms.tAyrinti.value = t; yuzeyMat.uniforms.ayrinti.value = 1; hazir && hazir(); });
  Promise.all([doku('lens-genis-arka.webp'), doku('lens-yakin-arka.webp'), doku('lens-genis.webp'), doku('lens-yakin.webp'), doku('lens-nesne.png'),
    doku('lens-model.webp'), doku('lens-bisiklet.webp'), bin('lens-z.png'), bin('lens-zn.png')]).then(([gA, yA, gN, yN, maske, mDoku, bDoku, zA, zN]) => {
    // arka katman: direkler silinmiş sokak (zemin + cepheler)
    const arkaMat = yuzeyMat; arkaMat.uniforms.tGenis.value = gA; arkaMat.uniforms.tYakin.value = yA;
    const arka = new THREE.Mesh(izgara(zA), arkaMat); arka.frustumCulled = false; sahne.add(arka);
    // ön katman: yalnızca lamba direkleri, kendi dibindeki uzaklıkta dikey
    const onMat = yuzeyMat.clone(); onMat.uniforms.ayrinti.value = 0; onMat.uniforms.tAyrinti.value = null; onMat.polygonOffset = true; onMat.polygonOffsetFactor = -2; onMat.polygonOffsetUnits = -4; onMat.uniforms.tGenis.value = gN; onMat.uniforms.tYakin.value = yN; onMat.uniforms.tMaske.value = maske; onMat.uniforms.maskeli.value = 1;
    const on = new THREE.Mesh(direkler(zN), onMat); on.frustumCulled = false; sahne.add(on);
    model.material.uniforms.t.value = mDoku; bis.material.uniforms.t.value = bDoku;
    hazir && hazir();
  }).catch(e => console.error(e));
  const isikAyarla = () => ({ ev: 14, kazanc: 1 });
  return { sahne, model, bisiklet, isikAyarla, foto: true };
}

// ── Histogram: çekilen karenin parlaklık ve renk dağılımı ─────
const histKucuk = document.createElement('canvas'); histKucuk.width = 480; histKucuk.height = 320;
const HIST = (() => { try{ return Object.assign({ acik: true, mod: 'L', patlak: false }, JSON.parse(localStorage.getItem('efot-hist') || '{}')); }catch(_){ return { acik: true, mod: 'L', patlak: false }; } })();
const histKaydet = () => { try{ localStorage.setItem('efot-hist', JSON.stringify(HIST)); }catch(_){} };
function histogram(kaynak){
  const g = histKucuk.getContext('2d', { willReadFrequently: true });
  g.drawImage(kaynak, 0, 0, histKucuk.width, histKucuk.height);
  const img = g.getImageData(0, 0, histKucuk.width, histKucuk.height), v = img.data;
  const R = new Float32Array(128), G = new Float32Array(128), B = new Float32Array(128), L = new Float32Array(128);
  let sol = 0, sag = 0; const n = v.length / 4;
  // patlama haritası
  const pc = $('poz-patlak'); let pd = null;
  if(HIST.patlak){ pc.width = histKucuk.width; pc.height = histKucuk.height; pd = pc.getContext('2d').createImageData(pc.width, pc.height); }
  for(let i = 0; i < v.length; i += 4){
    const r = v[i], gg = v[i + 1], b = v[i + 2], l = 0.2126 * r + 0.7152 * gg + 0.0722 * b;
    R[r >> 1]++; G[gg >> 1]++; B[b >> 1]++; L[Math.min(127, l / 2 | 0)]++;
    const ks = l <= 4, kp = r >= 250 || gg >= 250 || b >= 250;
    if(ks) sol++; if(kp) sag++;
    if(pd){ if(kp){ pd.data[i] = 255; pd.data[i + 1] = 40; pd.data[i + 2] = 40; pd.data[i + 3] = 190; } else if(ks){ pd.data[i] = 40; pd.data[i + 1] = 120; pd.data[i + 2] = 255; pd.data[i + 3] = 170; } }
  }
  if(pd) pc.getContext('2d').putImageData(pd, 0, 0);
  pc.hidden = !HIST.patlak;
  const ps = sol / n * 100, pg = sag / n * 100;
  const yaz = (el, p, ad) => { el.textContent = p > 0.3 ? ad + ' %' + tr(p, p < 10 ? 1 : 0) : ''; el.className = p > 0.3 ? 'uyari' : ''; };
  yaz($('poz-hist-sol'), ps, 'Kararan'); yaz($('poz-hist-sag'), pg, 'Patlayan');
  if(!HIST.acik) return;
  const c = $('poz-hist-c'), x = c.getContext('2d'), W = c.width, H = c.height;
  let tepe = 1; for(let k = 1; k < 127; k++) tepe = Math.max(tepe, L[k], HIST.mod === 'RGB' ? Math.max(R[k], G[k], B[k]) : 0);
  const yol = (A, renk, dolu) => {
    x.beginPath(); x.moveTo(0, H);
    for(let k = 0; k < 128; k++){ x.lineTo(k / 127 * W, H - Math.min(1, A[k] / tepe) * (H - 4)); }
    x.lineTo(W, H); x.closePath();
    if(dolu){ x.fillStyle = renk; x.fill(); } else { x.strokeStyle = renk; x.lineWidth = 2; x.stroke(); }
  };
  x.clearRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.04)'; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(255,255,255,.1)'; x.lineWidth = 1;
  for(let k = 1; k < 5; k++){ x.beginPath(); x.moveTo(k * W / 5, 0); x.lineTo(k * W / 5, H); x.stroke(); }   // 5 bölge: siyah, gölge, orta, açık, beyaz
  if(HIST.mod === 'RGB'){
    x.globalCompositeOperation = 'lighter';
    yol(R, 'rgba(255,70,60,.55)', true); yol(G, 'rgba(70,220,90,.55)', true); yol(B, 'rgba(70,130,255,.55)', true);
    x.globalCompositeOperation = 'source-over';
    yol(L, 'rgba(244,239,230,.8)', false);
  } else {
    yol(L, 'rgba(244,239,230,.85)', true);
  }
  if(ps > 0.3){ x.fillStyle = '#5aa0ff'; x.fillRect(0, 0, 4, H); }
  if(pg > 0.3){ x.fillStyle = '#ff7a59'; x.fillRect(W - 4, 0, 4, H); }
}

// ── 1. Pozlama üçgeni ────────────────────────────────────────
function pozlamaBolumu(){
  const ISIK = FOTO_ISIK;
  const d = { mod: 'M', iso: 0, n: 4, t: 5, isik: 'gunduz', tripod: false, nd: 0 };
  let cam;
  try{ if(!webglVar()) throw new Error('webgl2 yok'); cam = new FotoKamera($('poz-canvas'), () => guncelle()); }
  catch(e){ console.warn('Atölye 2B görünümde', e); cam = new FotoKamera2B($('poz-canvas'), () => guncelle()); $('poz-canvas').closest('.lab-view').classList.add('basit'); $('poz-canvas').insertAdjacentHTML('afterend', '<p class="lab-basit-not" title="Gizlemek için dokunun">Basit görünüm: bu tarayıcıda WebGL kapalı (iPhone\'da Kilitleme Modu), pozlama ve netlik yaklaşık.</p>'); }
  // telefonda histogram, sabit kalan karenin altına değil ayarların başına taşınır
  const telefon = matchMedia('(max-width:700px)'), histYer = () => { const h = $('poz-hist'), fig = $('poz-canvas').closest('.lab-view'), ctl = fig.parentNode.querySelector('.lab-ctl'); if(telefon.matches){ if(h.parentNode !== ctl) ctl.prepend(h); } else if(h.parentNode !== fig) fig.append(h); };
  histYer(); telefon.addEventListener ? telefon.addEventListener('change', histYer) : telefon.addListener(histYer);
  cam.hazir.catch(() => { $('poz-canvas').closest('.lab-view').insertAdjacentHTML('beforeend', '<p class="empty-note lab-hata">Fotoğraflar yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.</p>'); });
  const evAyar = () => Math.log2(DIYAFRAM[d.n] ** 2 / ENSTANTANE[d.t][1]) - Math.log2(ISO[d.iso] / 100) + d.nd;
  const ofset = () => ISIK[d.isik].ev - evAyar();
  function oto(){
    // A: enstantaneyi, S: diyaframı ışık ölçere göre ayarla
    const hedefEv = ISIK[d.isik].ev + Math.log2(ISO[d.iso] / 100) - d.nd;
    if(d.mod === 'A'){
      let en = 0, fark = 1e9;
      ENSTANTANE.forEach(([, s], i) => { const f = Math.abs(Math.log2(DIYAFRAM[d.n] ** 2 / s) - hedefEv); if(f < fark){ fark = f; en = i; } });
      d.t = en;
    } else if(d.mod === 'S'){
      let en = 0, fark = 1e9;
      DIYAFRAM.forEach((N, i) => { const f = Math.abs(Math.log2(N * N / ENSTANTANE[d.t][1]) - hedefEv); if(f < fark){ fark = f; en = i; } });
      d.n = en;
    }
  }
  const inp = { iso: $('poz-iso'), n: $('poz-n'), t: $('poz-t') };
  inp.iso.max = ISO.length - 1; inp.n.max = DIYAFRAM.length - 1; inp.t.max = ENSTANTANE.length - 1;
  let bekle = 0;
  function guncelle(){
    oto();
    inp.iso.value = d.iso; inp.n.value = d.n; inp.t.value = d.t;
    inp.n.disabled = d.mod === 'S'; inp.t.disabled = d.mod === 'A';
    $('poz-iso-v').textContent = 'ISO ' + ISO[d.iso];
    $('poz-n-v').textContent = fStr(DIYAFRAM[d.n]);
    $('poz-t-v').textContent = ENSTANTANE[d.t][0] + (ENSTANTANE[d.t][1] >= 1 ? '' : ' sn');
    document.querySelectorAll('[data-poz-mod]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pozMod === d.mod));
    document.querySelectorAll('[data-isik]').forEach(b => b.setAttribute('aria-pressed', b.dataset.isik === d.isik));
    $('poz-tripod').setAttribute('aria-checked', d.tripod);
    document.querySelectorAll('[data-nd]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.nd === d.nd));
    const o = ofset(), oc = Math.max(-3, Math.min(3, o));
    $('poz-olcer-ok').style.left = ((oc + 3) / 6 * 100) + '%';
    $('poz-olcer-v').textContent = Math.abs(o) < 0.17 ? 'Doğru pozlama' : (o > 0 ? '+' : '−') + tr(Math.abs(o), 1) + ' durak ' + (o > 0 ? 'fazla ışık' : 'az ışık');
    $('poz-olcer').dataset.durum = Math.abs(o) < 0.5 ? 'iyi' : Math.abs(o) < 2 ? 'orta' : 'kotu';
    notlar(o);
    cancelAnimationFrame(bekle);
    bekle = requestAnimationFrame(() => {
      Object.assign(cam.p, { N: DIYAFRAM[d.n], t: ENSTANTANE[d.t][1], iso: ISO[d.iso], isik: d.isik, tripod: d.tripod, nd: d.nd });
      if(!cam.ciz()){ if(cam.doku['derinlik.webp']) cam.isikYukle(d.isik).then(() => guncelle()); }
      else histogram($('poz-canvas'));
    });
  }
  function notlar(o){
    const N = DIYAFRAM[d.n], t = ENSTANTANE[d.t][1], iso = ISO[d.iso];
    const dof = alanDerinligi(50, N, FOTO_ODAK);
    $('not-n').textContent = N <= 2
      ? `${fStr(N)} çok geniş bir açıklık: bol ışık girer, alan derinliği çok sığdır. Yalnızca model net; arkadaki lambalar ve binalar yumuşak lekelere dönüşür. Net alan ${metre(dof.yakin)} ile ${metre(dof.uzak)} arasında.`
      : N <= 5.6
      ? `${fStr(N)} orta bir açıklık: model net, arka plan hâlâ biraz yumuşak. Net alan ${metre(dof.yakin)} ile ${metre(dof.uzak)} arasında.`
      : `${fStr(N)} küçük bir açıklık: az ışık girer ama sahnenin büyük kısmı nettir. Net alan ${metre(dof.yakin)} ile ${metre(dof.uzak)} arasında.`;
    const titreme = !d.tripod && t > 1 / 75;
    $('not-t').textContent = t <= 1/500
      ? `${ENSTANTANE[d.t][0]} sn çok kısa: bisikletli hareketin ortasında donar. Karşılığında sensöre daha az ışık ulaşır.`
      : t <= 1/60
      ? `${ENSTANTANE[d.t][0]} sn: bisikletli bu sürede ${tr(BISIKLET_HIZ * t * 100, 0)} cm yol alır, hafif bir hareket izi başlar.`
      : `${ENSTANTANE[d.t][0]}${t < 1 ? ' sn' : ''}: deklanşör açıkken bisikletli ${metre(BISIKLET_HIZ * t)} yol alır ve fotoğrafta bir iz olarak kalır.` + (titreme ? ' Makine elde olduğu için bütün kare titremeden bulanıklaştı; tripodu açıp farkı görün.' : (d.tripod ? ' Tripod sayesinde sabit olan her şey net kaldı.' : ''));
    $('not-iso').textContent = iso <= 200
      ? `ISO ${iso}: sensör en temiz hâlinde, gren neredeyse yok. Karşılığında bol ışık ister.`
      : iso <= 1600
      ? `ISO ${iso}: sensör ${iso / 100} kat hassas. Karanlıkta işe yarar, karanlık alanlarda hafif bir gren başlar.`
      : `ISO ${iso}: sensör ${iso / 100} kat hassas. Gece çekmeyi mümkün kılar ama gren belirginleşir, renkler soluklaşır.`;
    $('not-nd').textContent = !d.nd
      ? 'Filtre yok. Gündüz uzun pozlama denerseniz kare beyaza patlar; bir ND filtre takıp yeniden deneyin.'
      : `ND${ND_AD[d.nd]}: objektife giren ışığı ${ND_AD[d.nd]} kat, yani ${d.nd} durak azaltır. Renkleri değiştirmeyen koyu bir cam gibidir.` + (t >= 1
        ? ` Bu sayede gündüz bile ${ENSTANTANE[d.t][0]} pozlayabildiniz: hareket eden her şey uzar, iz bırakır ya da silikleşir.` + (!d.tripod ? ' Bu sürede tripod şart.' : '')
        : ' Enstantaneyi uzatın ya da diyaframı açın: uzun pozlama ya da güneşte geniş diyafram için kullanılır.');
    $('poz-not-genel').textContent = Math.abs(o) < 0.5
      ? 'Üç ayar dengede. Birini bir durak değiştirirseniz, pozlamayı korumak için bir başkasını ters yönde bir durak değiştirmeniz gerekir.'
      : o > 0 ? 'Fotoğraf fazla ışık aldı: açık alanlar beyaza patlıyor. Enstantaneyi kısaltın, diyaframı kısın ya da ISO\'yu düşürün.'
      : 'Fotoğraf az ışık aldı: karanlık alanlarda ayrıntı kayboluyor. Enstantaneyi uzatın, diyaframı açın ya da ISO\'yu yükseltin.';
  }
  inp.iso.addEventListener('input', e => { d.iso = +e.target.value; guncelle(); });
  inp.n.addEventListener('input', e => { d.n = +e.target.value; guncelle(); });
  inp.t.addEventListener('input', e => { d.t = +e.target.value; guncelle(); });
  document.querySelectorAll('[data-nd]').forEach(b => b.addEventListener('click', () => { d.nd = +b.dataset.nd; guncelle(); }));
  document.querySelectorAll('[data-poz-mod]').forEach(b => b.addEventListener('click', () => { d.mod = b.dataset.pozMod; guncelle(); }));
  document.querySelectorAll('[data-isik]').forEach(b => b.addEventListener('click', () => { d.isik = b.dataset.isik; guncelle(); }));
  $('poz-tripod').addEventListener('click', () => { d.tripod = !d.tripod; guncelle(); });
  $('poz-dogru').addEventListener('click', () => {
    const m = d.mod; if(m === 'M'){ d.mod = 'A'; oto(); d.mod = 'M'; } guncelle();
  });
  const hb = $('poz-hist-bilgi'), hi = $('poz-hist-i'), ha = $('poz-hist-ac'), hg = $('poz-hist-govde'), hp = $('poz-patlak-g');
  const histUygula = () => {
    hg.hidden = !HIST.acik; ha.setAttribute('aria-expanded', HIST.acik);
    document.querySelectorAll('[data-hist-mod]').forEach(b => b.setAttribute('aria-pressed', b.dataset.histMod === HIST.mod));
    hp.setAttribute('aria-checked', HIST.patlak);
    histKaydet(); if(cam.doku['derinlik.webp']) histogram($('poz-canvas'));
  };
  ha.addEventListener('click', () => { HIST.acik = !HIST.acik; histUygula(); });
  document.querySelectorAll('[data-hist-mod]').forEach(b => b.addEventListener('click', () => { HIST.mod = b.dataset.histMod; HIST.acik = true; histUygula(); }));
  hp.addEventListener('click', () => { HIST.patlak = !HIST.patlak; histUygula(); });
  document.addEventListener('keydown', e => {
    if((e.key === 'h' || e.key === 'H') && !e.metaKey && !e.ctrlKey && !e.altKey && location.hash.startsWith('#/atolye') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){ HIST.acik = !HIST.acik; histUygula(); }
  });
  const histAc = ac => { hb.hidden = !ac; hi.setAttribute('aria-expanded', ac); if(ac) hb.querySelector('button.btn').focus(); };
  hi.addEventListener('click', () => histAc(hb.hidden));
  $('poz-hist-kapat').addEventListener('click', () => { histAc(false); hi.focus(); });
  hb.addEventListener('keydown', e => { if(e.key === 'Escape'){ histAc(false); hi.focus(); } });
  histUygula();
  // ── Paylaşım kartı: çekilen kare, ayarları ve EFOT imzasıyla (Instagram için 4:5) ──
  $('poz-paylas').addEventListener('click', async () => {
    const b = $('poz-paylas'), eski = b.textContent; b.disabled = true; b.textContent = 'Hazırlanıyor…';
    try{
      const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d'), kare = $('poz-canvas');
      g.fillStyle = '#0b0b0b'; g.fillRect(0, 0, W, H);
      const ph = Math.round(W * kare.height / kare.width);
      g.drawImage(kare, 0, 0, W, ph);
      await document.fonts.ready;
      const yaz = (t, x, y, px, renk, kalin = true) => { g.font = `${kalin ? 700 : 400} ${px}px Adventor, system-ui, sans-serif`; g.fillStyle = renk; g.fillText(t, x, y); };
      const N = DIYAFRAM[d.n], ten = ENSTANTANE[d.t][0] + (ENSTANTANE[d.t][1] >= 1 ? '' : ' sn');
      const o = ofset(), olc = Math.abs(o) < 0.17 ? 'Doğru pozlama' : (o > 0 ? '+' : '−') + tr(Math.abs(o), 1) + ' durak ' + (o > 0 ? 'fazla ışık' : 'az ışık');
      g.fillStyle = '#ffc61e'; g.fillRect(0, ph, W, 10);
      const y0 = ph + 120;
      const ayar = `${fStr(N)}   ${ten}   ISO ${ISO[d.iso]}` + (d.nd ? `   ND${ND_AD[d.nd]}` : '');
      let px = 96; do { g.font = `700 ${px}px Adventor, system-ui, sans-serif`; px -= 4; } while(g.measureText(ayar).width > W - 128 && px > 40);
      yaz(ayar, 64, y0, px + 4, '#f4efe6');
      yaz(ISIK[d.isik].ad + ' · ' + olc + (d.tripod ? ' · tripod' : ''), 64, y0 + 70, 38, '#ffc61e', false);
      const hc = $('poz-hist-c'); if(hc && HIST.acik){ g.fillStyle = 'rgba(244,239,230,.06)'; g.fillRect(64, y0 + 116, W - 128, 190); g.drawImage(hc, 64, y0 + 116, W - 128, 190); yaz('Histogram', 80, y0 + 146, 24, 'rgba(244,239,230,.7)', false); }
      yaz('EFOT Atölye’de çektim', 64, H - 92, 44, '#f4efe6');
      yaz(location.host ? location.host + ' · Atölye' : 'Ege Üniversitesi Fotoğraf Topluluğu', 64, H - 44, 30, 'rgba(244,239,230,.65)', false);
      const logo = await new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = 'images/logo.png'; });
      if(logo){ const lw = 210, lh = lw * logo.height / logo.width; g.filter = 'invert(1)'; g.drawImage(logo, W - 64 - lw, H - 40 - lh, lw, lh); g.filter = 'none'; }
      const blob = await new Promise(ok => c.toBlob(ok, 'image/png'));
      const dosya = new File([blob], 'efot-atolye-' + fStr(N).replace('/', '').replace(',', '-') + '.png', { type: 'image/png' });
      if(navigator.canShare && navigator.canShare({ files: [dosya] })){
        await navigator.share({ files: [dosya], title: 'EFOT Atölye', text: `${fStr(N)} · ${ten} · ISO ${ISO[d.iso]} — EFOT Atölye` });
      } else {
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = dosya.name; document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }
    }catch(e){ if(!e || e.name !== 'AbortError') console.error(e); }
    b.disabled = false; b.textContent = eski;
  });
  // açılışta doğru pozlamadan başla: değişiklikler ölçerde bu noktaya göre okunur
  d.mod = 'A'; oto(); d.mod = 'M';
  new ResizeObserver(() => guncelle()).observe($('poz-canvas'));
  guncelle();
}

// WebGL olmadan lens sahnesi: aynı sokak fotoğrafı derinlik haritasıyla küçük dörtgenlere bölünüp
// yeni kamera konumundan yeniden yansıtılır; model ve bisikletli kendi uzaklıklarında çizilir.
class LensKamera2B {
  constructor(canvas, hazir){
    this.canvas = canvas; this.g = canvas.getContext('2d');
    const v = () => ({ x: 0, y: 0, z: 0, set(a, b, c){ this.x = a; this.y = b; this.z = c; } });
    this.p = { F: 50, N: 4, kamPos: v(), hedef: v() };
    const f50 = 50 / SENSOR_W * LENS.W, zB = LENS.h * f50 / (725 - LENS.ufukY);
    this.bis = { x: ((312 + 555) / 2 - LENS.merkezX) / f50 * zB, z: LENS.kamZ - zB, w: 243 / f50 * zB, h: 262 / f50 * zB };
    this.s = { bisiklet: { userData: { x: this.bis.x } } };
    const img = ad => new Promise((ok, hata) => { const im = new Image(); im.onload = () => ok(im); im.onerror = hata; im.src = FOTO_KOK + ad; });
    Promise.all([img('lens-genis-arka.webp'), img('lens-model.webp'), img('lens-bisiklet.webp'), img('lens-z.png')]).then(([arka, model, bis, z]) => {
      this.arka = arka; this.model = model; this.bisImg = bis;
      const c = document.createElement('canvas'); c.width = z.width; c.height = z.height;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(z, 0, 0);
      const d = g.getImageData(0, 0, z.width, z.height).data; this.zw = z.width; this.zh = z.height;
      this.z = new Float32Array(z.width * z.height); for(let i = 0; i < this.z.length; i++) this.z[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 100;
      this.ok = true; hazir && hazir();
    }).catch(e => console.error(e));
  }
  ciz(){
    if(!this.ok) return null;
    const cv = this.canvas, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.min(1400, Math.round(cv.clientWidth * dpr))), h = Math.max(2, Math.round(w * (cv.clientHeight || cv.clientWidth / 1.5) / cv.clientWidth));
    if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; }
    const { F, N } = this.p, D = this.p.kamPos.z, kh = this.p.kamPos.y || 1.6;
    const fp = F / SENSOR_W * w, cx = w / 2, cy = h / 2;
    const yansit = (X, Y, Z) => { const dz = D - Z; return dz < 0.15 ? null : [cx + fp * X / dz, cy - fp * (Y - kh) / dz, dz]; };
    // arka plan: derinlik ızgarasından dörtgenler, uzaktan yakına
    const bg = this.bg || (this.bg = document.createElement('canvas')); bg.width = w; bg.height = h;
    const b = bg.getContext('2d');
    const gr = b.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#b9c3c9'); gr.addColorStop(0.5, '#8d8a84'); gr.addColorStop(1, '#4d4a45');
    b.fillStyle = gr; b.fillRect(0, 0, w, h);
    const { adim, W, H, f, ufukY, merkezX, h: rh, kamZ } = LENS, ad = 6, nx = Math.ceil(this.zw / ad), ny = Math.ceil(this.zh / ad);
    const nok = new Array((nx + 1) * (ny + 1));
    for(let j = 0; j <= ny; j++) for(let i = 0; i <= nx; i++){
      const gi = Math.min(this.zw - 1, i * ad), gj = Math.min(this.zh - 1, j * ad), zz = Math.min(120, this.z[gj * this.zw + gi]);
      const px = Math.min(W - 1, gi * adim), py = Math.min(H - 1, gj * adim);
      nok[j * (nx + 1) + i] = zz > 0.2 ? { s: [px, py], d: yansit((px - merkezX) / f * zz, rh - (py - ufukY) / f * zz, kamZ - zz) } : null;
    }
    const dort = [];
    for(let j = 0; j < ny; j++) for(let i = 0; i < nx; i++){
      const a = nok[j * (nx + 1) + i], c1 = nok[j * (nx + 1) + i + 1], c2 = nok[(j + 1) * (nx + 1) + i], c3 = nok[(j + 1) * (nx + 1) + i + 1];
      if(!a || !c1 || !c2 || !c3 || !a.d || !c1.d || !c2.d || !c3.d) continue;
      const uz = Math.max(a.d[2], c1.d[2], c2.d[2], c3.d[2]);
      dort.push([uz, a, c1, c2, c3]);
    }
    dort.sort((x, y) => y[0] - x[0]);
    const ucgen = (s0, s1, s2, d0, d1, d2) => {
      const [x0, y0] = s0, [x1, y1] = s1, [x2, y2] = s2, [u0, v0] = d0, [u1, v1] = d1, [u2, v2] = d2;
      const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if(!den) return;
      const A = ((u1 - u0) * (y2 - y0) - (u2 - u0) * (y1 - y0)) / den, C = ((u2 - u0) * (x1 - x0) - (u1 - u0) * (x2 - x0)) / den;
      const B = ((v1 - v0) * (y2 - y0) - (v2 - v0) * (y1 - y0)) / den, Dd = ((v2 - v0) * (x1 - x0) - (v1 - v0) * (x2 - x0)) / den;
      const mx = (u0 + u1 + u2) / 3, my = (v0 + v1 + v2) / 3, gen = p => [p[0] + Math.sign(p[0] - mx) * 0.7, p[1] + Math.sign(p[1] - my) * 0.7];
      const e0 = gen(d0), e1 = gen(d1), e2 = gen(d2);
      b.save(); b.beginPath(); b.moveTo(e0[0], e0[1]); b.lineTo(e1[0], e1[1]); b.lineTo(e2[0], e2[1]); b.closePath(); b.clip();
      b.transform(A, B, C, Dd, u0 - A * x0 - C * y0, v0 - B * x0 - Dd * y0);
      b.drawImage(this.arka, 0, 0); b.restore();
    };
    for(const [, a, c1, c2, c3] of dort){ ucgen(a.s, c1.s, c2.s, a.d, c1.d, c2.d); ucgen(c1.s, c3.s, c2.s, c1.d, c3.d, c2.d); }
    // alan derinliği: odak modelde; arka plan ve bisikletli kendi uzaklıklarına göre bulanık
    const Dmm = D * 1000, coc = m => Math.min(28, (F * F / (N * Math.max(1, Dmm - F))) * Math.abs(m * 1000 - Dmm) / (m * 1000) / SENSOR_W * w / 2);
    const g = this.g; g.clearRect(0, 0, w, h);
    bulanikCiz(g, bg, 0, 0, w, h, coc(D + 12));
    const B2 = this.bis, pb = yansit(B2.x, 0, B2.z);
    if(pb){ const bw = fp * B2.w / pb[2], bh = fp * B2.h / pb[2]; bulanikCiz(g, this.bisImg, pb[0] - bw / 2, pb[1] - bh, bw, bh, coc(D - B2.z)); }
    const pm = yansit(0.05, 0, 0);
    if(pm){ const mh = fp * 1.66 / pm[2], mw = mh * 323 / 964; g.drawImage(this.model, pm[0] - mw / 2, pm[1] - mh, mw, mh); }
    return true;
  }
}
// Tuval filtresi yoksa bulanıklık küçültüp büyüterek yapılır
function bulanikCiz(g, kaynak, x, y, w, h, r){
  if(r < 0.6){ g.drawImage(kaynak, x, y, w, h); return; }
  if(FILTRE_VAR){ g.filter = `blur(${r.toFixed(1)}px)`; g.drawImage(kaynak, x, y, w, h); g.filter = 'none'; return; }
  const o = Math.max(0.05, 1 / (1 + r * 0.8)), t = bulanikCiz.t || (bulanikCiz.t = document.createElement('canvas'));
  t.width = Math.max(2, Math.round(w * o)); t.height = Math.max(2, Math.round(h * o));
  const tg = t.getContext('2d'); tg.clearRect(0, 0, t.width, t.height); tg.drawImage(kaynak, 0, 0, t.width, t.height);
  g.imageSmoothingEnabled = true; g.drawImage(t, x, y, w, h);
}
// ── 2. Lens ve mesafe ────────────────────────────────────────
function lensBolumu(){
  let cam;
  try{ if(!webglVar()) throw new Error('webgl2 yok'); cam = new SanalKamera($('lens-canvas'), () => fotoSahneKur(() => guncelle('boyut'))); }
  catch(e){ console.warn('Lens 2B görünümde', e); cam = new LensKamera2B($('lens-canvas'), () => guncelle('boyut')); $('lens-canvas').insertAdjacentHTML('afterend', '<p class="lab-basit-not" title="Gizlemek için dokunun">Basit görünüm: bu tarayıcıda WebGL kapalı, perspektif ve netlik yaklaşık.</p>'); }
  const ODAK = [16, 24, 35, 50, 85, 135, 200];
  const d = { F: 50, D: 5, n: 1, sabit: true, oran: 5 / 50 };
  const Fmin = 16, Fmax = 200, Dmin = 0.8, Dmax = 25;
  // kameranın gidebileceği en uzak nokta: fotoğrafın kapsadığı alanın dışına çıkmasın
  const dSinir = F => Math.min(Dmax, 2.8 + 1.6 * 2 * F / SENSOR_H);
  const logS = (v, a, b) => Math.round(Math.log(v / a) / Math.log(b / a) * 1000);
  const logV = (s, a, b) => a * Math.pow(b / a, s / 1000);
  let bekle = 0;
  function guncelle(kaynak){
    if(d.sabit){
      if(kaynak === 'F') d.D = Math.min(Dmax, Math.max(Dmin, d.F * d.oran));
      else if(kaynak === 'D') d.F = Math.min(Fmax, Math.max(Fmin, d.D / d.oran));
    }
    d.D = Math.min(d.D, dSinir(d.F));
    if(kaynak !== 'oran' && !d.sabit) d.oran = d.D / d.F;
    $('lens-f').value = logS(d.F, Fmin, Fmax); $('lens-d').value = logS(d.D, Dmin, Dmax); $('lens-n').value = d.n;
    $('lens-f-v').textContent = Math.round(d.F) + ' mm';
    $('lens-d-v').textContent = metre(d.D);
    $('lens-n-v').textContent = fStr(DIYAFRAM[d.n]);
    $('lens-sabit').setAttribute('aria-checked', d.sabit);
    document.querySelectorAll('[data-odak]').forEach(b => b.setAttribute('aria-pressed', Math.abs(+b.dataset.odak - d.F) < 0.6));
    const N = DIYAFRAM[d.n], dof = alanDerinligi(d.F, N, d.D);
    const yatay = 2 * Math.atan(SENSOR_W / (2 * d.F)) * 180 / Math.PI;
    $('lens-aci').textContent = tr(yatay, 0) + '°';
    $('lens-yakin').textContent = metre(dof.yakin);
    $('lens-uzak').textContent = metre(dof.uzak);
    $('lens-toplam').textContent = isFinite(dof.toplam) ? metre(dof.toplam) : 'sonsuza kadar';
    sema(dof, yatay);
    lensNot(dof, yatay);
    cancelAnimationFrame(bekle);
    bekle = requestAnimationFrame(() => {
      Object.assign(cam.p, { F: d.F, N, t: 1/500, iso: 100, isik: 'gunes', tripod: true, otomatikPoz: true, bisikletX: cam.s.bisiklet.userData.x });
      cam.p.kamPos.set(0, 1.6, d.D); cam.p.hedef.set(0, 1.6, d.D - 10);
      cam.ciz();
    });
  }
  function lensNot(dof, yatay){
    const F = d.F;
    let t = F <= 24 ? `${Math.round(F)} mm geniş açı: ${tr(yatay, 0)}° genişliğinde bir sahne görür. Arkadaki lambalar ve binalar küçülüp uzaklaşır, aralarındaki mesafe olduğundan büyük görünür. Yakından çekerseniz yüz ve beden orantısızlaşır.`
      : F <= 60 ? `${Math.round(F)} mm, insan gözünün gördüğüne yakın bir perspektif verir. Model ile arka plan arasındaki oran doğal görünür.`
      : `${Math.round(F)} mm tele: yalnızca ${tr(yatay, 0)}°'lik dar bir dilimi görür. Arka plan büyür ve modele yaklaşır; lambalar art arda bindirilmiş gibi sıkışır.`;
    t += d.sabit ? ' "Konuyu aynı boyda tut" açık: model kadrajda aynı büyüklükte kalıyor, değişen yalnızca arka planın ölçeği. Sıkışma etkisini böyle görürsünüz.' : '';
    $('lens-not').textContent = t;
    $('lens-not-dof').textContent = isFinite(dof.uzak)
      ? `${fStr(DIYAFRAM[d.n])} ile ${metre(d.D)} uzaklıktaki modele odaklandığınızda ${metre(dof.yakin)} ile ${metre(dof.uzak)} arası net. Yaklaştıkça ya da odak uzaklığı arttıkça bu aralık daralır.`
      : `${fStr(DIYAFRAM[d.n])} ile ${metre(d.D)} uzaklığa odaklandığınızda ${metre(dof.yakin)} ötesindeki her şey net: hiperfokal mesafeyi (${metre(dof.H)}) geçtiniz.`;
  }
  // kuşbakışı şema: kamera, görüş açısı, model, net alan, lambalar
  function sema(dof, yatay){
    const svg = $('lens-sema'), W = 360, H = 520, alt = H - 34, ust = 40;
    const Dust = 90, y = m => alt - (Math.log(1 + m) / Math.log(1 + Dust)) * (alt - ust);
    const yari = Math.tan(yatay * Math.PI / 360);
    const kx = W / 2;
    let s = '';
    // net alan bandı
    const yy = y(dof.yakin), yu = isFinite(dof.uzak) ? y(Math.min(dof.uzak, Dust)) : ust - 10;
    s += `<rect x="0" y="${yu}" width="${W}" height="${Math.max(2, yy - yu)}" fill="var(--yellow)" opacity=".16"/>`;
    // görüş açısı kaması
    const aci = Math.atan(yari), L = 1000;
    s += `<path d="M${kx},${alt} L${kx - Math.sin(aci) * L},${alt - Math.cos(aci) * L} L${kx + Math.sin(aci) * L},${alt - Math.cos(aci) * L} Z" fill="var(--light)" opacity=".07"/>`;
    // uzaklık ölçeği
    [1, 2, 5, 10, 20, 50].forEach(m => { s += `<text x="8" y="${y(m) + 4}" font-size="11" fill="var(--light-soft)">${m} m</text><rect x="44" y="${y(m)}" width="${W - 52}" height="1" fill="var(--light-soft)" opacity=".18"/>`; });
    // lambalar (modelin arkasında 8 m arayla) — kamerayla model arasındaki uzaklığa eklenir
    for(let z = -2; z > -90; z -= 8){ const m = d.D - z; if(m > 0.3 && m < Dust) s += `<circle cx="${kx - 46}" cy="${y(m)}" r="3" fill="var(--light-soft)"/><circle cx="${kx + 46}" cy="${y(m)}" r="3" fill="var(--light-soft)"/>`; }
    // model
    s += `<circle cx="${kx}" cy="${y(d.D)}" r="7" fill="var(--yellow)"/><text x="${kx + 12}" y="${y(d.D) - 8}" font-size="12" font-weight="700" fill="var(--light)">Model</text>`;
    // kamera
    s += `<rect x="${kx - 14}" y="${alt}" width="28" height="16" rx="3" fill="var(--light)"/><circle cx="${kx}" cy="${alt + 8}" r="5" fill="var(--ground)"/>`;
    s += `<text x="${W - 8}" y="${(yy + yu) / 2 + 4}" font-size="11" text-anchor="end" fill="var(--yellow)">net alan</text>`;
    svg.innerHTML = s;
  }
  $('lens-f').min = 0; $('lens-f').max = 1000; $('lens-d').min = 0; $('lens-d').max = 1000; $('lens-n').max = DIYAFRAM.length - 1;
  $('lens-f').addEventListener('input', e => { d.F = logV(+e.target.value, Fmin, Fmax); guncelle('F'); });
  $('lens-d').addEventListener('input', e => { d.D = logV(+e.target.value, Dmin, Dmax); guncelle('D'); });
  $('lens-n').addEventListener('input', e => { d.n = +e.target.value; guncelle('n'); });
  document.querySelectorAll('[data-odak]').forEach(b => b.addEventListener('click', () => { d.F = +b.dataset.odak; guncelle('F'); }));
  $('lens-sabit').addEventListener('click', () => { d.sabit = !d.sabit; if(d.sabit) d.oran = d.D / d.F; guncelle('oran'); });
  new ResizeObserver(() => guncelle('boyut')).observe($('lens-canvas'));
  guncelle('ilk');
}

document.addEventListener('click', e => { const n = e.target.closest('.lab-basit-not'); if(n) n.remove(); });
let basladi = false;
export function baslat(){
  if(basladi) return; basladi = true;
  try{ pozlamaBolumu(); }catch(e){ console.error(e); }
  const lensYok = () => { const f = $('lens-canvas') && $('lens-canvas').closest('.lab-view'); if(f) f.innerHTML = '<p class="empty-note">Bu bölümün üç boyutlu sahnesi bu tarayıcıda açılamadı, çünkü WebGL kapalı. iPhone\'da Kilitleme Modu açıksa Safari WebGL\'i kapatır; bilgisayarda donanım hızlandırmasının açık olduğundan emin olun.</p>'; };
  try{ lensBolumu(); }catch(e){ console.error(e); lensYok(); }
}
