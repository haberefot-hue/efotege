// ─────────────────────────────────────────────────────────────
// EFOT · Atölye: Alan derinliği ve kamera simülatörü
// Yan görünüş şeması, net alan hesapları, makine/objektif veri tabanı, monitör önizlemesi,
// ışık, pozlama, video ve filtreler. Düzen ve hesaplar Jack Herrington'ın
// "Depth Of Field Simulator" uygulamasından (MIT) uyarlandı; EFOT eklentileri:
// enstantane önceliği, konu hareketi ve el titremesi bulanıklığı, tripod, konuyu aynı boyda tutma,
// histogram, patlayan alanlar, kareyi indirme ve eski Atölye'nin fotoğraf görünümleri
// (Alsancak sokak fotoğrafı ile üç boyutlu sokak; çizim kütüphanesi atolye.js).
// İç birim: inç (kaynaktaki hesaplarla aynı); ekranda her şey metrik.
// ─────────────────────────────────────────────────────────────
import { esc } from './ortak.js';
import { BRANDS, CAMERAS, lensesForCamera, maxApertureAt, logProfilesFor } from './kamera-donanim.js';
import { SCENES, SHUTTER_SPEEDS, ISOS, ND_FILTERS, CPL_LOSS, VIDEO_SYSTEMS, cameraEV, correctShutter,
  nearestShutter, whiteBalanceKelvin, colorCast, videoShutters, shutter180, isFlickerSafe, autoIso, pickNd, nearestIso } from './kamera-isik.js';
import { KONULAR, FOTOGRAFCI } from './kamera-sekil.js';

const $ = id => document.getElementById(id);
const INC = 2.54;                       // cm
const SAHNE = 360;                      // şemanın derinliği (inç, ~9,1 m)

// ── Sensörler: bulanıklık dairesi (mm), sensör yüksekliği (mm), kırpma çarpanı ──
const SENSORLER = {
  'Webcam': { ad: 'Web kamerası', coc: 0.002, h: 3.6, crop: 9.6 },
  'Smartphone': { ad: 'Akıllı telefon', coc: 0.002, h: 7.3, crop: 6.1 },
  '35mm (full frame)': { ad: '35 mm (tam kare)', coc: 0.029, h: 24, crop: 1 },
  'APS-C': { ad: 'APS-C', coc: 0.019, h: 15.6, crop: 1.52 },
  'APS-C (Canon)': { ad: 'APS-C (Canon)', coc: 0.018, h: 14.9, crop: 1.6 },
  '1-inch': { ad: '1 inç', coc: 0.011, h: 8.8, crop: 2.7 },
  '1/1.1-inch': { ad: '1/1,1 inç', coc: 0.0097, h: 10.2, crop: 3.0 },
  '1/1.3-inch': { ad: '1/1,3 inç', coc: 0.008, h: 7.2, crop: 3.6 },
  '1/1.5-inch': { ad: '1/1,5 inç', coc: 0.0073, h: 6.4, crop: 4.0 },
  '1/2-inch': { ad: '1/2 inç', coc: 0.0054, h: 4.8, crop: 5.4 },
  'Micro Four Thirds': { ad: 'Micro Four Thirds', coc: 0.015, h: 13, crop: 2.0 },
  '6x6 (Medium Format)': { ad: '6×6 (orta format)', coc: 0.02, h: 60, crop: 0.55 },
  '6x7 (Medium Format)': { ad: '6×7 (orta format)', coc: 0.025, h: 70, crop: 0.47 },
  'Custom': { ad: 'Özel' }
};
const HAZIRLAR = [
  ['Web kamerası', 3.6, 2.8, 36, 'Webcam'], ['Telefon', 4.3, 2.0, 36, 'Smartphone'], ['APS-C · 35 mm', 35, 1.8, 72, 'APS-C'],
  ['Tam kare · 28 mm', 28, 1.4, 48, '35mm (full frame)'], ['Tam kare · 35 mm', 35, 1.4, 60, '35mm (full frame)'],
  ['Tam kare · 50 mm', 50, 1.8, 72, '35mm (full frame)'], ['Tam kare · 70 mm', 70, 2.8, 96, '35mm (full frame)'],
  ['6×6 · 80 mm', 80, 2.8, 90, '6x6 (Medium Format)'], ['6×7 · 80 mm', 80, 2.8, 80, '6x7 (Medium Format)']
];
const SAHNE_AD = { summer: 'Yaz, öğle güneşi', spring: 'İlkbahar', autumn: 'Sonbahar', winter: 'Kış, kar', overcast: 'Kapalı hava', golden: 'Altın saat', blue: 'Mavi saat', night: 'Gece, ışık zinciri', hall: 'Düğün salonu', disco: 'Parti, disko ışıkları' };
const BD_AD = { auto: 'Otomatik (AWB)', daylight: 'Gün ışığı', cloudy: 'Bulutlu', tungsten: 'Tungsten', kelvin: 'Kelvin (elle)' };
// konu hareketi: saniyede inç
const HAREKET = { yok: ['Durağan', 0], yuruyus: ['Yürüyor (5 km/sa)', 55], kosu: ['Koşuyor (12 km/sa)', 131], bisiklet: ['Bisiklet (20 km/sa)', 219], arac: ['Araç (50 km/sa)', 547] };
const ODAK_IZ = [14, 24, 35, 50, 85, 135, 200, 400];
const DIY_IZ = [0.8, 1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22];

// ── yardımcılar ──
const sinir = (v, a, b) => Math.min(Math.max(v, a), b);
const tr = (v, d = 0) => Number(v).toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
const fs = n => 'f/' + tr(n, n >= 10 || Math.abs(n - Math.round(n)) < 0.05 ? 0 : 1);
const uzunluk = inc => { const cm = inc * INC; return cm < 100 ? tr(cm) + ' cm' : tr(cm / 100, cm < 1000 ? 2 : 1) + ' m'; };
// enstantane yazımı: makinelerdeki gibi (1/125, 1/60; bir saniye ve üstü ″ ile)
const enstK = t => t >= 1 ? tr(t, t % 1 ? 1 : 0) + '″' : '1/' + Math.round(1 / t);
const enst = t => t >= 1 ? tr(t, t % 1 ? 1 : 0) + ' sn' : enstK(t);
const yerel = s => String(s).replace(/\beq\./g, 'karşılığı').replace(/^Wide /, 'Geniş ').replace(/^Medium tele /, 'Orta tele ').replace(/^Tele /, 'Tele ');

// ── durum (tarayıcıda saklanır) ──
const VARSAYILAN = { d: 72, f: 50, n: 1.8, konu: 'insan', sensor: '35mm (full frame)', ozelG: 36, ozelY: 24, kamera: '', lens: '',
  sahne: 'golden', isikEv: 0, isikK: 3500, mod: 'M', t: 1 / 500, iso: 100, cekim: 'foto', vSis: 'PAL', fps: 25, vT: 1 / 50, isoOto: true,
  bd: 'auto', bdK: 5500, profil: 'standard', lut: false, nd: 'none', vnd: 3, cpl: false, cplA: 90, uv: false,
  hareket: 'yok', tripod: false, sabit: false, histMod: 'L', patlak: false, gorunum: 'cizim' };
const S = (() => { try{ return Object.assign({}, VARSAYILAN, JSON.parse(localStorage.getItem('efot-kamera') || '{}')); }catch(_){ return { ...VARSAYILAN }; } })();
let kayitZ; const kaydet = () => { clearTimeout(kayitZ); kayitZ = setTimeout(() => { try{ localStorage.setItem('efot-kamera', JSON.stringify(S)); }catch(_){} }, 300); };

