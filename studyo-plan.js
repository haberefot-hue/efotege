// ─────────────────────────────────────────────────────────────
// EFOT · Stüdyo planı: kuşbakışı ışık şeması (SVG), sürükleme ve ok tuşlarıyla taşıma
// ─────────────────────────────────────────────────────────────
// ── Plan: kuşbakışı ışık şeması ──────────────────────────────
import { esc } from './ortak.js';
import { ISIKLAR, YANSITICILAR, TUR, isikMi, GUC, FONLAR, URUNLER, LENSLER, ACILAR, DIYAFRAM, HAZIRLAR, kelvinRenk } from './studyo-katalog.js';
const $ = id => document.getElementById(id);

const NS = 'http://www.w3.org/2000/svg';
let OLC = 100; const MX = 160, MZ = 120;           // 1 m = 100 birim (büyük üründe küçülür); ürün planda (160, 120)
const px = x => MX + x * OLC, pz = z => MZ + z * OLC;
const svg = (ad, at = {}, ust) => { const e = document.createElementNS(NS, ad); for(const k in at) e.setAttribute(k, at[k]); if(ust) ust.appendChild(e); return e; };
const ALAN0 = { x0: -1.45, x1: 1.45, z0: -0.75, z1: 1.35 };
const ALAN = { ...ALAN0 };
export class Plan {
  constructor(st){
    this.st = st;
    this.svg = $('sx-plan');
    this.esyalar = []; this.secili = null; this.sayac = 0;
    this.secim = { hazir: 'klasik', fon: 'gri', urun: 'ayakkabi' };
    this.zemin();
    this.panelKur();
    st.olay = () => { this.olcekKur(); if(this.secim.hazir) this.hazirUygula(this.secim.hazir); else { this.esyalar.forEach(e => this.st.esya(e)); this.st.sahneYenile(); } this.kameraCiz(); this.exif(); };
    st.urunSec(this.secim.urun);
    this.hazirUygula('klasik');
  }
  zemin(){
    const s = this.svg; s.innerHTML = '';
    const d = svg('defs', {}, s), p = svg('pattern', { id: 'sx-kare', width: 25, height: 25, patternUnits: 'userSpaceOnUse' }, d);
    svg('path', { d: 'M25 0H0V25', fill: 'none', stroke: '#fff', 'stroke-opacity': '.05' }, p);
    svg('rect', { width: 320, height: 240, fill: 'url(#sx-kare)' }, s);
    // fon: kavisli şerit
    this.fonYol = svg('path', { d: `M${px(-1.5)} ${pz(-0.82)} Q${MX} ${pz(-0.9)} ${px(1.5)} ${pz(-0.82)}`, stroke: '#a9a7a3', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, s);
    svg('text', { x: px(1.45), y: pz(-0.92), 'text-anchor': 'end', class: 'sx-p-yazi' }, s).textContent = 'FON';
    this.urunEl = svg('circle', { cx: MX, cy: MZ, r: 9, fill: 'none', stroke: '#f4efe6', 'stroke-width': 1.5 }, s);
    svg('path', { d: `M${MX - 4} ${MZ}H${MX + 4}M${MX} ${MZ - 4}V${MZ + 4}`, stroke: '#f4efe6', 'stroke-width': 1 }, s);
    this.kamKat = svg('g', {}, s);
    this.katman = svg('g', {}, s);
    // boş alana dokununca seçim kalkar
    s.addEventListener('pointerdown', ev => { if(ev.target === s || ev.target.tagName === 'rect' && !ev.target.closest('.sx-es')) this.sec(null); });
  }
  kameraCiz(){
    const g = this.kamKat; g.innerHTML = '';
    const st = this.st, k = st.kam;
    if(!st.kure) return;
    const ust = st.ayar.aci === 'ust';
    // kamera planın içinde kalsın
    let kx = k.position.x, kz = k.position.z; const sinir = ALAN.z1 + 0.05;
    if(kz > sinir){ kx *= sinir / kz; kz = sinir; }
    const X = px(kx), Z = pz(kz);
    if(!ust){
      const yarim = Math.atan(18 / st.ayar.lens), yon = Math.atan2(-k.position.x, -k.position.z), boy = 260;
      const uc = s => [X + Math.sin(yon + s * yarim) * boy, Z + Math.cos(yon + s * yarim) * boy];
      const [a, b] = [uc(-1), uc(1)];
      svg('path', { d: `M${a[0]} ${a[1]}L${X} ${Z}L${b[0]} ${b[1]}`, fill: 'rgba(244,239,230,.04)', stroke: '#f4efe6', 'stroke-opacity': '.3', 'stroke-dasharray': '3 4' }, g);
    }
    const kg = svg('g', { transform: `translate(${X} ${ust ? MZ : Z}) rotate(${ust ? 0 : -Math.atan2(k.position.x, k.position.z) * 180 / Math.PI})` }, g);
    svg('rect', { x: -10, y: -6, width: 20, height: 12, rx: 2, fill: '#f4efe6' }, kg);
    svg('rect', { x: -5, y: -11, width: 10, height: 6, fill: '#f4efe6' }, kg);
    svg('text', { x: X, y: (ust ? MZ : Z) + 22, 'text-anchor': 'middle', class: 'sx-p-yazi' }, g).textContent = ust ? 'KAMERA · TEPEDE' : 'KAMERA · ' + st.ayar.lens + ' MM';
  }
  ekle(tur, x, z, yuk, guc = 4, renk){
    const t = TUR[tur];
    const e = { id: 'e' + (++this.sayac), tur, x, z, yuk: yuk ?? (isikMi(tur) ? 0.9 : 0.25), guc: isikMi(tur) ? guc : 0, renk: isikMi(tur) ? (renk || 5600) : null };
    this.esyalar.push(e);
    this.ciz(e); this.st.esya(e);
    return e;
  }
  ciz(e){
    const t = TUR[e.tur];
    if(!e.g){
      e.g = svg('g', { class: 'sx-es', tabindex: 0, role: 'button' }, this.katman);
      if(isikMi(e.tur)) e.koni = svg('path', {}, e.g);
      e.govde = svg('rect', {}, e.g);
      e.yazi = svg('text', { class: 'sx-p-yazi', 'text-anchor': 'middle' }, e.g);
      this.surukle(e);
    }
    e.g.setAttribute('aria-label', t.ad);
    const x = px(e.x), z = pz(e.z), aci = Math.atan2(-e.x, -e.z), w = (t.en || 0.22) * OLC;
    const sec = e === this.secili;
    if(e.koni){
      const d = Math.hypot(e.x, e.z) * OLC, yay = t.spot ? t.aci : Math.min(0.75, 0.25 + w / 260);
      const p1 = [x + Math.sin(aci - yay) * d, z + Math.cos(aci - yay) * d], p2 = [x + Math.sin(aci + yay) * d, z + Math.cos(aci + yay) * d];
      e.koni.setAttribute('d', `M${x} ${z}L${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}Z`);
      e.koni.setAttribute('fill', '#ffc61e'); e.koni.setAttribute('fill-opacity', String(0.04 + 0.025 * e.guc));
    }
    const yuk = t.spot ? 14 : 6;
    Object.entries({ x: -w / 2, y: -yuk / 2, width: t.spot ? 14 : w, height: yuk, rx: t.yuvarlak ? yuk / 2 : 1 }).forEach(([k, v]) => e.govde.setAttribute(k, t.spot && k === 'x' ? -7 : v));
    e.govde.setAttribute('fill', e.tur === 'bayrak' ? '#000' : e.tur === 'gumus' ? '#c9ced4' : isikMi(e.tur) ? '#f4efe6' : '#e9e7e2');
    e.govde.setAttribute('stroke', sec ? '#ffc61e' : e.tur === 'bayrak' ? '#666' : 'none');
    e.govde.setAttribute('stroke-width', sec ? 2.5 : 1);
    e.govde.setAttribute('transform', `translate(${x} ${z}) rotate(${-aci * 180 / Math.PI})`);
    const uz = 13 + Math.abs(Math.sin(aci)) * Math.min(16, w * 0.25);
    e.yazi.setAttribute('x', x - Math.sin(aci) * uz); e.yazi.setAttribute('y', z - Math.cos(aci) * uz + 3);
    e.yazi.textContent = t.kisa.toLocaleUpperCase('tr');
    e.yazi.classList.toggle('sec', sec);
  }
  surukle(e){
    const nokta = ev => { const p = this.svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(this.svg.getScreenCTM().inverse()); };
    let aktif = false;
    e.g.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); this.sec(e); e.g.focus({ preventScroll: true }); aktif = true; e.g.setPointerCapture(ev.pointerId); e.g.classList.add('surukle'); });
    e.g.addEventListener('pointermove', ev => {
      if(!aktif) return;
      const p = nokta(ev);
      this.tasi(e, (p.x - MX) / OLC, (p.y - MZ) / OLC);
    });
    const birak = () => { aktif = false; e.g.classList.remove('surukle'); };
    e.g.addEventListener('pointerup', birak); e.g.addEventListener('pointercancel', birak);
    e.g.addEventListener('keydown', ev => {
      const a = 0.05, k = { ArrowLeft: [-a, 0], ArrowRight: [a, 0], ArrowUp: [0, -a], ArrowDown: [0, a] }[ev.key];
      if(k){ ev.preventDefault(); this.tasi(e, e.x + k[0], e.z + k[1]); }
      else if(ev.key === 'Delete' || ev.key === 'Backspace'){ ev.preventDefault(); this.kaldir(e); }
    });
    e.g.addEventListener('focus', () => { if(this.secili !== e) this.sec(e); });
  }
  tasi(e, x, z){
    x = Math.max(ALAN.x0, Math.min(ALAN.x1, x)); z = Math.max(ALAN.z0, Math.min(ALAN.z1, z));
    // ürünün üstüne konamaz
    const r = Math.max(0.25, (this.st.kure?.radius || 0.15) + 0.12), u = Math.hypot(x, z);
    if(u < r){ const k = r / (u || 1); x *= k; z *= k; }
    e.x = x; e.z = z;
    this.ciz(e); this.st.esya(e); this.degisti();
  }
  sec(e){
    const onceki = this.secili; this.secili = e;
    if(onceki?.g) this.ciz(onceki);
    if(e){ this.ciz(e); this.katman.appendChild(e.g); }
    this.panelDoldur();
  }
  kaldir(e){
    e.g.remove(); this.st.sil(e.id);
    this.esyalar = this.esyalar.filter(x => x !== e);
    if(this.secili === e) this.sec(null);
    this.degisti();
  }
  hazirUygula(k){
    const h = HAZIRLAR.find(x => x.k === k) || HAZIRLAR[0];
    this.esyalar.slice().forEach(e => { e.g.remove(); this.st.sil(e.id, true); });
    this.esyalar = []; this.secili = null;
    this.secim.hazir = h.k; this.secim.fon = h.fon;
    this.st.fonSec(h.fon);
    const o = this.olcek();
    h.esya.forEach(([tur, x, z, yuk, guc, renk]) => this.ekle(tur, x * o, z * o, yuk * (o > 1 ? (1 + o) / 2 : 1), guc, renk));
    this.st.sahneYenile();
    this.hazirImza = this.imza();
    this.panelDoldur(); this.segmentler(); this.fonCiz();
  }
  olcekKur(){
    const o = this.olcek(); OLC = 100 / o; this.st.isikOlcek = o * o;
    for(const k in ALAN0) ALAN[k] = ALAN0[k] * o;
    this.zemin(); this.fonCiz();
    this.esyalar.forEach(e => { e.g = null; this.ciz(e); });
  }
  // büyük üründe ışıklar ve yansıtıcılar uzaklaşır (kadraja girmesinler)
  olcek(){ const R = this.st.kure?.radius || 0.17; return Math.max(1, Math.min(2.2, R / 0.17)); }
  imza(){ return JSON.stringify([this.secim.fon, this.esyalar.map(e => [e.tur, e.x, e.z, e.yuk, e.guc, e.renk])]); }
  degisti(){
    if(this.hazirImza && this.hazirImza !== this.imza()){ this.hazirImza = null; this.secim.hazir = null; this.segmentler(); }
    this.panelDoldur(false);
  }

  // ── Araç paneli ──
  panelKur(){
    const seg = (id, liste, al, ver) => {
      const el = $(id);
      el.innerHTML = liste.map(o => `<button type="button" data-k="${esc(o.k)}">${esc(o.ad)}</button>`).join('');
      el.addEventListener('click', ev => { const b = ev.target.closest('button[data-k]'); if(b){ ver(b.dataset.k); this.segmentler(); } });
      (this.segler ||= []).push([el, al]);
    };
    seg('sx-hazir', HAZIRLAR, () => this.secim.hazir, k => this.hazirUygula(k));
    seg('sx-urun', URUNLER, () => this.secim.urun, k => { this.secim.urun = k; this.st.urunSec(k); });
    seg('sx-lens', LENSLER.map(l => ({ k: String(l), ad: l + ' mm' })), () => String(this.st.ayar.lens), k => { this.st.ayar.lens = Number(k); this.st.kameraKur(); this.kameraCiz(); this.exif(); });
    seg('sx-aci', ACILAR, () => this.st.ayar.aci, k => { this.st.ayar.aci = k; this.st.kameraKur(); this.kameraCiz(); });

    const f = $('sx-f');
    f.max = DIYAFRAM.length - 1; f.value = DIYAFRAM.indexOf(8);
    f.addEventListener('input', () => { this.st.ayar.f = DIYAFRAM[f.value]; this.st.kameraKur(); this.exif(); });

    $('sx-fon').addEventListener('click', ev => {
      const b = ev.target.closest('button[data-k]'); if(!b) return;
      this.secim.fon = b.dataset.k; this.st.fonSec(b.dataset.k); this.fonCiz(); this.degisti();
    });
    // ekleme menüsü
    const ekle = $('sx-ekle');
    ekle.innerHTML = '<option value="">+ Ekle</option><optgroup label="Işık">' + Object.entries(ISIKLAR).map(([k, t]) => `<option value="${esc(k)}">${esc(t.ad)}</option>`).join('') +
      '</optgroup><optgroup label="Yansıtıcı">' + Object.entries(YANSITICILAR).map(([k, t]) => `<option value="${esc(k)}">${esc(t.ad)}</option>`).join('') + '</optgroup>';
    ekle.addEventListener('change', () => {
      const tur = ekle.value; ekle.value = ''; if(!tur) return;
      const yer = [[-0.8, 0.4], [0.8, 0.4], [-0.6, -0.45], [0.6, -0.45], [0, -0.6], [-1.1, 0.9], [1.1, 0.9]];
      const bos = yer.find(([x, z]) => this.esyalar.every(e => Math.hypot(e.x - x, e.z - z) > 0.35)) || yer[0];
      const e = this.ekle(tur, bos[0], bos[1]); if(!isikMi(tur)) this.st.sahneYenile(); this.sec(e); this.degisti();
    });
    // seçili eşya
    const bag = (id, alan, cevir = Number) => $(id).addEventListener('input', ev => {
      const e = this.secili; if(!e) return;
      e[alan] = cevir(ev.target.value); this.st.esya(e); this.ciz(e); this.degisti();
    });
    bag('sx-guc', 'guc'); bag('sx-yuk', 'yuk', v => Number(v) / 100); bag('sx-renk', 'renk');
    // hazır renk sıcaklıkları: tungsten, floresan, gün ışığı, bulutlu gün
    $('sx-kelvin-hazir').addEventListener('click', ev => {
      const b = ev.target.closest('[data-kelvin]'), e = this.secili; if(!b || !e) return;
      e.renk = +b.dataset.kelvin; this.st.esya(e); this.ciz(e); this.panelDoldur(false); this.degisti();
    });
    $('sx-tur').addEventListener('change', ev => { const e = this.secili; if(!e) return; e.tur = ev.target.value; if(isikMi(e.tur) && !e.renk) e.renk = 5600; this.st.esya(e); if(!isikMi(e.tur)) this.st.sahneYenile(); this.ciz(e); this.degisti(); });
    $('sx-kaldir').addEventListener('click', () => this.secili && this.kaldir(this.secili));
    $('st-indir').addEventListener('click', () => this.st.indir());
    this.exif();
  }
  segmentler(){ (this.segler || []).forEach(([el, al]) => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === al()))); }
  fonCiz(){
    const el = $('sx-fon');
    if(!el.children.length) el.innerHTML = FONLAR.map(f => `<button type="button" data-k="${f.k}" title="${esc(f.ad)}" aria-label="${esc(f.ad)} fon" style="--renk:#${f.renk.toString(16).padStart(6, '0')}"></button>`).join('');
    el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === this.secim.fon));
    const f = FONLAR.find(x => x.k === this.secim.fon);
    this.fonYol.setAttribute('stroke', '#' + f.renk.toString(16).padStart(6, '0'));
  }
  panelDoldur(turlerYenile = true){
    const e = this.secili, kutu = $('sx-secili');
    kutu.hidden = !e; $('sx-ipucu').hidden = !!e;
    if(!e) return;
    const t = TUR[e.tur], isik = isikMi(e.tur);
    if(turlerYenile){
      const liste = isik ? ISIKLAR : YANSITICILAR;
      $('sx-tur').innerHTML = Object.entries(liste).map(([k, v]) => `<option value="${esc(k)}"${k === e.tur ? ' selected' : ''}>${esc(v.ad)}</option>`).join('');
    }
    $('sx-tur').value = e.tur;
    $('sx-guc').closest('label').hidden = !isik; $('sx-renk').closest('label').hidden = !isik; $('sx-kelvin-hazir').hidden = !isik;
    if(isik){
      $('sx-guc').value = e.guc; $('sx-guc-v').textContent = GUC[e.guc];
      $('sx-renk').value = e.renk; $('sx-renk-v').textContent = e.renk + ' K';
      $('sx-renk').style.setProperty('--k', '#' + kelvinRenk(e.renk).getHexString());
      $('sx-kelvin-hazir').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.kelvin === e.renk));
    }
    $('sx-yuk').value = Math.round(e.yuk * 100); $('sx-yuk-v').textContent = e.yuk.toFixed(2).replace('.', ',') + ' m';
    const d = Math.hypot(e.x, e.z);
    $('sx-uzak').textContent = d.toFixed(2).replace('.', ',') + ' m';
  }
  exif(){
    const a = this.st.ayar;
    $('sx-exif').textContent = `${a.lens} mm   ƒ/${String(a.f).replace('.', ',')}   1/125 sn   ISO 100`;
    $('sx-f-v').textContent = 'ƒ/' + String(a.f).replace('.', ',');
  }
}
