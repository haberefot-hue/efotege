// ─────────────────────────────────────────────────────────────
// EFOT Atölye — Stüdyo
// Sonsuz fon önünde gerçek ürün modelleri; ışıklar gerçek boyutlu alan ışıklarıdır.
// Görüntü ışın izleme (path tracing) ile çizilir: gölgeler, yansımalar, reflektörden
// seken ışık ve alan derinliği fiziksel olarak hesaplanır. Ölçüler metredir.
// Atölye açılınca index.html yükler: import('./studyo.js').then(m => m.baslat())
// ─────────────────────────────────────────────────────────────
import * as THREE from './vendor/three.module.min.js';
import { ACILAR, FONLAR, TUR, URUNLER, isikMi, kelvinRenk } from './studyo-katalog.js';
import { Plan } from './studyo-plan.js';
// kütüphaneler olduğu gibi (resmî dağıtım dosyaları); yollar index.html'deki içe aktarma haritasında
import { WebGLPathTracer, PhysicalCamera, PhysicalSpotLight, ShapedAreaLight } from 'three-gpu-pathtracer';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';

const $ = id => document.getElementById(id);
const DAR = matchMedia('(max-width:820px)');
const ZAYIF = DAR.matches || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
const HEDEF_ORNEK = ZAYIF ? 160 : 400;           // bu kadar örnekten sonra görüntü "hazır" sayılır
const ESIK_ORNEK = ZAYIF ? 8 : 14;               // ışın izlenen kare bu kadar örnekten sonra önizlemenin yerini alır
const GECIS_MS = 450;                            // önizlemeden ışın izlenmiş kareye geçiş süresi