// ── hesaplar ──
function hesap(){
  const kamera = CAMERAS.find(c => c.id === S.kamera);
  const lensler = lensesForCamera(kamera);
  const lens = lensler.find(l => l.id === S.lens);
  const sabitOdak = !!lens && lens.minFocal === lens.maxFocal;
  const ozel = S.sensor === 'Custom', sn = SENSORLER[S.sensor] || SENSORLER['35mm (full frame)'];
  const kosegen = Math.hypot(S.ozelG, S.ozelY);
  const coc = ozel ? kosegen / 1500 : sn.coc, crop = ozel ? 43.27 / kosegen : sn.crop, sensorH = ozel ? S.ozelY : sn.h;
  const f = S.f, dMM = S.d * 25.4;
  const sahne = SCENES.find(x => x.id === S.sahne) || SCENES[0];
  const video = S.cekim === 'video';
  const ndF = ND_FILTERS.find(x => x.id === S.nd) || ND_FILTERS[0];
  const ndDurak = S.nd === 'vnd' ? S.vnd : ndF.stops;
  const filtreDurak = ndDurak + (S.cpl ? CPL_LOSS : 0);
  const sahneEV = sahne.ev + S.isikEv - filtreDurak;
  const profiller = logProfilesFor(kamera), profil = profiller.find(p => p.id === S.profil), log = !!profil;
  const minIso = profil ? profil.minIso : 100;
  const nMin = lens ? maxApertureAt(lens, f) : 0.8;
  // diyafram: enstantane önceliğinde makine seçer
  let n = sinir(S.n, nMin, 22), t;
  if(video) t = S.vT;
  else if(S.mod === 'A') t = sinir(correctShutter(sahneEV, n, S.iso), 1 / 8000, 30);
  else t = S.t;
  if(!video && S.mod === 'S'){
    const ideal = Math.sqrt(t * Math.pow(2, sahneEV + Math.log2(Math.max(S.iso, minIso) / 100)));
    n = sinir(Math.round(Math.pow(2, Math.round(Math.log2(ideal) * 6) / 6) * 10) / 10, nMin, 22);
  }
  const H = f + f * f / (n * coc);
  const uzakMM = H * dMM / (H - (dMM - f)), yakinMM = H * dMM / (H + (dMM - f));
  const yakin = sinir(yakinMM / 25.4, 0, SAHNE);
  let uzak = sinir(uzakMM / 25.4, 0, SAHNE); if(uzak < yakin) uzak = SAHNE;
  const sonsuz = uzakMM / 25.4 > SAHNE || uzakMM <= 0;
  const toplam = uzak - yakin, hiper = H / 25.4;
  const dikeyAci = 2 * Math.atan(sensorH / 2 / f) * 180 / Math.PI;
  const kirinimF = coc / 0.001342;
  const otoIso = autoIso(sahneEV, n, t, minIso), otoKullan = video && S.isoOto;
  const iso = otoKullan ? otoIso.iso : Math.max(S.iso, minIso);
  const pozFark = sahneEV - cameraEV(n, t, iso);
  const sebeke = VIDEO_SYSTEMS[S.vSis].mainsHz;
  const titresim = video && sahne.palette.indoor && !isFlickerSafe(t, sebeke);
  const bdK = whiteBalanceKelvin(S.bd, S.isikK, S.bdK);
  const renk = colorCast(S.isikK, bdK);
  const gren = Math.min(0.45, Math.max(0, Math.log2(iso / 100)) * 0.045 * Math.sqrt(crop));
  const titremeSiniri = Math.round(f * crop);
  const titreme = !video && !S.tripod && t > 1 / titremeSiniri;
  const ayakFt = toplam / 12;
  const karakter = ayakFt < 0.5 ? 'Makro / ürün' : ayakFt < 3 ? 'Portre' : ayakFt < 10 ? 'Grup / etkinlik' : ayakFt < 30 ? 'Sokak / mimari' : 'Manzara';
  return { kamera, lensler, lens, sabitOdak, coc, crop, sensorH, f, n, nMin, t, H, yakin, uzak, sonsuz, toplam, hiper, dikeyAci, kirinimF,
    sahne, video, ndDurak, filtreDurak, sahneEV, profiller, profil, log, minIso, otoIso, otoKullan, iso, pozFark, sebeke, titresim,
    bdK, renk, gren, titremeSiniri, titreme, karakter, cplEtki: S.cpl ? Math.pow(Math.sin(S.cplA * Math.PI / 180), 2) : 0 };
}

// ── yan görünüş şeması ──
function gorusYolu(x, y, aci, uzak, yuk){
  const e = Math.tan(aci / 2 * Math.PI / 180);
  let p = `M${x},${y - 1}`;
  const ustX = y / e; p += ustX < uzak ? ` L${ustX},0 L${uzak},0` : ` L${uzak},${y - e * uzak}`;
  p += ` L${uzak},${y}`;
  const altX = (yuk - y) / e; p += altX < uzak ? ` L${uzak},${yuk} L${altX},${yuk}` : ` L${uzak},${y + e * uzak}`;
  return p + ` L${x},${y + 1} Z`;
}
function semaCiz(h){
  const k = KONULAR[S.konu] || KONULAR.insan, yuk = k.boy, d = S.d;
  const yol = gorusYolu(0, 14.3, h.dikeyAci, SAHNE, yuk);
  const konu = `<path transform="${k.t}" d="${k.d}"/>`;
  const etiket = h.toplam > 18;
  const dikey = renk => etiket ? `<text fill="${renk}" font-size="3" transform="translate(${h.yakin - 0.5} ${yuk - 1}) rotate(-90)">${uzunluk(h.yakin)}</text><text fill="${renk}" font-size="3" transform="translate(${h.uzak + 0.5} 1) rotate(90)">${h.sonsuz ? '∞' : uzunluk(h.uzak)}</text>` : '';
  $('kx-sema').setAttribute('viewBox', `-43.5 0 ${SAHNE} ${yuk + 12}`);
  $('kx-sema').innerHTML = `<defs><clipPath id="kx-fov"><path d="${yol}"/></clipPath><clipPath id="kx-ust"><rect x="0" y="0" width="500" height="${yuk}"/></clipPath></defs>
    <path d="${yol}" class="kx-koni"/>
    <path class="kx-fotografci" transform="${FOTOGRAFCI.t}" d="${FOTOGRAFCI.d}" clip-path="url(#kx-ust)"/>
    <rect x="${h.yakin}" y="0" width="${h.uzak - h.yakin}" height="${yuk}" class="kx-net"/>
    <g class="kx-konu-dis" transform="translate(${d})">${konu}</g>
    <g clip-path="url(#kx-fov)"><g class="kx-konu-ic" transform="translate(${d})">${konu}</g>${dikey('#111')}</g>
    <line x1="${d}" y1="0" x2="${d}" y2="${yuk}" class="kx-cizgi"/>
    ${etiket ? '' : dikey('currentColor')}
    <g class="kx-cizgi"><line x1="${h.yakin}" y1="${yuk + 7}" x2="${h.yakin}" y2="${yuk + 9}"/><line x1="${h.uzak}" y1="${yuk + 7}" x2="${h.uzak}" y2="${yuk + 9}"/><line x1="${h.yakin}" y1="${yuk + 8}" x2="${h.uzak}" y2="${yuk + 8}"/></g>
    <text x="${h.yakin + h.toplam / 2}" y="${yuk + 10.7}" font-size="3" text-anchor="middle" fill="currentColor">${h.sonsuz ? 'sonsuza kadar' : uzunluk(h.toplam)}</text>
    <text x="${d}" y="${yuk + 3.5}" font-size="3" text-anchor="middle" fill="currentColor">${uzunluk(d)}</text>
    <text x="-1" y="5" font-size="4" font-weight="700" text-anchor="end" fill="currentColor">${tr(h.f, h.f < 10 ? 1 : 0)} mm ${fs(h.n)}</text>`;
}

// ── monitör: fotoğrafçının makinenin ekranında gördüğü ──
const VB_W = 300, VB_H = 200, GOZ = 60;
const kutuOnbellek = {};
function konuKutusu(ad){
  if(kutuOnbellek[ad]) return kutuOnbellek[ad];
  const k = KONULAR[ad], s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('width', '0'); s.setAttribute('height', '0'); s.style.position = 'absolute';
  s.innerHTML = `<g><path transform="${k.t}" d="${k.d}"/></g>`; document.body.appendChild(s);
  let b = { x: -20, y: 0, w: 40, h: 72 };
  try{ const r = s.firstChild.getBBox(); if(r.height > 0) b = { x: r.x, y: r.y, w: r.width, h: r.height }; }catch(_){}
  s.remove(); return (kutuOnbellek[ad] = b);
}
function monitorSVG(h, { hud = true, kimlik = 'm' } = {}){
  const P = h.sahne.palette, k = KONULAR[S.konu] || KONULAR.insan;
  const logGor = h.log && !S.lut;
  const kazanc = Math.pow(2, h.pozFark), egim = h.renk.map(c => c * kazanc / (logGor ? 8 : 1));
  const logTablo = Array.from({ length: 65 }, (_, i) => { const L = i / 64 * 8; return L <= 0 ? 0.03 : Math.min(1, Math.max(0.03, (Math.log2(L) + 6) / 9)); }).join(' ');
  const olcer = sinir(h.pozFark, -3, 3);
  const vfov = 2 * Math.atan(h.sensorH / 2 / h.f);
  const kareY = x => 2 * x * Math.tan(vfov / 2), olcek = x => VB_H / kareY(x), yariG = x => kareY(x) * (VB_W / VB_H) / 2;
  const dMM = S.d * 25.4, f = h.f;
  const bulan = xIn => { const xMM = xIn * 25.4; if(dMM <= f) return 0; const b = f * f * Math.abs(xMM - dMM) / (h.n * xMM * (dMM - f)); return b <= h.coc ? 0 : Math.min(b / h.sensorH * VB_H, 80); };
  const d = S.d, isikU = d + 80, agacU = d + 180, tepeU = 4000, dalU = Math.max(d * 0.4, 14);
  const sd = x => bulan(x) / 2.5;
  const katman = x => `translate(${VB_W / 2} ${VB_H / 2}) scale(${olcek(x)})`;
  const b = konuKutusu(S.konu);
  // konu hareketi: enstantane açıkken konunun karede kat ettiği yol (görüntü birimi)
  const hiz = HAREKET[S.hareket] ? HAREKET[S.hareket][1] : 0;
  const iz = hiz * h.t * olcek(d);
  const konuSd = sd(d), konuSx = Math.max(konuSd, iz / 2.5);
  // el titremesi: güvenli enstantanenin kaç katı
  const titreSd = h.titreme ? Math.min(5, 0.35 + 0.9 * Math.log2(h.t * h.titremeSiniri)) : 0;
  const ag = Math.max(0, agacU), agacW = yariG(ag) + 80, agaclar = [];
  for(let x = -agacW; x <= agacW && agaclar.length < 60; x += 70) agaclar.push(x);
  const isikW = yariG(isikU) + 20, isikO = olcek(isikU), isikB = bulan(isikU), isiklar = [];
  const adim = Math.max(14, isikW / 30);
  for(let x = -isikW; x <= isikW && isiklar.length < 160; x += adim) isiklar.push({ x, y: -30 + 10 * Math.cos(x / 110 * Math.PI) });
  const fk = { x: VB_W / 2 - b.w * olcek(d) / 2 - 4, y: VB_H / 2 + (GOZ - b.h) * olcek(d) - 4, w: b.w * olcek(d) + 8, h: b.h * olcek(d) * 0.35 + 8 };
  const id = s => kimlik + '-' + s;
  const filtre = (ad, sx, sy = sx) => `<filter id="${id(ad)}" filterUnits="userSpaceOnUse" x="-100" y="-100" width="${VB_W + 200}" height="${VB_H + 200}"><feGaussianBlur stdDeviation="${sx.toFixed(2)} ${sy.toFixed(2)}"/></filter>`;
  const kanal = (tip, deger) => `<feComponentTransfer>${['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="${tip}" ${typeof deger === 'function' ? deger(i) : deger}/>`).join('')}</feComponentTransfer>`;
  const mono = 'font-family="ui-monospace, Menlo, monospace"';
  const filtreEtiket = [S.nd === 'vnd' ? 'VND ' + tr(S.vnd, 1) : S.nd !== 'none' ? (ND_FILTERS.find(x => x.id === S.nd) || {}).label : '', S.cpl ? 'CPL' : '', S.uv ? 'UV' : ''].filter(Boolean).join(' · ');
  const profilEtiket = h.log ? h.profil.name + (S.lut ? ' + LUT' : '') : '';
  const kayit = h.video;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB_W} ${VB_H}" width="${VB_W}" height="${VB_H}">
  <defs>
    <clipPath id="${id('kare')}"><rect width="${VB_W}" height="${VB_H}"/></clipPath>
    <linearGradient id="${id('gok')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.skyTop}"/><stop offset="1" stop-color="${P.skyBottom}"/></linearGradient>
    <linearGradient id="${id('zemin')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.groundTop}"/><stop offset="1" stop-color="${P.groundBottom}"/></linearGradient>
    ${P.lights.map((c, i) => `<radialGradient id="${id('bokeh' + i)}"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${c}" stop-opacity=".95"/><stop offset="1" stop-color="${c}" stop-opacity=".55"/></radialGradient>`).join('')}
    <linearGradient id="${id('cpl')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d3f8a"/><stop offset="1" stop-color="#7d9ad0" stop-opacity=".2"/></linearGradient>
    <filter id="${id('poz')}" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" x="0" y="0" width="${VB_W}" height="${VB_H}">
      <feColorMatrix type="saturate" values="${1 + (P.indoor ? 0.05 : 0.35) * h.cplEtki}"/>
      ${kanal('gamma', 'amplitude="1" exponent="2.2" offset="0"')}
      ${kanal('linear', i => `slope="${egim[i].toFixed(4)}" intercept="0"`)}
      ${logGor ? kanal('table', `tableValues="${logTablo}"`) + '<feColorMatrix type="saturate" values="0.6"/>' : kanal('gamma', 'amplitude="1" exponent="0.4545" offset="0"')}
    </filter>
    <filter id="${id('gren')}" filterUnits="userSpaceOnUse" x="0" y="0" width="${VB_W}" height="${VB_H}"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="3"/><feColorMatrix type="saturate" values="0"/></filter>
    ${filtre('tepe', sd(tepeU))}${filtre('agac', sd(agacU))}${filtre('konu', konuSx, konuSd)}${filtre('dal', sd(dalU))}
    ${titreSd > 0 ? filtre('titre', titreSd, titreSd * 0.6) : ''}
  </defs>
  <g clip-path="url(#${id('kare')})">
  <g filter="url(#${id('poz')})">
   <g ${titreSd > 0 ? `filter="url(#${id('titre')})"` : ''}>
    <rect width="${VB_W}" height="${VB_H / 2 + 1}" fill="url(#${id('gok')})"/>
    <rect y="${VB_H / 2}" width="${VB_W}" height="${VB_H / 2}" fill="url(#${id('zemin')})"/>
    ${!P.indoor && h.cplEtki > 0 ? `<rect width="${VB_W}" height="${VB_H / 2}" fill="url(#${id('cpl')})" opacity="${(h.cplEtki * 0.55).toFixed(3)}" style="mix-blend-mode:multiply"/>` : ''}
    ${!P.indoor ? `<g filter="url(#${id('tepe')})"><path d="M0 ${VB_H / 2 + 1} L0 ${VB_H / 2 - 14} Q60 ${VB_H / 2 - 30} 120 ${VB_H / 2 - 16} T240 ${VB_H / 2 - 20} T300 ${VB_H / 2 - 12} L300 ${VB_H / 2 + 1} Z" fill="${P.hills}" opacity="${S.uv ? 0.92 : 0.8}"/></g>` : ''}
    <g filter="url(#${id('agac')})"><g transform="${katman(agacU)}">${P.indoor
      ? agaclar.map((x, i) => `<rect x="${x - 35}" y="${GOZ - 300}" width="36" height="300" fill="${P.trees[i % 3]}"/>`).join('')
      : agaclar.map((x, i) => { const hh = 150 + (i * 37) % 60; return `<g transform="translate(${x} ${GOZ})"><rect x="-5" y="${-hh * 0.45}" width="10" height="${hh * 0.45}" fill="${P.trunk}"/><ellipse cx="0" cy="${-hh * 0.62}" rx="${38 + (i % 3) * 6}" ry="${hh * 0.32}" fill="${P.trees[i % 3]}"/></g>`; }).join('')}</g></g>
    <g>${isiklar.map((l, i) => { const cx = VB_W / 2 + l.x * isikO, cy = VB_H / 2 + l.y * isikO, net = Math.max(1.2 * isikO, 0.6), r = Math.max(net, isikB / 2), op = Math.max(0.25, Math.min(1, net / r * 2.2)) * P.lightsOpacity; return `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r.toFixed(2)}" fill="url(#${id('bokeh' + (i % P.lights.length))})" opacity="${op.toFixed(3)}"/>`; }).join('')}</g>
    <g filter="url(#${id('konu')})"><g transform="${katman(d)}"><g transform="translate(${-(b.x + b.w / 2)} ${GOZ - (b.y + b.h)})" fill="#2d2a32"><path transform="${k.t}" d="${k.d}"/></g></g></g>
    <g filter="url(#${id('dal')})"><g transform="${katman(dalU)}"><g transform="translate(${-yariG(dalU)} ${-kareY(dalU) * 0.18}) scale(${kareY(dalU) / 60})">
      <path d="M-4 18 Q8 10 16 4" stroke="${P.indoor ? '#7a6a52' : '#3b2f22'}" stroke-width="1.2" fill="none"/>
      ${[0, 1, 2, 3, 4].map(i => `<ellipse cx="${2 + i * 3.2}" cy="${15 - i * 2.6}" rx="3.4" ry="1.5" transform="rotate(${-30 + i * 9} ${2 + i * 3.2} ${15 - i * 2.6})" fill="${P.leaves[i % 2]}"/>`).join('')}
    </g></g></g>
   </g>
  </g>
  ${h.gren > 0.01 ? `<rect width="${VB_W}" height="${VB_H}" filter="url(#${id('gren')})" opacity="${h.gren.toFixed(3)}" style="mix-blend-mode:overlay"/>` : ''}
  ${hud ? `<g stroke="#fff" stroke-opacity=".25" stroke-width=".4"><line x1="${VB_W / 3}" y1="0" x2="${VB_W / 3}" y2="${VB_H}"/><line x1="${VB_W * 2 / 3}" y1="0" x2="${VB_W * 2 / 3}" y2="${VB_H}"/><line x1="0" y1="${VB_H / 3}" x2="${VB_W}" y2="${VB_H / 3}"/><line x1="0" y1="${VB_H * 2 / 3}" x2="${VB_W}" y2="${VB_H * 2 / 3}"/></g>
  ${fk.w < VB_W * 1.2 ? `<rect x="${fk.x}" y="${fk.y}" width="${fk.w}" height="${fk.h}" fill="none" stroke="#3ee07a" stroke-width="1"/>` : ''}
  <rect y="${VB_H - 14}" width="${VB_W}" height="14" fill="#000" opacity=".55"/>
  <text x="5" y="${VB_H - 4.5}" fill="#fff" font-size="6.5" ${mono}>${esc((h.video ? S.fps + 'p ' : '') + enstK(h.t))}  F${tr(h.n, 1)}  ISO ${h.otoKullan ? 'OTO ' + h.otoIso.display : h.iso}</text>
  <g transform="translate(${VB_W / 2 + 18} ${VB_H - 7})" ${mono}>${[-3, -2, -1, 0, 1, 2, 3].map(v => `<line x1="${v * 7}" y1="${v === 0 ? -4 : -2.5}" x2="${v * 7}" y2="0" stroke="#fff" stroke-width=".6"/>`).join('')}
    <line x1="-21" y1="0" x2="21" y2="0" stroke="#fff" stroke-width=".5"/><path d="M${olcer * 7} 1 l-2 3 h4 z" fill="${Math.abs(h.pozFark) > 3 ? '#ff5a5a' : '#ffd34d'}"/></g>
  <text x="${VB_W - 5}" y="${VB_H - 4.5}" fill="#fff" font-size="6.5" text-anchor="end" ${mono}>AF ${esc(uzunluk(S.d))}</text>
  ${profilEtiket ? `<text x="${VB_W - 5}" y="${Math.abs(h.pozFark) >= 0.15 ? 19 : 9}" fill="#ffcf6b" font-size="6" text-anchor="end" stroke="#000" stroke-width=".25" ${mono}>${esc(profilEtiket)}</text>` : ''}
  ${filtreEtiket ? `<text x="5" y="${kayit ? 20 : 10}" fill="#9fd8ff" font-size="6" stroke="#000" stroke-width=".25" ${mono}>${esc(filtreEtiket)}</text>` : ''}
  ${kayit ? `<g ${mono}><circle cx="9" cy="8" r="3" fill="#ff3b3b"/><text x="15" y="10.5" fill="#fff" font-size="7" stroke="#000" stroke-width=".25">REC</text></g>` : ''}
  ${Math.abs(h.pozFark) >= 0.15 ? `<text x="${VB_W - 5}" y="9" fill="${Math.abs(h.pozFark) > 3 ? '#ff7a7a' : '#fff'}" font-size="7" text-anchor="end" stroke="#000" stroke-width=".25" ${mono}>${h.pozFark > 0 ? '+' : ''}${tr(h.pozFark, 1)} EV</text>` : ''}` : ''}
  </g></svg>`;
}

// ── histogram ve patlayan alanlar: monitör görüntüsü tuvale çizilip ölçülür ──
let rasterNo = 0;
function rasterle(svg, W, H){
  return new Promise((ok, hata) => {
    const img = new Image(), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    img.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(img, 0, 0, W, H); URL.revokeObjectURL(url); ok(c); };
    img.onerror = e => { URL.revokeObjectURL(url); hata(e); };
    img.src = url;
  });
}
async function olc(h){
  const no = ++rasterNo;
  let c;
  if(S.gorunum !== 'cizim'){
    const kaynak = $(S.gorunum === 'foto' ? 'kx-foto' : 'kx-sokak'); if(!kaynak.width) return;
    c = document.createElement('canvas'); c.width = 450; c.height = Math.round(450 * kaynak.height / kaynak.width);
    try{ c.getContext('2d').drawImage(kaynak, 0, 0, c.width, c.height); }catch(_){ return; }
  } else { try{ c = await rasterle(monitorSVG(h, { hud: false, kimlik: 'r' }), 450, 300); }catch(_){ return; } }
  if(no !== rasterNo) return;
  const g = c.getContext('2d', { willReadFrequently: true }), v = g.getImageData(0, 0, c.width, c.height).data;
  const R = new Float32Array(64), G = new Float32Array(64), B = new Float32Array(64), L = new Float32Array(64);
  const pc = $('kx-patlak'); let pd = null;
  if(S.patlak){ if(pc.width !== c.width){ pc.width = c.width; pc.height = c.height; } pd = pc.getContext('2d').createImageData(c.width, c.height); }
  let sol = 0, sag = 0;
  for(let i = 0; i < v.length; i += 4){
    const r = v[i], gg = v[i + 1], b = v[i + 2], l = 0.2126 * r + 0.7152 * gg + 0.0722 * b;
    R[r >> 2]++; G[gg >> 2]++; B[b >> 2]++; L[Math.min(63, l / 4 | 0)]++;
    const kp = r >= 250 || gg >= 250 || b >= 250, ks = r <= 3 && gg <= 3 && b <= 3;
    if(kp) sag++; else if(ks) sol++;
    if(pd){ if(kp){ pd.data[i] = 255; pd.data[i + 1] = 40; pd.data[i + 2] = 40; pd.data[i + 3] = 190; } else if(ks){ pd.data[i] = 40; pd.data[i + 1] = 120; pd.data[i + 2] = 255; pd.data[i + 3] = 170; } }
  }
  if(pd) pc.getContext('2d').putImageData(pd, 0, 0);
  pc.hidden = !S.patlak;
  const n = v.length / 4, ps = sol / n * 100, pg = sag / n * 100;
  const yaz = (el, p, ad) => { el.textContent = p > 0.3 ? ad + ' %' + tr(p, p < 10 ? 1 : 0) : ''; };
  yaz($('kx-hist-sol'), ps, 'Kararan'); yaz($('kx-hist-sag'), pg, 'Patlayan');
  const k = $('kx-hist'), x = k.getContext('2d'), W = k.width, H = k.height;
  let tepe = 1; for(let i = 1; i < 63; i++) tepe = Math.max(tepe, L[i], S.histMod === 'RGB' ? Math.max(R[i], G[i], B[i]) : 0);
  const yol = (A, renk, dolu) => { x.beginPath(); x.moveTo(0, H); for(let i = 0; i < 64; i++) x.lineTo(i / 63 * W, H - Math.min(1, A[i] / tepe) * (H - 4)); x.lineTo(W, H); x.closePath(); if(dolu){ x.fillStyle = renk; x.fill(); } else { x.strokeStyle = renk; x.lineWidth = 2; x.stroke(); } };
  x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.04)'; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(255,255,255,.1)'; x.lineWidth = 1; for(let i = 1; i < 5; i++){ x.beginPath(); x.moveTo(i * W / 5, 0); x.lineTo(i * W / 5, H); x.stroke(); }
  if(S.histMod === 'RGB'){ x.globalCompositeOperation = 'lighter'; yol(R, 'rgba(255,70,60,.55)', true); yol(G, 'rgba(70,220,90,.55)', true); yol(B, 'rgba(70,130,255,.55)', true); x.globalCompositeOperation = 'source-over'; yol(L, 'rgba(244,239,230,.8)', false); }
  else yol(L, 'rgba(244,239,230,.85)', true);
  if(ps > 0.3){ x.fillStyle = '#5aa0ff'; x.fillRect(0, 0, 4, H); }
  if(pg > 0.3){ x.fillStyle = '#ff7a59'; x.fillRect(W - 4, 0, 4, H); }
}


// ── fotoğraf görünümleri (atolye.js gerektiğinde yüklenir) ──
let A = null, fotoCam = null, sokakCam = null, fotoBekle = 0;
const FOTO_EV = { gunduz: 14, aksam: 11, gece: 5 };
const fotoIsik = () => ['night', 'blue', 'hall', 'disco'].includes(S.sahne) ? 'gece' : ['golden', 'autumn'].includes(S.sahne) ? 'aksam' : 'gunduz';
async function gorunumHazirla(tur){
  if(tur === 'cizim') return true;
  $('kx-yukleniyor').hidden = false;
  try{
    A = A || await import('./atolye.js');
    const basit = el => el.insertAdjacentHTML('afterend', '<p class="kx-not kx-basit">Basit görünüm: bu tarayıcıda WebGL kapalı, netlik ve pozlama yaklaşık.</p>');
    if(tur === 'foto' && !fotoCam){
      const c = $('kx-foto');
      try{ if(!A.webglVar()) throw 0; fotoCam = new A.FotoKamera(c, () => ciz()); }catch(_){ fotoCam = new A.FotoKamera2B(c, () => ciz()); basit(c); }
      fotoCam.hazir && fotoCam.hazir.catch(() => { $('kx-yukleniyor').textContent = 'Fotoğraflar yüklenemedi.'; });
    }
    if(tur === 'sokak' && !sokakCam){
      const c = $('kx-sokak');
      try{ if(!A.webglVar()) throw 0; sokakCam = new A.SanalKamera(c, () => A.fotoSahneKur(() => ciz())); }catch(_){ sokakCam = new A.LensKamera2B(c, () => ciz()); basit(c); }
    }
    return true;
  }catch(e){ console.error(e); $('kx-yukleniyor').textContent = 'Bu görünüm yüklenemedi.'; return false; }
}
// sokak sahnesinde kameranın gidebileceği en uzak nokta (fotoğrafın kapsadığı alan)
const sokakUzak = F => Math.min(25, 2.8 + 1.6 * 2 * F / 24);
function fotoCiz(h){
  cancelAnimationFrame(fotoBekle);
  fotoBekle = requestAnimationFrame(() => {
    let tamam = null;
    if(S.gorunum === 'foto' && fotoCam){
      const isik = fotoIsik(), kamEV = Math.log2(h.n * h.n / h.t) - Math.log2(h.iso / 100);
      // görüntünün parlaklığı simülatörün ışık ölçeriyle aynı olsun: fark ND yerine verilir
      Object.assign(fotoCam.p, { N: h.n, t: h.t, iso: h.iso, isik, tripod: S.tripod || h.video, nd: FOTO_EV[isik] - kamEV - h.pozFark });
      tamam = fotoCam.ciz();
      if(!tamam && fotoCam.doku && fotoCam.doku['derinlik.webp'] && fotoCam.isikYukle) fotoCam.isikYukle(isik).then(() => fotoCiz(hesap()));
    }
    if(S.gorunum === 'sokak' && sokakCam && sokakCam.s){
      const F = sinir(h.f * h.crop, 12, 400), D = sinir(S.d * 0.0254, 0.8, sokakUzak(F));
      Object.assign(sokakCam.p, { F, N: h.n * h.crop, t: 1 / 500, iso: 100, isik: 'gunes', tripod: true, otomatikPoz: true, bisikletX: sokakCam.s.bisiklet.userData.x });
      sokakCam.p.kamPos.set(0, 1.6, D); sokakCam.p.hedef.set(0, 1.6, D - 10);
      tamam = sokakCam.ciz();
    }
    if(tamam){ $('kx-yukleniyor').hidden = true; olc(h); }
  });
}

const enstListe = () => S.cekim === 'video' ? videoShutters(S.vSis, S.fps) : SHUTTER_SPEEDS;
const isoListesi = () => { const m = H0 ? H0.minIso : 100; return [...new Set([m, ...ISOS.filter(v => v >= m)])]; };
const yakinIndeks = (L, v) => { let en = 0; L.forEach((x, i) => { if(Math.abs(Math.log2(x / v)) < Math.abs(Math.log2(L[en] / v))) en = i; }); return en; };
function listeIzleri(el, L, etiket, sec){
  const n = L.length - 1; el.innerHTML = L.map((v, i) => sec(v, i) ? `<span style="left:${(n ? i / n * 100 : 0).toFixed(2)}%">${etiket(v)}</span>` : '').join('');
}

// ── kaydırıcı ölçekleri: odak ve diyafram logaritmik, mesafe doğrusal ──
const OLCEK = {
  f: { min: () => H0.lens && !H0.sabitOdak ? H0.lens.minFocal : 3, max: () => H0.lens && !H0.sabitOdak ? H0.lens.maxFocal : 400, log: true },
  n: { min: () => H0.nMin, max: () => 22, log: true },
  d: { min: () => 10, max: () => 400, log: false }
};
let H0 = null;
const ileri = (k, v) => { const o = OLCEK[k], a = o.min(), b = o.max(); if(b <= a) return 0; return o.log ? Math.log(v / a) / Math.log(b / a) * 1000 : (v - a) / (b - a) * 1000; };
const geri = (k, p) => { const o = OLCEK[k], a = o.min(), b = o.max(); return o.log ? a * Math.pow(b / a, p / 1000) : a + (b - a) * p / 1000; };
function izler(k, el, degerler, etiket){
  const a = OLCEK[k].min(), b = OLCEK[k].max();
  el.innerHTML = degerler.filter(v => v >= a - 1e-6 && v <= b + 1e-6).map(v => `<span style="left:${(ileri(k, v) / 10).toFixed(2)}%">${etiket(v)}</span>`).join('');
}

// ── arayüz ──
let baslatildi = false;
export function baslat(){
  if(baslatildi || !$('kx')) return; baslatildi = true;
  // seçim listeleri
  $('kx-kamera').innerHTML = '<option value="">— Elle —</option>' + BRANDS.map(b => `<optgroup label="${esc(b)}">${CAMERAS.filter(c => c.brand === b).map(c => `<option value="${esc(c.id)}">${esc(b + ' ' + c.model)}</option>`).join('')}</optgroup>`).join('');
  $('kx-sensor').innerHTML = Object.entries(SENSORLER).map(([k, v]) => `<option value="${esc(k)}">${esc(v.ad)}</option>`).join('');
  $('kx-konu').innerHTML = Object.entries(KONULAR).map(([k, v]) => `<option value="${k}">${esc(v.ad)}</option>`).join('');
  $('kx-hareket').innerHTML = Object.entries(HAREKET).map(([k, v]) => `<option value="${k}">${esc(v[0])}</option>`).join('');
  $('kx-sahne').innerHTML = SCENES.map(s => `<option value="${s.id}">${esc(SAHNE_AD[s.id] || s.id)}</option>`).join('');
  $('kx-bd').innerHTML = Object.entries(BD_AD).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
  $('kx-nd').innerHTML = ND_FILTERS.map(n => `<option value="${n.id}">${n.id === 'none' ? 'Yok' : n.id === 'vnd' ? 'Değişken ND' : esc(n.label) + ' (' + tr(n.stops, n.stops % 1 ? 1 : 0) + ' durak)'}</option>`).join('');
  $('kx-hazir').innerHTML = HAZIRLAR.map((h, i) => `<button type="button" data-i="${i}">${esc(h[0])}</button>`).join('');
  izler('d', $('kx-d-iz'), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(m => m * 100 / INC), v => Math.round(v * INC / 100) + ' m');

  const sec = (id, alan, sayi) => $(id).addEventListener('change', e => { S[alan] = sayi ? Number(e.target.value) : e.target.value; ciz(); });
  sec('kx-sensor', 'sensor'); sec('kx-konu', 'konu'); sec('kx-hareket', 'hareket');
  sec('kx-bd', 'bd'); sec('kx-nd', 'nd'); sec('kx-vsis', 'vSis'); sec('kx-profil', 'profil');
  $('kx-sahne').addEventListener('change', e => { S.sahne = e.target.value; const s = SCENES.find(x => x.id === S.sahne); if(s) S.isikK = s.kelvin; S.isikEv = 0; ciz(); });
  $('kx-kamera').addEventListener('change', e => {
    S.kamera = e.target.value; S.lens = '';
    const c = CAMERAS.find(x => x.id === S.kamera);
    if(c){ S.sensor = c.sensor; if(c.fixedLens){ const l = lensesForCamera(c)[0]; if(l) lensUygula(l); } }
    if(!logProfilesFor(c).some(p => p.id === S.profil)) S.profil = 'standard';
    ciz();
  });
  $('kx-lens').addEventListener('change', e => { const l = lensesForCamera(CAMERAS.find(x => x.id === S.kamera)).find(x => x.id === e.target.value); if(l) lensUygula(l); else S.lens = ''; ciz(); });
  function lensUygula(l){ S.lens = l.id; if(l.sensor) S.sensor = l.sensor; S.f = sinir(S.f, l.minFocal, l.maxFocal); S.n = l.fixedAperture ? maxApertureAt(l, S.f) : Math.max(S.n, maxApertureAt(l, S.f)); }
  // kaydırıcılar
  $('kx-d').addEventListener('input', e => { S.d = Math.round(geri('d', +e.target.value)); ciz(); });
  $('kx-f').addEventListener('input', e => {
    const eski = S.f; let v = geri('f', +e.target.value); v = v < 10 ? Math.round(v * 10) / 10 : Math.round(v);
    S.f = v; if(S.sabit && eski) S.d = sinir(Math.round(S.d * v / eski), 10, 400);
    const h = hesap(); if(h.lens) S.n = Math.max(S.n, maxApertureAt(h.lens, v)); ciz();
  });
  $('kx-n').addEventListener('input', e => { const v = geri('n', +e.target.value); S.n = Math.round(Math.pow(2, Math.round(Math.log2(v) * 6) / 6) * 10) / 10; ciz(); });
  $('kx-isik-ev').addEventListener('input', e => { S.isikEv = +e.target.value; ciz(); });
  $('kx-isik-k').addEventListener('input', e => { S.isikK = +e.target.value; ciz(); });
  $('kx-bd-k').addEventListener('input', e => { S.bdK = +e.target.value; ciz(); });
  $('kx-vnd').addEventListener('input', e => { S.vnd = +e.target.value; ciz(); });
  $('kx-cpl-a').addEventListener('input', e => { S.cplA = +e.target.value; ciz(); });
  $('kx-ozel-g').addEventListener('input', e => { S.ozelG = sinir(+e.target.value || 1, 1, 100); ciz(); });
  $('kx-ozel-y').addEventListener('input', e => { S.ozelY = sinir(+e.target.value || 1, 1, 100); ciz(); });
  // düğmeler ve anahtarlar
  const anahtar = (id, alan) => $(id).addEventListener('click', () => { S[alan] = !S[alan]; ciz(); });
  anahtar('kx-sabit', 'sabit'); anahtar('kx-tripod', 'tripod'); anahtar('kx-cpl', 'cpl'); anahtar('kx-uv', 'uv'); anahtar('kx-lut', 'lut'); anahtar('kx-patlak-g', 'patlak');
  document.querySelectorAll('[data-kx-cekim]').forEach(b => b.addEventListener('click', () => { S.cekim = b.dataset.kxCekim; if(S.cekim === 'video') S.vT = shutter180(S.vSis, S.fps); ciz(); }));
  document.querySelectorAll('[data-kx-mod]').forEach(b => b.addEventListener('click', () => { S.mod = b.dataset.kxMod; ciz(); }));
  document.querySelectorAll('[data-kx-hist]').forEach(b => b.addEventListener('click', () => { S.histMod = b.dataset.kxHist; ciz(); }));
  document.querySelectorAll('[data-kx-gor]').forEach(b => b.addEventListener('click', async () => { S.gorunum = b.dataset.kxGor; ciz(); if(await gorunumHazirla(S.gorunum)) ciz(); }));
  new ResizeObserver(() => { if(S.gorunum !== 'cizim') fotoCiz(hesap()); }).observe($('kx-foto').parentNode);
  if(S.gorunum !== 'cizim') gorunumHazirla(S.gorunum).then(() => ciz());
  $('kx-vsis').addEventListener('change', e => { S.vSis = e.target.value; S.fps = VIDEO_SYSTEMS[S.vSis].fps[0]; S.vT = shutter180(S.vSis, S.fps); ciz(); });
  $('kx-fps').addEventListener('change', e => { S.fps = +e.target.value; S.vT = shutter180(S.vSis, S.fps); ciz(); });
  // pozlama üçgeni: enstantane ve ISO kaydırıcıları listelerin sırasını izler
  $('kx-t').addEventListener('input', e => { const L = enstListe(); const v = L[sinir(+e.target.value, 0, L.length - 1)]; if(S.cekim === 'video') S.vT = v; else S.t = v; ciz(); });
  $('kx-iso').addEventListener('input', e => { const L = isoListesi(); S.iso = L[sinir(+e.target.value, 0, L.length - 1)]; if(S.cekim === 'video') S.isoOto = false; ciz(); });
  $('kx-iso-oto-g').addEventListener('click', () => { S.isoOto = !S.isoOto; ciz(); });
  $('kx-hiper').addEventListener('click', () => { const h = hesap(); if(h.hiper <= SAHNE) { S.d = Math.round(h.hiper); ciz(); } });
  $('kx-hazir').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if(!b) return; const [, f, n, d, s] = HAZIRLAR[+b.dataset.i]; Object.assign(S, { f, n, d, sensor: s, kamera: '', lens: '' }); ciz(); });
  $('kx-dogru').addEventListener('click', dogruPozla);
  $('kx-indir').addEventListener('click', indir);
  $('kx-sifirla').addEventListener('click', () => { Object.assign(S, VARSAYILAN); ciz(); });
  // şemada konuyu sürükleme (fare ve dokunma)
  const sema = $('kx-sema');
  const tasi = e => { const p = sema.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const m = sema.getScreenCTM(); if(!m) return; const x = p.matrixTransform(m.inverse()).x; S.d = Math.round(sinir(x, 10, 400)); ciz(); };
  sema.addEventListener('pointerdown', e => { sema.setPointerCapture(e.pointerId); tasi(e); });
  sema.addEventListener('pointermove', e => { if(sema.hasPointerCapture(e.pointerId)) tasi(e); });
  sema.addEventListener('keydown', e => { const a = { ArrowRight: 4, ArrowLeft: -4, ArrowUp: 4, ArrowDown: -4 }[e.key]; if(a){ e.preventDefault(); S.d = sinir(S.d + (e.shiftKey ? a * 5 : a), 10, 400); ciz(); } });
  // hazır çekimler: tek dokunuşla sahne, kadraj ve pozlama
  $('kx-dene').addEventListener('click', e => {
    const b = e.target.closest('[data-dene]'), d = b && DENE[b.dataset.dene]; if(!d) return;
    Object.assign(S, { kamera: '', lens: '', sensor: '35mm (full frame)', cekim: 'foto', mod: 'M', nd: 'none', cpl: false, uv: false, bd: 'auto', profil: 'standard', isikEv: 0, hareket: 'yok', tripod: false, konu: 'insan', iso: 100 }, d);
    S.isikK = (SCENES.find(x => x.id === S.sahne) || SCENES[0]).kelvin;
    dogruPozla(); S.dene = b.dataset.dene; denesiz = true; ciz();
  });
  sekmeKur($('kx').querySelector('.kx-sekmeler'));
  ciz();
}
const DENE = {
  portre: { sahne: 'golden', f: 85, n: 1.8, d: 138 },
  manzara: { sahne: 'summer', f: 24, n: 11, d: 197, tripod: true },
  gece: { sahne: 'night', f: 35, n: 1.8, d: 98, iso: 1600, tripod: true },
  hareket: { sahne: 'overcast', f: 50, n: 8, d: 157, hareket: 'bisiklet', mod: 'S', t: 1 / 30, tripod: true }
};
let denesiz = false;
// sekme düzeni: ok tuşlarıyla gezilir, aynı anda tek bölüm açıktır
function sekmeKur(liste){
  const T = [...liste.querySelectorAll('[role=tab]')];
  const ac = (t, odak) => { T.forEach(x => { const a = x === t; x.setAttribute('aria-selected', a); x.tabIndex = a ? 0 : -1; $(x.getAttribute('aria-controls')).hidden = !a; }); if(odak) t.focus(); };
  T.forEach((t, i) => {
    t.addEventListener('click', () => ac(t));
    t.addEventListener('keydown', e => { const y = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if(y){ e.preventDefault(); ac(T[(i + y + T.length) % T.length], true); } });
  });
}

function dogruPozla(){
  const h = hesap(), taban = h.sahne.ev + S.isikEv - (S.cpl ? CPL_LOSS : 0);
  if(h.video){
    const fazla = taban - cameraEV(h.n, h.t, 100), nd = pickNd(fazla);
    S.nd = nd.id; if(!S.isoOto) S.iso = nearestIso(100 * Math.pow(2, nd.stops - fazla), h.minIso);
  } else if(S.mod === 'S'){
    // önce diyafram, o yetmezse ISO, ışık fazlaysa ND
    const ev = taban - h.ndDurak, gerekIso = 100 * Math.pow(2, Math.log2(h.nMin * h.nMin / h.t) - ev);
    if(gerekIso > Math.max(S.iso, h.minIso)) S.iso = nearestIso(gerekIso, h.minIso);
    const fazla = ev - (Math.log2(22 * 22 / h.t) - Math.log2(Math.max(S.iso, h.minIso) / 100));
    if(fazla > 0.15){ const nd = pickNd(fazla + h.ndDurak); S.nd = nd.id; }
  } else {
    let ev = taban - h.ndDurak, t = correctShutter(ev, h.n, S.iso);
    if(t < 1 / 8000){ const nd = pickNd(Math.log2(1 / 8000 / t) + h.ndDurak); S.nd = nd.id; ev = taban - nd.stops; t = correctShutter(ev, h.n, S.iso); }
    if(S.mod === 'M') S.t = nearestShutter(t);
  }
  ciz();
}

async function indir(){
  const b = $('kx-indir'), eski = b.textContent; b.disabled = true; b.textContent = 'Hazırlanıyor…';
  try{
    const h = hesap();
    let c;
    if(S.gorunum !== 'cizim'){ const k = $(S.gorunum === 'foto' ? 'kx-foto' : 'kx-sokak'); c = document.createElement('canvas'); c.width = 1800; c.height = 1200; c.getContext('2d').drawImage(k, 0, 0, 1800, 1200); }
    else c = await rasterle(monitorSVG(h, { hud: false, kimlik: 'i' }), 1800, 1200);
    const g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 1200 - 64, 1800, 64);
    g.fillStyle = '#fff'; g.font = '28px ui-monospace, Menlo, monospace'; g.textBaseline = 'middle';
    g.fillText(`${tr(h.f, h.f < 10 ? 1 : 0)} mm  ${fs(h.n)}  ${enst(h.t)}  ISO ${Math.round(h.iso)}`, 32, 1200 - 32);
    g.textAlign = 'right'; g.fillStyle = '#ffc61e'; g.fillText('EFOT · Atölye', 1800 - 32, 1200 - 32);
    const a = document.createElement('a'); a.download = 'efot-atolye-kare.png'; a.href = c.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
  }catch(_){ b.textContent = 'İndirilemedi'; setTimeout(() => { b.textContent = eski; }, 2000); b.disabled = false; return; }
  b.textContent = eski; b.disabled = false;
}


// ── "Bu karede": her ayarın bu karedeki etkisi (eski Pozlama üçgeni notları, yeni ayarlara uyarlandı) ──
function notlar(h){
  const N = fs(h.n), t = h.t, ts = enst(h.t) + (h.t < 1 ? ' sn' : ''), iso = Math.round(h.iso);
  const aralik = h.sonsuz ? `${uzunluk(h.yakin)} ötesindeki her şey` : `${uzunluk(h.yakin)} ile ${uzunluk(h.uzak)} arası`;
  $('kx-not-n').textContent = h.n <= 2 ? `${N} çok geniş bir açıklık: bol ışık girer, alan derinliği çok sığdır; konu net, arkadaki ışıklar yumuşak lekelere dönüşür. Net alan: ${aralik}.`
    : h.n <= 5.6 ? `${N} orta bir açıklık: konu net, arka plan hâlâ biraz yumuşak. Net alan: ${aralik}.`
    : `${N} küçük bir açıklık: az ışık girer ama sahnenin büyük kısmı nettir. Net alan: ${aralik}.` + (h.n > h.kirinimF ? ' Bu açıklıkta kırınım netliği azaltmaya başlar.' : '');
  const [, hiz] = HAREKET[S.hareket] || HAREKET.yok, yol = hiz * t;
  const tit = h.titreme ? ' Makine elde olduğu için bütün kare titremeden bulanıklaşır; tripodu açıp farkı gör.' : (S.tripod && t > 1 / h.titremeSiniri ? ' Tripod sayesinde sabit olan her şey net kalır.' : '');
  $('kx-not-t').textContent = (h.video ? `${ts}, ${S.fps} kare/sn ile çekimde: ` : '') + (!hiz
      ? (t <= 1 / 500 ? `${ts} çok kısa: hareket eden her şey donar, karşılığında sensöre az ışık ulaşır.` : `${ts}: konu durağan; uzun pozlamada bile net kalır.`)
      : yol * INC < 2 ? `${ts} hareketi donduruyor: konu bu sürede yalnızca ${uzunluk(yol)} yol alır.`
      : `${ts}: konu deklanşör açıkken ${uzunluk(yol)} yol alır ve karede bir iz bırakır.`) + tit;
  $('kx-not-iso').textContent = iso <= 200 ? `ISO ${iso}: sensör en temiz hâlinde, gren neredeyse yok. Karşılığında bol ışık ister.`
    : iso <= 1600 ? `ISO ${iso}: sensör ${tr(iso / 100)} kat hassas. Karanlıkta işe yarar, koyu alanlarda hafif bir gren başlar.`
    : `ISO ${iso}: sensör ${tr(iso / 100)} kat hassas. Gece çekmeyi mümkün kılar ama gren belirginleşir.` + (h.crop > 1.5 ? ' Küçük sensörde gren daha çabuk görünür.' : '');
  const ndAd = S.nd === 'vnd' ? 'Değişken ND' : (ND_FILTERS.find(x => x.id === S.nd) || {}).label;
  $('kx-not-nd').textContent = !h.ndDurak && !S.cpl
    ? 'Filtre yok. Gündüz uzun pozlama denersen kare beyaza patlar; bir ND filtre takıp yeniden dene.'
    : (h.ndDurak ? `${ndAd}: objektife giren ışığı ${tr(h.ndDurak, h.ndDurak % 1 ? 1 : 0)} durak azaltır; renkleri değiştirmeyen koyu bir cam gibidir.` + (t >= 1 ? ` Bu sayede ${ts} pozlayabiliyorsun: hareket eden her şey iz bırakır.` + (!S.tripod ? ' Bu sürede tripod şart.' : '') : '') : '')
      + (S.cpl ? ` Polarize filtre ${tr(CPL_LOSS, 1)} durak ışık alır; ${S.cplA > 60 ? 'bu açıda gökyüzünü koyulaştırıp yansımaları keser.' : 'döndürdükçe etkisi artar.'}` : '');
  $('kx-not-genel').textContent = Math.abs(h.pozFark) < 0.5
    ? 'Pozlama dengede. Bir ayarı oynatırsan ötekini ters yönde aynı kadar kaydır.'
    : h.pozFark > 0 ? `Kare ${tr(h.pozFark, 1)} durak fazla ışık alıyor: açık alanlar patlar. Enstantaneyi kısalt, diyaframı kıs ya da ISO'yu düşür.`
    : `Kare ${tr(-h.pozFark, 1)} durak az ışık alıyor: karanlıkta ayrıntı kaybolur. Enstantaneyi uzat, diyaframı aç ya da ISO'yu yükselt.`;
}