// Gösterim: ışın izlenen kare gürültüsü temizlenerek bekleyen önizlemenin üstüne yavaşça biner.
// Gürültü giderme: glslSmartDeNoise, © 2018-2019 Michele Morrone (BrutPitt), BSD 2-Clause.
const GOSTER_FRAG = `
uniform sampler2D yeni; uniform sampler2D eski;
uniform float karisim; uniform float sigma; uniform float esik;
varying vec2 vUv;
#define INV_SQRT_OF_2PI 0.39894228040143267793994605993439
#define INV_PI 0.31830988618379067153776752674503
vec4 smartDeNoise(sampler2D tex, vec2 uv, float sigma, float kSigma, float threshold){
  float radius = round(kSigma * sigma), radQ = radius * radius;
  float invSigmaQx2 = 0.5 / (sigma * sigma), invSigmaQx2PI = INV_PI * invSigmaQx2;
  float invThresholdSqx2 = 0.5 / (threshold * threshold), invThresholdSqrt2PI = INV_SQRT_OF_2PI / threshold;
  vec2 size = vec2(textureSize(tex, 0)); vec2 d;
  // tek tek sapan pikseller (ateş böceği ve kara nokta) komşularının aralığına çekilir
  vec4 centrPx = texture2D(tex, uv), mn = vec4(1e5), mx = vec4(-1e5);
  for(int i = -1; i <= 1; i++) for(int j = -1; j <= 1; j++){ if(i == 0 && j == 0) continue; vec4 k = texture2D(tex, uv + vec2(i, j) / size); mn = min(mn, k); mx = max(mx, k); }
  centrPx = clamp(centrPx, mn, mx);
  float zBuff = 0.0; vec4 aBuff = vec4(0.0);
  for(d.x = -radius; d.x <= radius; d.x++){
    float pt = sqrt(radQ - d.x * d.x);
    for(d.y = -pt; d.y <= pt; d.y++){
      float blurFactor = exp(-dot(d, d) * invSigmaQx2) * invSigmaQx2PI;
      vec4 walkPx = (d.x == 0.0 && d.y == 0.0) ? centrPx : texture2D(tex, uv + d / size);
      // parlaklığı sıkıştırarak karşılaştır: aydınlık yerlerde de gürültü temizlensin, kenarlar korunsun
      vec3 dC = walkPx.rgb / (1.0 + walkPx.rgb) - centrPx.rgb / (1.0 + centrPx.rgb);
      float deltaFactor = exp(-dot(dC, dC) * invThresholdSqx2) * invThresholdSqrt2PI * blurFactor;
      zBuff += deltaFactor; aBuff += deltaFactor * walkPx;
    }
  }
  return aBuff / zBuff;
}
void main(){
  vec3 e = texture2D(eski, vUv).rgb, y = e;
  if(karisim > 0.0) y = sigma > 0.35 ? smartDeNoise(yeni, vUv, sigma, 2.0, esik).rgb : texture2D(yeni, vUv).rgb;
  gl_FragColor = vec4(mix(e, y, karisim), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// ── Sonsuz fon: zemin + kavis + duvar tek parça ──────────────
function sonsuzFon(gen = 4, on = 2.2, r = 0.7, yuk = 2.6){
  const prof = [], N = 28;
  for(let i = 0; i <= 12; i++) prof.push([on - (on * i / 12), 0]);
  for(let i = 1; i <= N; i++){ const a = (i / N) * Math.PI / 2; prof.push([-Math.sin(a) * r, r - Math.cos(a) * r]); }
  for(let i = 1; i <= 8; i++) prof.push([-r, r + (yuk - r) * i / 8]);
  const X = 16, pos = [], idx = [];
  for(let i = 0; i < prof.length; i++) for(let j = 0; j <= X; j++) pos.push(-gen / 2 + gen * j / X, prof[i][1], prof[i][0]);
  for(let i = 0; i < prof.length - 1; i++) for(let j = 0; j < X; j++){ const a = i * (X + 1) + j, b = a + X + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// ── Model yükleme ────────────────────────────────────────────
// .glb dosyaları GLTFLoader ile (gerektiğinde yüklenir); .json dosyaları three.js'in kendi sahne biçimidir
// (önizleme sayfası bunları kullanır, çünkü GLTFLoader orada açılamıyor).
let gltfYukleyici;
async function modelYukle(dosya){
  const url = dosya.startsWith('/') ? dosya : new URL('models/' + dosya, document.baseURI).href;
  if(dosya.endsWith('.json')){
    const veri = await (await fetch(url)).json();
    // doku adresleri JSON'un yerine göre değil, sayfaya göre çözülsün
    (veri.images || []).forEach(im => { if(typeof im.url === 'string' && !im.url.startsWith('data:')) im.url = new URL(im.url, document.baseURI).href; });
    const sahne = await new THREE.ObjectLoader().parseAsync(veri);
    return { scene: sahne };
  }
  if(!gltfYukleyici){
    const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
    gltfYukleyici = new GLTFLoader();
  }
  return gltfYukleyici.loadAsync(url);
}





// ── Sahne ve çizim ───────────────────────────────────────────
class Studyo {
  constructor(kap){
    this.kap = kap;
    const canvas = this.canvas = document.createElement('canvas');
    canvas.className = 'sx-tuval';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Sanal stüdyo görüntüsü');
    kap.prepend(canvas);
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NeutralToneMapping;
    r.setPixelRatio(Math.min(devicePixelRatio || 1, ZAYIF ? 1 : 1.5));
    RectAreaLightUniformsLib.init();

    const s = this.sahne = new THREE.Scene();
    s.background = new THREE.Color(0x050505);
    this.fon = new THREE.Mesh(sonsuzFon(), new THREE.MeshStandardMaterial({ color: 0xa9a7a3, roughness: 0.96 }));
    this.fon.position.z = -0.9; s.add(this.fon);

    this.kam = new PhysicalCamera(40, 1.5, 0.02, 30);
    this.kam.apertureBlades = 7;
    this.ayar = { lens: 50, aci: 'hafif', f: 8 };

    this.nesne = new Map();
    this.modeller = new Map();

    // ışın izleyici: desteklemeyen cihazda düz çizime düşer
    try{
      const pt = this.pt = new WebGLPathTracer(r);
      this.parca = ZAYIF ? 4 : 3;                     // kare kaç parçada çizilir: yük ölçülerek ayarlanır
      pt.tiles.set(this.parca, this.parca);
      pt.renderScale = ZAYIF ? 0.6 : 0.8;
      pt.renderToCanvas = false;                     // ekrana çizimi gösterim katmanı yapar
      pt.renderDelay = 0;
      pt.bounces = 5; pt.transmissiveBounces = 6; pt.filterGlossyFactor = 0.35;
    } catch(e){ console.warn('Işın izleme kapalı:', e); this.pt = null; }

    // ekranda görünmüyorsa hesaplama durur
    this.gorunur = true;
    this.io = new IntersectionObserver(es => { this.gorunur = es.some(x => x.isIntersecting); if(!this.gorunur) this.gorunduZaman = 0; }, { rootMargin: '100px' });
    this.io.observe(kap);
    // gösterim katmanı: bekleyen önizleme (eski) + gürültüsü temizlenen ışın izlenmiş kare (yeni)
    this.eskiRT = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType });
    this.bos = new THREE.DataTexture(new Uint8Array(4), 1, 1); this.bos.needsUpdate = true;
    this.gosterMat = new THREE.ShaderMaterial({
      uniforms: { yeni: { value: this.bos }, eski: { value: this.eskiRT.texture }, karisim: { value: 0 }, sigma: { value: 4 }, esik: { value: 0.12 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: GOSTER_FRAG, depthTest: false, depthWrite: false
    });
    this.ekran = new THREE.Scene(); this.ekranKam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.gosterMat); q.frustumCulled = false; this.ekran.add(q);
    this.karisim = 0;

    this.ro = new ResizeObserver(() => this.boyut());
    this.ro.observe(kap);
    this.boyut();
    this.dongu = this.dongu.bind(this);
    requestAnimationFrame(this.dongu);
  }

  // ── Ürün ──
  async urunSec(k){
    this.urunK = k;
    const u = URUNLER.find(x => x.k === k) || URUNLER[0];
    this.kap.classList.add('sx-yukleniyor');
    let m = this.modeller.get(u.k);
    if(!m){
      const g = await modelYukle(u.dosya);
      m = new THREE.Group(); const ic = g.scene; m.add(ic);
      // ölçek ve yerleşim: alt yüzey zemine, merkez orijine
      if(u.sol != null){
        ic.updateMatrixWorld(true);
        const at = [], bol = [];
        ic.traverse(o => { if(!o.isMesh) return; const b = new THREE.Box3().setFromObject(o); if(b.max.x < u.sol) at.push(o); else if(b.min.x < u.sol) bol.push(o); });
        at.forEach(o => o.parent.remove(o));
        // iki demeti tek ağda birleştiren modellerde sol taraftaki üçgenler ayıklanır
        bol.forEach(o => {
          const g = o.geometry, p = g.attributes.position, v = new THREE.Vector3();
          const sx = i => v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).x;
          const ix = g.index ? g.index.array : Array.from({ length: p.count }, (_, i) => i), kal = [];
          for(let i = 0; i < ix.length; i += 3) if((sx(ix[i]) + sx(ix[i + 1]) + sx(ix[i + 2])) / 3 >= u.sol) kal.push(ix[i], ix[i + 1], ix[i + 2]);
          g.setIndex(kal);
          o.geometry = g.toNonIndexed(); g.dispose();     // ayıklanan köşeler kutuya girmesin
        });
      }
      let kutu = new THREE.Box3().setFromObject(ic), ol = kutu.getSize(new THREE.Vector3());
      if(u.boy) ic.scale.multiplyScalar(u.boy / ol.y);
      kutu = new THREE.Box3().setFromObject(ic); const mrk = kutu.getCenter(new THREE.Vector3());
      ic.position.sub(new THREE.Vector3(mrk.x, kutu.min.y, mrk.z));
      m.rotation.y = u.don;
      ic.traverse(o => { if(o.isMesh){ o.castShadow = o.receiveShadow = true; } });
      this.modeller.set(u.k, m);
    }
    if(this.urunK !== k) return;              // bu arada başka ürün seçildiyse
    if(this.urun) this.sahne.remove(this.urun);
    this.urun = m; this.sahne.add(m);
    m.updateMatrixWorld(true);
    const kutu = new THREE.Box3().setFromObject(m);
    this.kure = kutu.getBoundingSphere(new THREE.Sphere());
    this.kutu = kutu;
    this.urunYuk = kutu.max.y;
    this.kap.classList.remove('sx-yukleniyor');
    this.kameraKur(false);
    this.sahneYenile();
    this.olay?.('urun');
  }

  // ── Kamera ──
  kameraKur(yenile = true){
    if(!this.kure) return;
    const k = this.kam, a = this.ayar;
    k.fov = 2 * Math.atan(12 / a.lens) * 180 / Math.PI;   // tam kare (36×24 mm) gövdede dikey görüş açısı
    const c = this.kutu.getCenter(new THREE.Vector3());
    const el = (ACILAR.find(x => x.k === a.aci) || ACILAR[1]).d * Math.PI / 180;
    const yon = 0.22;                                // ürüne hafif sağdan bakar
    const yonV = new THREE.Vector3(Math.sin(yon) * Math.cos(el), Math.sin(el), Math.cos(yon) * Math.cos(el));
    k.up.set(0, 1, 0);
    if(el > 1.4) k.up.set(-Math.sin(yon), 0, -Math.cos(yon));
    // kadraj: ürünün kutusu karenin ~%72'sini kaplayana kadar kamera yaklaşır (ikiye bölerek arama)
    const tV = Math.tan(k.fov * Math.PI / 360), tH = tV * k.aspect, DOL = 0.72;
    const koseler = []; for(let i = 0; i < 8; i++) koseler.push(new THREE.Vector3(i & 1 ? this.kutu.max.x : this.kutu.min.x, i & 2 ? this.kutu.max.y : this.kutu.min.y, i & 4 ? this.kutu.max.z : this.kutu.min.z));
    const sigar = d => {
      k.position.copy(c).addScaledVector(yonV, d); k.lookAt(c); k.updateMatrixWorld(true);
      const ters = k.matrixWorldInverse.copy(k.matrixWorld).invert();
      return koseler.every(p => { const q = p.clone().applyMatrix4(ters); const z = -q.z; return z > 0.02 && Math.abs(q.x) <= z * tH * DOL && Math.abs(q.y) <= z * tV * DOL; });
    };
    let lo = 0.05, hi = 12;
    for(let i = 0; i < 30; i++){ const m = (lo + hi) / 2; if(sigar(m)) hi = m; else lo = m; }
    const d = hi;
    k.position.copy(c).addScaledVector(yonV, d); k.lookAt(c);
    k.focusDistance = d;
    k.fStop = a.f;
    k.updateProjectionMatrix();
    this.kamUzak = d;
    // pozlama sabit: diyafram değişince flaş gücü de aynı oranda ayarlanmış sayılır, yalnızca alan derinliği değişir
    this.renderer.toneMappingExposure = 0.9;
    if(yenile && this.pt){ this.pt.updateCamera(); }
    this.ornekSifirla();
  }

  // ── Fon ──
  fonSec(k){
    const f = FONLAR.find(x => x.k === k) || FONLAR[0];
    this.fon.material.color.setHex(f.renk);
    this.fonK = f.k;
    this.malzemeKirli = true;
    this.ornekSifirla();
  }

  // ── Işıklar ve yansıtıcılar ──
  esya(e){
    const t = TUR[e.tur];
    let n = this.nesne.get(e.id);
    if(n && n.tur !== e.tur){ this.sil(e.id, true); n = null; }
    if(!n){
      n = { tur: e.tur, grup: new THREE.Group() };
      if(isikMi(e.tur)){
        if(t.spot){
          const L = n.isik = new PhysicalSpotLight(0xffffff, 1, 0, t.aci, 0.25, 2);
          L.radius = 0.04;
          n.grup.add(L, L.target);
        } else {
          const L = n.isik = new ShapedAreaLight(0xffffff, 1, t.en, t.boy);
          L.isCircular = !!t.yuvarlak;
          L.rotation.y = Math.PI;                 // ışık yüzü ürüne baksın
          n.grup.add(L);
          // ışığın gövdesi çizilmez: ışık taşımak sahnenin geometrisini değiştirmez, yalnızca ışık listesini
        }
      } else {
        n.isik = null;
        const pano = new THREE.Mesh(new THREE.PlaneGeometry(t.en, t.boy), new THREE.MeshStandardMaterial({ color: t.renk, roughness: t.purus, metalness: t.metal || 0, side: THREE.DoubleSide }));
        n.grup.add(pano);
      }
      this.sahne.add(n.grup);
      this.nesne.set(e.id, n);
    }
    // yerleşim: her eşya ürünün ortasına bakar
    const hedef = new THREE.Vector3(0, (this.urunYuk || 0.2) * 0.45, 0);
    n.grup.position.set(e.x, e.yuk, e.z);
    n.grup.lookAt(hedef);
    if(n.isik){
      const L = n.isik;
      const parlak = t.parlak * Math.pow(2, e.guc - 4) * (this.isikOlcek || 1);
      L.intensity = parlak;
      L.color.copy(kelvinRenk(e.renk || 5600));
      if(t.spot){ L.position.set(0, 0, 0); L.target.position.set(0, 0, 1); L.angle = t.aci; }
    }
    n.grup.updateMatrixWorld(true);
    if(n.isik) this.isikYenile(); else this.tasimaYenile();
  }
  sil(id, sessiz){
    const n = this.nesne.get(id); if(!n) return;
    this.sahne.remove(n.grup);
    n.grup.traverse(o => { if(o.isMesh){ o.geometry.dispose(); o.material.dispose(); } });
    this.nesne.delete(id);
    if(!sessiz){ if(n.isik) this.isikYenile(); else this.sahneYenile(); }
  }

  // ışık değişince yalnızca ışık listesi güncellenir; yansıtıcı ya da gövde değişince sahne yeniden kurulur
  // üç tür değişiklik: ışık (ucuz), yansıtıcı taşıma (geometri ağacı yerinde güncellenir), sahne (baştan kurulum)
  isikYenile(){ this.isikKirli = true; this.ornekSifirla(); }
  tasimaYenile(){ this.tasimaKirli = true; this.ornekSifirla(); }
  sahneYenile(){ this.geometriKirli = true; this.ornekSifirla(); }
  // her değişiklikte önizleme anında güncellenir; ışın izleme bırakıldığı yerden yeniden başlar
  ornekSifirla(){ this.kirli = true; this.bitti = false; this.canliZaman = performance.now(); }

  boyut(){
    const w = this.kap.clientWidth, h = this.kap.clientHeight;
    if(!w || !h) return;
    this.renderer.setSize(w, h, false);
    const b = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    this.eskiRT.setSize(b.x, b.y);
    this.kam.aspect = w / h;
    this.kameraKur(false);
    if(this.pt && this.hazir) this.pt.updateCamera();
    this.ornekSifirla();
  }

  // önizleme: ışıkların anlık hâli (gölgesiz hızlı çizim); ışın izleme gelene kadar ekranda bekler
  onizle(hedef){
    const r = this.renderer;
    this.golgeKur();
    this.golge.visible = true; this.dolgu.visible = true;
    r.setRenderTarget(hedef || null); r.render(this.sahne, this.kam); r.setRenderTarget(null);
    this.golge.visible = false; this.dolgu.visible = false;
  }
  // yalnızca önizlemede: ürünün altına yumuşak bir temas gölgesi
  golgeKur(){
    if(!this.golge){
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 6, 64, 64, 64);
      gr.addColorStop(0, 'rgba(0,0,0,.62)'); gr.addColorStop(0.5, 'rgba(0,0,0,.26)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      this.golge = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
      this.golge.rotation.x = -Math.PI / 2; this.golge.visible = false;
    }
    // önizleme ışın izlemedeki sekmeleri hesaplamaz: fondan ve zeminden gelen dolguyu yaklaşık verir
    if(!this.dolgu){ this.dolgu = new THREE.HemisphereLight(0xffffff, 0xffffff, 0.5); this.dolgu.visible = false; }
    const f = this.fon.material.color, l = 0.2126 * f.r + 0.7152 * f.g + 0.0722 * f.b;
    this.dolgu.intensity = 0.15 + 0.9 * l;
    this.dolgu.color.copy(f); this.dolgu.groundColor.copy(f);
    if(this.golge.parent !== this.sahne) this.sahne.add(this.golge);
    if(this.dolgu.parent !== this.sahne) this.sahne.add(this.dolgu);
    if(this.kutu){
      const o = this.kutu.getSize(new THREE.Vector3()), m = this.kutu.getCenter(new THREE.Vector3());
      this.golge.scale.set(o.x * 1.5, o.z * 1.5, 1); this.golge.position.set(m.x, 0.001, m.z);
    }
  }
  goster(){
    const u = this.gosterMat.uniforms, n = this.pt.samples;
    u.yeni.value = this.karisim > 0 ? this.pt.target.texture : this.bos;
    u.karisim.value = this.karisim;
    // az örnekte güçlü, örnek arttıkça hafifleyen gürültü giderme
    u.sigma.value = n < 1 ? 0 : Math.max(0, 5 * Math.sqrt(ESIK_ORNEK / n) - 0.6);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.ekran, this.ekranKam);
  }

  dongu(){
    requestAnimationFrame(this.dongu);
    if(!this.urun || document.hidden || !this.gorunur) return;
    const pt = this.pt, simdi = performance.now();
    // ışın izleme yoksa ya da kullanıcı o an bir şeyi oynatıyorsa: canlı önizleme
    if(this.gorunur && !this.gorunduZaman) this.gorunduZaman = simdi;
    const canli = simdi - (this.canliZaman || 0) < 140 || simdi - (this.gorunduZaman || simdi) < 700;
    if(!pt || canli || !this.ilkCizim){
      this.onizle();
      this.ilkCizim = true; this.canliVardi = !!pt;
      this.karisim = 0; this.gecisBas = null;
      this.durum = pt ? 'onizleme' : 'basit';
      this.sayac(); return;
    }
    if(this.canliVardi){
      // etkileşim bitti: son önizleme bekleyen kare olur
      this.canliVardi = false;
      this.onizle(this.eskiRT);
    }
    if(this.kirli){
      this.kirli = false;
      // ışık taşınınca yalnızca ışık listesi güncellenir (ucuz); gövdeler ve yansıtıcılar için sahne (BVH) yeniden kurulur
      if(this.golge) this.sahne.remove(this.golge);
      if(this.dolgu) this.sahne.remove(this.dolgu);
      try{
        if(this.geometriKirli || !this.hazir){
          this.geometriKirli = this.tasimaKirli = this.isikKirli = this.malzemeKirli = false;
          pt.setScene(this.sahne, this.kam); this.hazir = true;
        } else {
          if(this.tasimaKirli){
            // aynı nesneler, yeni konumlar: geometri ağacı yerinde düzeltilir, dokular yeniden yüklenmez
            this.tasimaKirli = false;
            this.sahne.updateMatrixWorld(true);
            const g = pt._generator.generate(), m = pt._pathTracer.material;
            if(g.bvhChanged){
              m.bvh.updateFrom(g.bvh);
              m.attributesArray.updateFrom(g.geometry.attributes.normal, g.geometry.attributes.tangent, g.geometry.attributes.uv, g.geometry.attributes.color);
              m.materialIndexAttribute.updateFrom(g.geometry.attributes.materialIndex);
            }
          }
          if(this.isikKirli){ this.isikKirli = false; pt.updateLights(); }
          if(this.malzemeKirli){ this.malzemeKirli = false; pt.updateMaterials(); }
        }
      } catch(e){ console.warn('Işın izleme kapandı:', e); this.pt = null; return; }
      pt.reset(); this.karisim = 0; this.gecisBas = null;
    }
    if(!this.hazir) return;
    if(pt.samples < HEDEF_ORNEK){ pt.renderSample(); this.bitti = false; this.yukOlc(simdi); }
    else if(this.bitti && this.karisim >= 1 && !this.indirIste && !this.histoIste){ return; }   // kare tamam: ekran kartı dinlenir
    else this.bitti = true;
    // geçiş: yeterli örnek birikince ışın izlenmiş kare önizlemenin üstüne biner
    if(pt.samples >= ESIK_ORNEK){
      if(this.gecisBas == null) this.gecisBas = simdi;
      const t = Math.min(1, (simdi - this.gecisBas) / GECIS_MS);
      this.karisim = t * t * (3 - 2 * t);
    }
    this.durum = this.karisim < 1 ? 'hesap' : pt.samples >= HEDEF_ORNEK ? 'hazir' : 'netlesiyor';
    this.goster();
    this.sayac();
    if(this.indirIste && this.karisim >= 1){ this.indirIste = false; this.indirYap(); }
  }
  // ekran kartı yükü: kareler arası süre uzarsa kare daha çok parçaya bölünür (sayfa takılmaz),
  // kısaysa parça sayısı azalır (görüntü daha hızlı netleşir)
  yukOlc(simdi){
    const ara = simdi - (this.sonKare || simdi); this.sonKare = simdi;
    if(!ara || ara > 1000) return;
    this.araOrt = this.araOrt ? this.araOrt * 0.85 + ara * 0.15 : ara;
    const pt = this.pt, enCok = 8, enAz = ZAYIF ? 3 : 2;
    if(this.araOrt > 45 && this.parca < enCok){ this.parca++; pt.tiles.set(this.parca, this.parca); this.araOrt = 30; }
    else if(this.araOrt < 20 && this.parca > enAz){ this.parca--; pt.tiles.set(this.parca, this.parca); this.araOrt = 30; }
  }
  sayac(){
    this.kare = (this.kare || 0) + 1;
    if(this.kare % 10 === 0 || this.bitti || this.histoIste){ this.histogram(); this.histoIste = false; }
    this.durumYaz();
  }
  ornekSay(){ return this.pt && this.hazir ? Math.floor(this.pt.samples) : 0; }
  durumYaz(){
    const el = $('sx-durum'); if(!el) return;
    const n = this.ornekSay(), d = this.durum;
    const yuzde = d === 'onizleme' ? 0 : d === 'hesap' ? Math.round(Math.min(1, n / ESIK_ORNEK) * 25) : Math.min(100, Math.round(25 + n / HEDEF_ORNEK * 75));
    const metin = d === 'basit' ? 'Basit önizleme' : d === 'onizleme' ? 'Önizleme' : d === 'hesap' ? 'Işık hesaplanıyor' : d === 'hazir' ? 'Hazır' : 'Netleşiyor · %' + yuzde;
    if(el.textContent !== metin){ el.textContent = metin; el.closest('.sx-serit')?.style.setProperty('--ilerleme', yuzde + '%'); }
  }
  // histogram: o anki kareden parlaklık dağılımı
  histogram(){
    const hc = $('sx-histo'); if(!hc) return;
    const k = this.histoKap || (this.histoKap = Object.assign(document.createElement('canvas'), { width: 96, height: 64 }));
    const kx = k.getContext('2d', { willReadFrequently: true });
    kx.drawImage(this.canvas, 0, 0, 96, 64);
    const v = kx.getImageData(0, 0, 96, 64).data, kova = new Array(64).fill(0);
    for(let i = 0; i < v.length; i += 4){ const l = 0.2126 * v[i] + 0.7152 * v[i + 1] + 0.0722 * v[i + 2]; kova[Math.min(63, l >> 2)]++; }
    const g = hc.getContext('2d'), W = hc.width, H = hc.height, mx = Math.max(...kova.slice(1, 63)) || 1;
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(244,239,230,.55)';
    kova.forEach((c, i) => { const h = Math.min(H, c / mx * H); g.fillRect(i * W / 64, H - h, W / 64 + 0.5, h); });
    // kırpılan uçlar: siyah ya da beyaz tıkanıyorsa sarı işaret
    g.fillStyle = '#ffc61e';
    const top = v.length / 4;
    if(kova[0] / top > 0.02) g.fillRect(0, 0, 2, H);
    if(kova[63] / top > 0.01) g.fillRect(W - 2, 0, 2, H);
  }
  // indirme: ışın izlenmiş kare önizlemenin yerini aldıktan sonra yapılır
  indir(){ this.indirIste = true; this.bitti = false; }
  indirYap(){
    const a = document.createElement('a');
    a.href = this.canvas.toDataURL('image/jpeg', 0.94);
    a.download = 'efot-studyo-' + (this.urunK || 'kare') + '.jpg';
    document.body.appendChild(a); a.click(); a.remove();
  }
}



let kuruldu = false;
function webglVar(){
  try{ const c = document.createElement('canvas'); return !!(window.WebGL2RenderingContext && c.getContext('webgl2')); }
  catch(e){ return false; }
}
function yedek(kap){
  kap.closest('.lab')?.classList.add('sx-yok');
  const not = $('sx-durum');
  if(not) not.textContent = 'Bu tarayıcıda 3B çizim kapalı';
}
export function baslat(){
  if(kuruldu) return;
  const kap = $('st-foto');
  if(!kap) return;
  const kur = () => {
    if(kuruldu) return; kuruldu = true;
    if(!webglVar()){ yedek(kap); return; }
    try{ const st = new Studyo(kap); new Plan(st); kap.classList.add('sx-hazir'); }
    catch(e){ console.error(e); yedek(kap); }
  };
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver(es => { if(es.some(x => x.isIntersecting)){ io.disconnect(); kur(); } }, { rootMargin: '300px' });
    io.observe(kap);
  } else kur();
}