// ── her değişiklikte arayüzü ve çizimleri güncelle ──
let olcZ;
function ciz(){
  let h = hesap();
  if(h.lens && !h.sabitOdak) S.f = sinir(S.f, h.lens.minFocal, h.lens.maxFocal);
  if(h.sabitOdak) S.f = h.lens.minFocal;
  S.n = Math.max(S.n, h.nMin);
  h = hesap(); H0 = h;
  // seçimler
  $('kx-kamera').value = S.kamera;
  const lensEl = $('kx-lens');
  lensEl.disabled = !h.kamera;
  lensEl.innerHTML = (h.kamera && h.kamera.fixedLens ? '' : '<option value="">— Elle —</option>') + [...new Set(h.lensler.map(l => l.maker))].map(m => `<optgroup label="${esc(m)}">${h.lensler.filter(l => l.maker === m).map(l => `<option value="${esc(l.id)}">${esc(m + ' ' + yerel(l.name))}</option>`).join('')}</optgroup>`).join('');
  lensEl.value = S.lens;
  $('kx-lens-bilgi').hidden = !h.lens;
  if(h.lens) $('kx-lens-bilgi').textContent = `${h.lens.maker} · ${h.sabitOdak ? tr(h.lens.minFocal, h.lens.minFocal % 1 ? 1 : 0) + ' mm' : h.lens.minFocal + '–' + h.lens.maxFocal + ' mm'} · ${h.lens.apertureWide === h.lens.apertureTele ? 'f/' + tr(h.lens.apertureWide, 1) : 'f/' + tr(h.lens.apertureWide, 1) + '–' + tr(h.lens.apertureTele, 1)}${h.kamera ? ' · ' + h.kamera.brand + ' ' + h.kamera.model : ''}`;
  $('kx-sensor').value = S.sensor; $('kx-ozel').hidden = S.sensor !== 'Custom'; $('kx-ozel-g').value = S.ozelG; $('kx-ozel-y').value = S.ozelY;
  $('kx-konu').value = S.konu; $('kx-hareket').value = S.hareket;
  // kaydırıcılar ve izleri
  const kay = (id, k, v) => { const el = $(id); el.min = 0; el.max = 1000; el.value = Math.round(ileri(k, v)); };
  kay('kx-d', 'd', S.d); kay('kx-f', 'f', S.f); kay('kx-n', 'n', h.n);
  $('kx-f').disabled = h.sabitOdak; $('kx-n').disabled = !!(h.lens && h.lens.fixedAperture) || (!h.video && S.mod === 'S');
  $('kx-n-oto').hidden = h.video || S.mod !== 'S';
  izler('f', $('kx-f-iz'), h.lens && !h.sabitOdak ? [...new Set([h.lens.minFocal, ...ODAK_IZ.filter(v => v > h.lens.minFocal * 1.15 && v < h.lens.maxFocal / 1.15), h.lens.maxFocal])] : ODAK_IZ, v => tr(v));
  izler('n', $('kx-n-iz'), DIY_IZ, v => tr(v, v % 1 ? 1 : 0));
  $('kx-d-v').textContent = uzunluk(S.d); $('kx-f-v').textContent = tr(h.f, h.f < 10 ? 1 : 0) + ' mm'; $('kx-n-v').textContent = fs(h.n);
  $('kx-esd').textContent = Math.abs(h.crop - 1) > 0.01 ? `≈ ${Math.round(h.f * h.crop)} mm tam kare karşılığı` : 'Tam kare: kırpma yok';
  $('kx-kirinim').hidden = !(h.n > h.kirinimF);
  $('kx-kirinim').textContent = `Bu sensörde f/${tr(h.kirinimF, 1)} sonrasında kırınım netliği azaltabilir.`;
  // şema ve kartlar
  semaCiz(h);
  $('kx-yakin').textContent = uzunluk(h.yakin); $('kx-uzak').textContent = h.sonsuz ? '∞' : uzunluk(h.uzak);
  $('kx-toplam').textContent = h.sonsuz ? '∞' : uzunluk(h.toplam); $('kx-hiperv').textContent = uzunluk(h.hiper);
  $('kx-karakter').textContent = h.karakter;
  const hb = $('kx-hiper'); hb.disabled = h.hiper > SAHNE;
  hb.title = h.hiper <= SAHNE ? 'Hiperfokal mesafeye odaklan: bu mesafenin yarısından sonsuza kadar her şey net olur.' : `Hiperfokal mesafe (${uzunluk(h.hiper)}) şemanın dışında kalıyor.`;
  // ışık
  $('kx-sahne').value = S.sahne; $('kx-isik-ev').value = S.isikEv; $('kx-isik-ev-v').textContent = (S.isikEv > 0 ? '+' : S.isikEv < 0 ? '−' : '') + tr(Math.abs(S.isikEv), 1) + ' EV';
  $('kx-isik-k').value = S.isikK; $('kx-isik-k-v').textContent = S.isikK + ' K';
  // çekim
  document.querySelectorAll('[data-kx-cekim]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kxCekim === S.cekim));
  $('kx-video-ayar').hidden = !h.video;
  document.querySelectorAll('[data-kx-mod]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kxMod === S.mod));
  $('kx-modlar').hidden = h.video; $('kx-video-et').hidden = !h.video;
  // enstantane kaydırıcısı
  const eL = enstListe(), eI = yakinIndeks(eL, h.t), et = $('kx-t');
  et.min = 0; et.max = eL.length - 1; et.value = eI; et.disabled = !h.video && S.mod === 'A';
  $('kx-t-v').textContent = enst(h.t) + (h.t < 1 ? ' sn' : '');
  $('kx-t-oto').hidden = h.video || S.mod !== 'A';
  listeIzleri($('kx-t-iz'), eL, v => enstK(v), v => h.video ? true : [1 / 8000, 1 / 1000, 1 / 125, 1 / 15, 1, 30].some(x => Math.abs(x - v) < 1e-9));
  // ISO kaydırıcısı
  const iL = isoListesi(), it = $('kx-iso');
  it.min = 0; it.max = iL.length - 1; it.value = yakinIndeks(iL, h.iso); it.disabled = h.otoKullan;
  $('kx-iso-v').textContent = h.otoKullan ? String(h.otoIso.display) : String(Math.max(S.iso, h.minIso));
  $('kx-iso-oto').hidden = !h.otoKullan;
  $('kx-iso-oto-g').hidden = !h.video; $('kx-iso-oto-g').setAttribute('aria-checked', String(!!S.isoOto));
  listeIzleri($('kx-iso-iz'), iL, v => v >= 1000 ? tr(v / 1000, v % 1000 ? 1 : 0) + 'K' : String(v), (v, i) => i === 0 || i === iL.length - 1 || [100, 400, 1600, 6400].includes(v));
  // ışık ölçer
  const o = h.pozFark, oc = sinir(o, -3, 3);
  $('kx-olcer-ok').style.left = ((oc + 3) / 6 * 100) + '%';
  $('kx-olcer-v').textContent = Math.abs(o) < 0.17 ? 'Doğru pozlama' : (o > 0 ? '+' : '−') + tr(Math.abs(o), 1) + ' durak ' + (o > 0 ? 'fazla ışık' : 'az ışık');
  $('kx-olcer').dataset.durum = Math.abs(o) < 0.5 ? 'iyi' : Math.abs(o) < 2 ? 'orta' : 'kotu';
  $('kx-vsis').value = S.vSis;
  $('kx-fps').innerHTML = VIDEO_SYSTEMS[S.vSis].fps.map(v => `<option value="${v}">${v} kare/sn</option>`).join(''); $('kx-fps').value = String(S.fps);
  const ideal = shutter180(S.vSis, S.fps); $('kx-180').textContent = (Math.abs(Math.log2(S.vT / ideal)) < 0.2 ? '✓ ' : '') + `180° kuralı: ideal ${enstK(ideal)} sn`;
  $('kx-profil').innerHTML = '<option value="standard">Standart (Rec.709)</option>' + h.profiller.map(p => `<option value="${esc(p.id)}">${esc(p.name === 'Log' && !h.kamera ? 'Log (düz)' : p.name)}</option>`).join('');
  $('kx-profil').value = h.log ? S.profil : 'standard';
  $('kx-log').hidden = !h.log; $('kx-log-not').textContent = h.log ? `Log: ISO ${h.minIso} ve üzeri · yaklaşık 1 durak parlak pozla (ETTR).` : '';
  $('kx-bd').value = S.bd; $('kx-bd-k-sat').hidden = S.bd !== 'kelvin'; $('kx-bd-k').value = S.bdK; $('kx-bd-k-v').textContent = S.bdK + ' K';
  // filtreler
  $('kx-nd').value = S.nd; $('kx-vnd-sat').hidden = S.nd !== 'vnd'; $('kx-vnd').value = S.vnd; $('kx-vnd-v').textContent = tr(S.vnd, 1) + ' durak';
  $('kx-cpl-sat').hidden = !S.cpl; $('kx-cpl-a').value = S.cplA; $('kx-cpl-a-v').textContent = S.cplA + '°';
  $('kx-kayip').textContent = h.filtreDurak > 0 ? `Işık kaybı: ${tr(h.filtreDurak, h.filtreDurak % 1 ? 1 : 0)} durak` : '';
  $('kx-dogru').hidden = !(h.video || S.mod !== 'A');
  // uyarılar
  const uyari = [];
  if(h.titresim) uyari.push(`Yapay ışıkta titreme olabilir (${h.sebeke} Hz). Daha iyisi: ${S.vSis === 'PAL' ? '1/50, 1/100' : '1/60, 1/120'}.`);
  if(h.otoKullan && h.otoIso.atLimit) uyari.push(`Otomatik ISO sınırda (${h.otoIso.display}).`);
  if(h.titreme) uyari.push(`Tripodsuz bu enstantanede el titremesi kareye yansır; 1/${h.titremeSiniri} sn ya da daha hızlı çek.`);
  const hiz = HAREKET[S.hareket][1]; if(hiz && !h.video && h.t > 1 / 500) { const iz = hiz * h.t * INC; if(iz > 2) uyari.push(`Konu enstantane açıkken yaklaşık ${uzunluk(hiz * h.t)} yol alıyor; hareketi dondurmak için daha hızlı enstantane seç.`); }
  $('kx-uyari').innerHTML = uyari.map(u => `<p>${esc(u)}</p>`).join('');
  notlar(h);
  // anahtarlar
  // kapalı sekmede varsayılandan farklı bir ayar varsa sekmede nokta görünür
  const nokta = (id, v) => $(id).classList.toggle('degisti', !!v);
  nokta('kx-s-isik', S.sahne !== VARSAYILAN.sahne || S.isikEv || S.konu !== 'insan' || S.hareket !== 'yok' || S.tripod);
  nokta('kx-s-makine', S.kamera || S.sensor !== VARSAYILAN.sensor || h.video || S.sabit);
  nokta('kx-s-filtre', S.nd !== 'none' || S.cpl || S.uv || S.bd !== 'auto' || h.log);
  // elle bir ayar değişince hazır çekim işareti kalkar
  if(denesiz) denesiz = false; else S.dene = '';
  document.querySelectorAll('[data-dene]').forEach(b => b.setAttribute('aria-pressed', b.dataset.dene === S.dene));
  const ac = (id, v) => $(id).setAttribute('aria-checked', String(!!v));
  ac('kx-sabit', S.sabit); ac('kx-tripod', S.tripod); ac('kx-cpl', S.cpl); ac('kx-uv', S.uv); ac('kx-lut', S.lut); ac('kx-patlak-g', S.patlak);
  document.querySelectorAll('[data-kx-hist]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kxHist === S.histMod));
  // monitör: çizim, fotoğraf ya da 3B sokak
  const gor = S.gorunum;
  document.querySelectorAll('[data-kx-gor]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kxGor === gor));
  $('kx-monitor').hidden = gor !== 'cizim'; $('kx-foto').hidden = gor !== 'foto'; $('kx-sokak').hidden = gor !== 'sokak';
  document.querySelectorAll('.kx-basit').forEach(n => { n.hidden = n.previousElementSibling && n.previousElementSibling.hidden; });
  if(gor === 'cizim'){
    $('kx-yukleniyor').hidden = true;
    $('kx-monitor').innerHTML = monitorSVG(h);
    $('kx-monitor-not').textContent = h.sahne.palette.indoor ? 'Önizleme: ışıklar konunun yaklaşık 2 m, perde 4,5 m arkasında.' : 'Önizleme: ışıklar konunun yaklaşık 2 m, ağaçlar 4,5 m arkasında.';
    clearTimeout(olcZ); olcZ = setTimeout(() => olc(h), 90);
  } else if(gor === 'foto'){
    $('kx-monitor-not').textContent = 'Fotoğraf: Alsancak\'ta bir sokak; 50 mm, model 5 m\'de, bisikletli 20 km/sa hızla geçiyor. Bu görünümde diyafram, enstantane, ISO, ışık ve filtreler çalışır; odak uzaklığı, mesafe ve konu seçimi sabittir.';
    if(fotoCam) fotoCiz(h);
  } else {
    const F = sinir(h.f * h.crop, 12, 400), sinirda = S.d * 0.0254 > sokakUzak(F);
    $('kx-monitor-not').textContent = '3B sokak: odak uzaklığı, mesafe ve diyaframla perspektif ve netlik; konu her zaman aynı model, pozlama bu görünümde otomatik.' + (sinirda ? ` Fotoğrafın kapsadığı alan nedeniyle kamera en fazla ${tr(sokakUzak(F), 1)} m geri gidebiliyor.` : '');
    if(sokakCam) fotoCiz(h);
  }
  if(!S.patlak) $('kx-patlak').hidden = true;
  kaydet();
}
