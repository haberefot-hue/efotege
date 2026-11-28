// ─────────────────────────────────────────────────────────────
// EFOT · Güneş ve gölge
// Uydu haritası üzerinde güneşin yönü, yüksekliği ve gölgeler.
// Bina gölgeleri OpenStreetMap bina verisinden (Overpass API) hesaplanır;
// kullanıcı kendi nesnesini de çizip yüksekliğini verebilir.
// Harita Leaflet ile çizilir: WebGL gerektirmez.
// ─────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const tr = (v, d = 0) => Number(v).toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: d });
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const R = Math.PI / 180;
const TZ = 3;   // Türkiye saati (UTC+3), yıl boyu
const KAYIT = 'efot-gunes';
const ayar = (() => { try{ return JSON.parse(localStorage.getItem(KAYIT) || '{}'); }catch(_){ return {}; } })();
const kaydet = () => { try{ localStorage.setItem(KAYIT, JSON.stringify(ayar)); }catch(_){} };

const YERLER = [
  { id: 'kampus', ad: 'Ege Üniversitesi kampüsü', lat: 38.4566, lon: 27.2259, z: 18.5 },
  { id: 'kordon', ad: 'Kordon, Alsancak', lat: 38.4370, lon: 27.1410, z: 18.5 },
  { id: 'saat', ad: 'Konak Saat Kulesi', lat: 38.4189, lon: 27.1287, z: 18.5 },
  { id: 'kemeralti', ad: 'Kemeraltı', lat: 38.4199, lon: 27.1340, z: 18.5 },
  { id: 'asansor', ad: 'Tarihi Asansör', lat: 38.4060, lon: 27.1190, z: 18.5 },
  { id: 'alacati', ad: 'Alaçatı', lat: 38.2660, lon: 26.3740, z: 18.5 },
  { id: 'sirince', ad: 'Şirince', lat: 37.9440, lon: 27.4310, z: 18.5 }
];

// ── Güneşin konumu (NOAA yaklaşıklığı; yükseklik ve yön ~1 dakikalık doğruluk) ──
function gunes(t, lat, lon){
  const n = t / 864e5 + 2440587.5 - 2451545;
  const L = (280.46 + 0.9856474 * n) % 360, g = (357.528 + 0.9856003 * n) % 360;
  const lam = L + 1.915 * Math.sin(g * R) + 0.02 * Math.sin(2 * g * R);
  const eps = 23.439 - 0.0000004 * n;
  const ra = Math.atan2(Math.cos(eps * R) * Math.sin(lam * R), Math.cos(lam * R)) / R;
  const dec = Math.asin(Math.sin(eps * R) * Math.sin(lam * R));
  const gmst = (18.697374558 + 24.06570982441908 * n) % 24;
  const H = (((gmst * 15 + lon - ra) % 360 + 540) % 360 - 180) * R, f = lat * R;
  const alt = Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(H)) / R;
  const az = (Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(f) - Math.tan(dec) * Math.cos(f)) / R + 180 + 360) % 360;
  return { alt, az };
}
// gece yarısından itibaren dakika → zaman damgası (Türkiye saati)
const gunBasi = tarih => { const [y, m, d] = tarih.split('-').map(Number); return Date.UTC(y, m - 1, d) - TZ * 3600e3; };
function gunTara(tarih, lat, lon){
  const t0 = gunBasi(tarih), h = [];
  for(let k = 0; k <= 1440; k++) h.push(gunes(t0 + k * 60e3, lat, lon));
  const gec = (esik, yukari) => { for(let k = 1; k <= 1440; k++){ const a = h[k - 1].alt, b = h[k].alt; if(yukari ? (a < esik && b >= esik) : (a >= esik && b < esik)) return k - 1 + (esik - a) / (b - a); } return null; };
  let tepe = 0; h.forEach((v, k) => { if(v.alt > h[tepe].alt) tepe = k; });
  return { h, tepe, dogus: gec(-0.833, true), batis: gec(-0.833, false),
    maviS: gec(-6, true), altinS: gec(-4, true), altinSBit: gec(6, true), altinA: gec(6, false), altinABit: gec(-4, false), maviABit: gec(-6, false) };
}
const saat = dk => dk == null ? '—' : String(Math.floor(dk / 60) % 24).padStart(2, '0') + ':' + String(Math.round(dk) % 60).padStart(2, '0');
const PUSULA = ['K', 'KKD', 'KD', 'DKD', 'D', 'DGD', 'GD', 'GGD', 'G', 'GGB', 'GB', 'BGB', 'B', 'BKB', 'KB', 'KKB'];
const yon = az => PUSULA[Math.round(az / 22.5) % 16];
const isikRengi = a => a < -6 ? '#141a33' : a < -4 ? '#2c4fa3' : a < 6 ? '#e9a23b' : '#f6d96b';

// ── metre ↔ enlem/boylam ──
const mLat = 1 / 111320, mLon = lat => 1 / (111320 * Math.cos(lat * R));

// ── Bina verisi: OpenStreetMap (Overpass) ──
let YEREL = false;   // önizleme: dış sunucuya bağlanılamıyorsa gömülü görüntü ve bina verisi
const BINA = new Map();   // id → { yol:[[lat,lon]…], h, tahmini }
const yuklenen = new Set();
function yukseklik(t){
  const sayi = v => { const m = String(v || '').replace(',', '.').match(/[\d.]+/); return m ? parseFloat(m[0]) : NaN; };
  let h = sayi(t.height || t['building:height']);
  if(isFinite(h) && h > 0) return { h, tahmini: false };
  const kat = sayi(t['building:levels']);
  if(isFinite(kat) && kat > 0) return { h: kat * 3.1 + (t['roof:levels'] ? sayi(t['roof:levels']) * 2.5 || 0 : 1), tahmini: false };
  const tur = t.building;
  const h0 = { house: 6.5, detached: 6.5, bungalow: 4, garage: 3, garages: 3, shed: 3, kiosk: 3, roof: 4, hut: 3, cabin: 4,
    apartments: 15, residential: 12, commercial: 12, office: 15, retail: 7, hotel: 15, university: 12, school: 10, hospital: 15,
    mosque: 12, church: 12, industrial: 9, warehouse: 8, service: 3 }[tur] || 9;
  return { h: h0, tahmini: true };
}
async function binaGetir(b, durum){
  // 0,005° ızgaraya oturt: aynı bölge tekrar indirilmez
  const A = 0.005, s = Math.floor(b.getSouth() / A) * A, w = Math.floor(b.getWest() / A) * A, n = Math.ceil(b.getNorth() / A) * A, e = Math.ceil(b.getEast() / A) * A;
  const anahtar = [s, w, n, e].map(v => v.toFixed(3)).join(',');
  if(yuklenen.has(anahtar)) return false;
  if((n - s) * (e - w) > 0.0004){ durum('Binaların gölgesi için biraz daha yakınlaştırın.'); return false; }
  yuklenen.add(anahtar); durum('Binalar yükleniyor…');
  const q = `[out:json][timeout:25];(way["building"](${s},${w},${n},${e});relation["building"]["type"="multipolygon"](${s},${w},${n},${e}););out geom tags;`;
  if(YEREL){ durum(''); return false; }
  const sunucular = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
  for(const url of sunucular){
    try{
      const kes = new AbortController(), sure = setTimeout(() => kes.abort(), 30000);
      const r = await fetch(url + '?data=' + encodeURIComponent(q), { signal: kes.signal }).finally(() => clearTimeout(sure));
      if(!r.ok) throw new Error(r.status);
      const j = await r.json();
      for(const el of j.elements || []){
        const t = el.tags || {}; if(t.building === 'no' || t['building:part']) continue;
        const yy = yukseklik(t);
        const ekle = (id, g) => { if(g && g.length > 2) BINA.set(id, { yol: g.map(p => [p.lat, p.lon]), ...yy }); };
        if(el.type === 'way') ekle('w' + el.id, el.geometry);
        else (el.members || []).filter(m => m.role === 'outer').forEach((m, i) => ekle('r' + el.id + '-' + i, m.geometry));
      }
      return true;
    }catch(err){ console.warn('Overpass', url, err); }
  }
  yuklenen.delete(anahtar); durum('Bina verisi şu an alınamadı; birazdan yeniden denenecek.');
  return false;
}

// ── Gölge geometrisi ──
// Bir çokgenin gölgesi: tabanı + her kenarın gölge yönünde süpürdüğü dörtgenler
function golgeCiz(g, noktalar, vx, vy){
  if(noktalar.length < 2) return;
  // her parça ayrı doldurulur: tuvalin kendisi yarı saydam olduğundan üst üste binen parçalar koyulaşmaz
  for(let i = 0; i < noktalar.length; i++){
    const a = noktalar[i], b = noktalar[(i + 1) % noktalar.length];
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(b.x + vx, b.y + vy); g.lineTo(a.x + vx, a.y + vy); g.closePath(); g.fill();
  }
  g.beginPath(); g.moveTo(noktalar[0].x, noktalar[0].y); for(let i = 1; i < noktalar.length; i++) g.lineTo(noktalar[i].x, noktalar[i].y); g.closePath(); g.fill();
}

let L = null, harita = null;
function leafletYukle(){
  if(window.L) return Promise.resolve(window.L);
  if(!document.querySelector('link[data-leaflet]')){ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'vendor/leaflet.css'; l.dataset.leaflet = '1'; document.head.appendChild(l); }
  return new Promise((ok, hata) => { const s = document.createElement('script'); s.src = 'vendor/leaflet.js'; s.onload = () => ok(window.L); s.onerror = hata; document.head.appendChild(s); });
}

const d = { direk: ayar.direk || 15, iz: ayar.iz !== false, tarih: null, dk: null, lat: 38.4566, lon: 27.2259, nesneler: ayar.nesneler || [], ciz: null, oynat: 0 };

export async function baslat(){
  if(harita){ setTimeout(() => harita.invalidateSize(), 50); return; }
  L = await leafletYukle();
  const simdi = new Date(Date.now() + TZ * 3600e3);
  d.tarih = simdi.toISOString().slice(0, 10);
  d.dk = simdi.getUTCHours() * 60 + simdi.getUTCMinutes();
  const yer = ayar.yer && isFinite(ayar.yer.lat) ? ayar.yer : YERLER[0];
  d.lat = yer.lat; d.lon = yer.lon;

  harita = L.map('gn-harita', { zoomControl: false, attributionControl: true, minZoom: 3, maxZoom: 20, zoomSnap: 0.5, tap: true })
    .setView([yer.lat, yer.lon], Math.max(18, yer.z || 18.5));
  L.control.zoom({ position: 'topright', zoomInTitle: 'Yakınlaştır', zoomOutTitle: 'Uzaklaştır' }).addTo(harita);
  harita.attributionControl.setPrefix(false);
  const uydu = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxNativeZoom: 19, maxZoom: 20, attribution: 'Uydu görüntüsü © Esri, Maxar, Earthstar Geographics' }).addTo(harita);
  const sokak = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxNativeZoom: 19, maxZoom: 20, attribution: '© OpenStreetMap katkıcıları' });
  // harita görüntüsü gelmezse (çevrimdışı ya da dış bağlantıya kapalı bir önizleme) boş bırakma, nedenini söyle
  let karoHata = 0, karoTamam = 0, uyarildi = false;
  const karoKontrol = () => {
    if(uyarildi || karoTamam || karoHata < 4) return; uyarildi = true;
    harita.getContainer().classList.add('gn-karosuz'); $('gn-durum').hidden = true;
    const onizleme = /claudeusercontent|claude\.ai/.test(location.hostname + document.referrer);
    yerelYukle();
    $('gn-karo-not').hidden = false;
    $('gn-karo-not').textContent = onizleme
      ? 'Bu önizleme dış harita sunucularına bağlanamıyor; uydu görüntüsü ve bina gölgeleri gerçek sitede görünür. Güneşin yönü ve çizdiğin nesnelerin gölgesi burada da çalışır.'
      : 'Harita görüntüsü yüklenemedi. Bağlantını kontrol et; güneşin yönü ve çizdiğin nesnelerin gölgesi yine çalışır.';
  };
  // Önizleme paketi: yalnızca dış bağlantıya kapalı önizlemede bulunur; gerçek sitede bu dosya yoktur
  async function yerelYukle(){
    try{
      const r = await fetch('gunes-yerel/paket.json'); if(!r.ok) return;
      const p = await r.json(); YEREL = true;
      p.yerler.forEach((y, i) => {
        L.imageOverlay(y.img, y.sinir, { attribution: 'Uydu görüntüsü © Esri, Maxar, Earthstar Geographics' }).addTo(harita);
        y.b.forEach(([tur, h, kat, k], j) => {
          const yol = []; for(let n = 0; n < k.length; n += 2) yol.push([k[n], k[n + 1]]);
          if(yol.length > 2) BINA.set('y' + i + '-' + j, { yol, ...yukseklik({ building: tur, height: h, 'building:levels': kat }) });
        });
      });
      harita.getContainer().classList.remove('gn-karosuz');
      $('gn-karo-not').textContent = 'Önizleme: bu sayfa dış harita sunucularına bağlanamadığı için yalnızca Kampüs ve Kordon çevresinin uydu görüntüsü ve binaları gömülü. Gerçek sitede her yer görünür.';
      setTimeout(() => { $('gn-karo-not').hidden = true; }, 9000);
      katman.ciz();
    }catch(_){}
  }
  [uydu, sokak].forEach(k => { k.on('tileerror', () => { karoHata++; karoKontrol(); }); k.on('tileload', () => { karoTamam++; }); });
  harita.attributionControl.addAttribution('Bina verisi © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> katkıcıları');

  // gölge ve güneş yönü katmanı
  const Katman = L.Layer.extend({
    onAdd(m){ this._c = L.DomUtil.create('canvas', 'gn-golge leaflet-zoom-hide'); m.getPanes().overlayPane.appendChild(this._c); m.on('moveend zoomend resize viewreset', this.ciz, this); m.on('move', this.ciz, this); this.ciz(); },
    onRemove(m){ L.DomUtil.remove(this._c); m.off('moveend zoomend resize viewreset move', this.ciz, this); },
    ciz(){ cizHepsi(this._c); }
  });
  const yonC = $('gn-yon');
  let GUN = null;
  const katman = new Katman().addTo(harita);

  function cizHepsi(c){
    const m = harita, boy = m.getSize(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const ust = m.containerPointToLayerPoint([0, 0]); L.DomUtil.setPosition(c, ust);
    c.width = boy.x * dpr; c.height = boy.y * dpr; c.style.width = boy.x + 'px'; c.style.height = boy.y + 'px';
    const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, boy.x, boy.y);
    const s = gunes(gunBasi(d.tarih) + d.dk * 60e3, d.lat, d.lon);
    yonCiz(s);
    if(s.alt <= 0.5){ izCiz(); return; }
    // 1 metre yüksekliğin gölgesi (metre): güneşin tersi yönünde
    const uz = Math.min(60, 1 / Math.tan(s.alt * R)), gx = -Math.sin(s.az * R) * uz, gy = -Math.cos(s.az * R) * uz;
    const merkez = m.getCenter(), p0 = m.latLngToContainerPoint(merkez);
    const pd = m.latLngToContainerPoint([merkez.lat + gy * mLat, merkez.lng + gx * mLon(merkez.lat)]);
    const vx1 = pd.x - p0.x, vy1 = pd.y - p0.y;   // 1 m yüksekliğin ekrandaki gölge vektörü
    const sinir = m.getBounds().pad(0.6);
    g.fillStyle = '#000';
    if(m.getZoom() >= 15){
      for(const b of BINA.values()){
        const ilk = b.yol[0]; if(!sinir.contains(ilk)) continue;
        b._ekran = b.yol.map(p => m.latLngToContainerPoint(p));
        golgeCiz(g, b._ekran, vx1 * b.h, vy1 * b.h);
      }
      // çatılar gölgede kalmasın: binaların kendi tabanları gölgeden çıkarılır
      g.globalCompositeOperation = 'destination-out';
      for(const b of BINA.values()){ if(!b._ekran || !sinir.contains(b.yol[0])) continue; g.beginPath(); b._ekran.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); g.fill(); b._ekran = null; }
      g.globalCompositeOperation = 'source-over';
    }
    for(const n of d.nesneler){
      const pts = n.yol.map(p => m.latLngToContainerPoint(p));
      if(pts.length === 1){ g.lineWidth = Math.max(3, 0.35 * Math.hypot(vx1, vy1) / uz); g.strokeStyle = '#000'; g.lineCap = 'round'; g.beginPath(); g.moveTo(pts[0].x, pts[0].y); g.lineTo(pts[0].x + vx1 * n.h, pts[0].y + vy1 * n.h); g.stroke(); }
      else golgeCiz(g, pts, vx1 * n.h, vy1 * n.h);
    }
    izCiz();
  }
  // ── Gölge izi: merkezdeki direğin ve çizilen nesnelerin gölgesi gün boyu nereye düşer ──
  function izCiz(){
    if(!GUN) return;
    const m = harita, boy = m.getSize(), g = yonC.getContext('2d'), cx = boy.x / 2, cy = boy.y / 2;
    const merkez = m.getCenter(), dogu = m.latLngToContainerPoint([merkez.lat, merkez.lng + 10 * mLon(merkez.lat)]);
    const pxM = (dogu.x - m.latLngToContainerPoint(merkez).x) / 10;   // 1 metre kaç piksel
    const vek = (v, h) => { const uz = h / Math.tan(v.alt * R); return [-Math.sin(v.az * R) * uz * pxM, Math.cos(v.az * R) * uz * pxM]; };
    const H = d.direk, simdi = gunes(gunBasi(d.tarih) + d.dk * 60e3, d.lat, d.lon), sinir = Math.max(boy.x, boy.y) * 1.5;
    g.save();
    // direğin gölge ucunun gün boyu çizdiği yay
    if(d.iz){
      g.strokeStyle = 'rgba(255,198,30,.85)'; g.lineWidth = 2; g.setLineDash([2, 5]); g.beginPath(); let ilk = true;
      for(let k = 0; k <= 1440; k += 5){ const v = GUN.h[k]; if(v.alt < 2){ ilk = true; continue; } const [x, y] = vek(v, H); if(Math.hypot(x, y) > sinir){ ilk = true; continue; } if(ilk){ g.moveTo(cx + x, cy + y); ilk = false; } else g.lineTo(cx + x, cy + y); }
      g.stroke(); g.setLineDash([]);
      // saat başları: gölgenin o saatteki yeri
      g.font = '700 12px Adventor, system-ui, sans-serif'; g.textAlign = 'center';
      const etiketler = [], yer = (x, y) => { if(etiketler.some(e => Math.hypot(e[0] - x, e[1] - y) < 24)) return false; etiketler.push([x, y]); return true; };
      for(let s0 = 0; s0 < 24; s0++){
        const v = GUN.h[s0 * 60]; if(v.alt < 2) continue;
        const [x, y] = vek(v, H); if(Math.hypot(x, y) > sinir) continue;
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + x, cy + y); g.stroke();
        g.fillStyle = '#ffc61e'; g.beginPath(); g.arc(cx + x, cy + y, 4, 0, 7); g.fill();
        const ux = x / (Math.hypot(x, y) || 1), uy = y / (Math.hypot(x, y) || 1);
        if(!yer(cx + x + ux * 14, cy + y + uy * 14)) continue;
        g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.85)'; g.strokeText(String(s0).padStart(2, '0'), cx + x + ux * 14, cy + y + uy * 14 + 4);
        g.fillStyle = '#fff'; g.fillText(String(s0).padStart(2, '0'), cx + x + ux * 14, cy + y + uy * 14 + 4);
      }
      // çizilen nesnelerin saatlik gölge çerçeveleri
      g.lineWidth = 1.5; g.setLineDash([5, 4]);
      for(const n of d.nesneler){
        const pts = n.yol.map(p => m.latLngToContainerPoint(p));
        for(let s0 = 6; s0 <= 20; s0++){
          const v = GUN.h[s0 * 60]; if(v.alt < 2) continue;
          const [x, y] = vek(v, n.h); if(Math.hypot(x, y) > sinir) continue;
          g.strokeStyle = 'rgba(255,198,30,.6)'; g.beginPath();
          if(pts.length === 1){ g.moveTo(pts[0].x, pts[0].y); g.lineTo(pts[0].x + x, pts[0].y + y); }
          else { pts.forEach((p, i) => i ? g.lineTo(p.x + x, p.y + y) : g.moveTo(p.x + x, p.y + y)); g.closePath(); }
          g.stroke();
          const uc = pts.reduce((a, p) => ({ x: a.x + p.x / pts.length, y: a.y + p.y / pts.length }), { x: 0, y: 0 });
          if(!yer(uc.x + x, uc.y + y)) continue;
          g.setLineDash([]); g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.85)'; g.strokeText(String(s0).padStart(2, '0'), uc.x + x, uc.y + y + 4); g.fillStyle = '#ffc61e'; g.fillText(String(s0).padStart(2, '0'), uc.x + x, uc.y + y + 4); g.setLineDash([5, 4]); g.lineWidth = 1.5;
        }
      }
      g.setLineDash([]);
    }
    // şu anki gölge: kalın siyah çizgi
    if(simdi.alt > 0.5){
      const [x, y] = vek(simdi, H), uz = Math.hypot(x, y), k = uz > sinir ? sinir / uz : 1;
      g.strokeStyle = '#000'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + x * k, cy + y * k); g.stroke();
      g.strokeStyle = '#ffc61e'; g.lineWidth = 2; g.beginPath(); g.arc(cx + x * k, cy + y * k, 7, 0, 7); g.stroke();
    }
    // direk
    g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill(); g.stroke();
    g.restore();
  }
  // güneş, doğuş ve batış yönleri: haritanın ortasından çizgiler
  function yonCiz(s){
    const boy = harita.getSize(), dpr = Math.min(2, window.devicePixelRatio || 1);
    yonC.width = boy.x * dpr; yonC.height = boy.y * dpr;
    const g = yonC.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, boy.x, boy.y);
    const cx = boy.x / 2, cy = boy.y / 2, r = Math.min(boy.x, boy.y) * 0.46;
    const cizgi = (az, renk, kalin, kesik, etiket) => {
      const x = cx + Math.sin(az * R) * r, y = cy - Math.cos(az * R) * r;
      g.save(); g.strokeStyle = renk; g.lineWidth = kalin; g.setLineDash(kesik ? [7, 6] : []); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 4;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke(); g.restore();
      if(etiket){ g.save(); g.font = '700 12px Adventor, system-ui, sans-serif'; g.fillStyle = renk; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 4; g.textAlign = 'center'; g.fillText(etiket, cx + Math.sin(az * R) * (r + 14), cy - Math.cos(az * R) * (r + 14) + 4); g.restore(); }
    };
    const gt = GUN;
    if(gt && gt.dogus != null) cizgi(gt.h[Math.round(gt.dogus)].az, '#ff9c3a', 2, true, 'Doğuş');
    if(gt && gt.batis != null) cizgi(gt.h[Math.round(gt.batis)].az, '#ff5a3a', 2, true, 'Batış');
    // günün yayı: güneşin gün boyu izlediği yön
    if(gt){
      g.save(); g.strokeStyle = 'rgba(255,214,90,.55)'; g.lineWidth = 2; g.beginPath(); let ilk = true;
      for(let k = 0; k <= 1440; k += 10){ const v = gt.h[k]; if(v.alt < 0){ ilk = true; continue; } const rr = r * (1 - v.alt / 90) ; const x = cx + Math.sin(v.az * R) * rr, y = cy - Math.cos(v.az * R) * rr; if(ilk){ g.moveTo(x, y); ilk = false; } else g.lineTo(x, y); }
      g.stroke(); g.restore();
    }
    if(s.alt > -6){
      cizgi(s.az, s.alt > 0 ? '#ffd02b' : '#7aa0ff', 3.5, false, '');
      const rr = r * (1 - Math.max(0, s.alt) / 90), x = cx + Math.sin(s.az * R) * rr, y = cy - Math.cos(s.az * R) * rr;
      g.save(); g.fillStyle = s.alt > 0 ? '#ffd02b' : '#7aa0ff'; g.shadowColor = 'rgba(255,200,40,.9)'; g.shadowBlur = 14; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.restore();
    }
    g.save(); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 5, 0, 7); g.fill(); g.stroke(); g.restore();
    // kuzey işareti
    g.save(); g.font = '700 13px Adventor, system-ui, sans-serif'; g.fillStyle = '#fff'; g.shadowColor = '#000'; g.shadowBlur = 4; g.textAlign = 'center'; g.fillText('K', cx, 16); g.restore();
  }

  // ── Gün ve saat ──
  const gunHesapla = () => { GUN = gunTara(d.tarih, d.lat, d.lon); seritCiz(); };
  function seritCiz(){
    const bant = [];
    for(let k = 0; k <= 1440; k += 5){ bant.push(`${isikRengi(GUN.h[k].alt)} ${(k / 1440 * 100).toFixed(2)}%`); }
    $('gn-serit').style.background = `linear-gradient(90deg, ${bant.join(',')})`;
    const sat = (ad, a, b) => `<div><dt>${ad}</dt><dd>${saat(a)}${b != null ? '–' + saat(b) : ''}</dd></div>`;
    $('gn-gun').innerHTML = sat('Doğuş', GUN.dogus) + sat('Sabah altın saati', GUN.altinS, GUN.altinSBit) + sat('Akşam altın saati', GUN.altinA, GUN.altinABit) + sat('Batış', GUN.batis) + sat('Mavi saat', GUN.altinABit, GUN.maviABit) + `<div><dt>Öğlen en yüksek</dt><dd>${saat(GUN.tepe)} · ${tr(GUN.h[GUN.tepe].alt)}°</dd></div>`;
  }
  function guncelle(){
    const s = gunes(gunBasi(d.tarih) + d.dk * 60e3, d.lat, d.lon);
    $('gn-saat').value = d.dk; $('gn-saat-v').textContent = saat(d.dk); $('gn-tarih').value = d.tarih;
    const evre = s.alt < -6 ? 'Gece' : s.alt < -4 ? 'Mavi saat' : s.alt < 6 ? 'Altın saat' : 'Gündüz';
    $('gn-evre').textContent = evre; $('gn-evre').style.background = isikRengi(s.alt); $('gn-evre').style.color = s.alt < -4 ? '#fff' : '#111';
    $('gn-alt').textContent = tr(s.alt, 1) + '°';
    $('gn-az').textContent = tr(s.az) + '° ' + yon(s.az);
    $('gn-golge').textContent = s.alt > 0.5 ? (s.alt < 1 ? 'çok uzun' : tr(Math.min(999, 1 / Math.tan(s.alt * R)), 1) + ' m') : 'gölge yok';
    $('gn-golge-yon').textContent = s.alt > 0.5 ? 'gölge ' + yon((s.az + 180) % 360) + ' yönüne düşer' : 'güneş ufkun altında';
    katman.ciz();
  }
  $('gn-saat').addEventListener('input', e => { d.dk = +e.target.value; guncelle(); });
  $('gn-tarih').addEventListener('change', e => { if(e.target.value){ d.tarih = e.target.value; gunHesapla(); guncelle(); } });
  $('gn-simdi').addEventListener('click', () => { const n = new Date(Date.now() + TZ * 3600e3); d.tarih = n.toISOString().slice(0, 10); d.dk = n.getUTCHours() * 60 + n.getUTCMinutes(); gunHesapla(); guncelle(); });
  document.querySelectorAll('[data-gn-git]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.gnGit, v = { dogus: GUN.dogus, altin: GUN.altinA, batis: GUN.batis, ogle: GUN.tepe, mavi: GUN.altinABit }[k];
    if(v != null){ d.dk = Math.min(1439, k === 'altin' || k === 'mavi' ? Math.ceil(v) + 1 : Math.round(v)); guncelle(); }
  }));
  $('gn-oynat').addEventListener('click', () => {
    if(d.oynat){ cancelAnimationFrame(d.oynat); d.oynat = 0; $('gn-oynat').textContent = '▶ Günü oynat'; return; }
    $('gn-oynat').textContent = '❚❚ Durdur';
    let son = performance.now();
    const adim = t => { d.dk = (d.dk + (t - son) / 1000 * 90) % 1440; son = t; guncelle(); d.oynat = requestAnimationFrame(adim); };
    d.oynat = requestAnimationFrame(adim);
  });

  // ── Konum ──
  const yerSec = (lat, lon, z, ad) => {
    d.lat = lat; d.lon = lon; ayar.yer = { lat, lon, z, ad }; kaydet();
    harita.setView([lat, lon], z || Math.max(harita.getZoom(), 17)); gunHesapla(); guncelle();
  };
  $('gn-yer').innerHTML = YERLER.map(y => `<option value="${y.id}">${esc(y.ad)}</option>`).join('') + '<option value="konum">Bulunduğum yer</option><option value="" disabled>Haritada seçilen yer</option>';
  $('gn-yer').value = YERLER.some(y => y.id === (ayar.yer && ayar.yer.id)) ? ayar.yer.id : '';
  $('gn-yer').addEventListener('change', e => {
    const v = e.target.value;
    if(v === 'konum'){
      if(!navigator.geolocation){ durum('Tarayıcınız konum vermiyor.'); return; }
      durum('Konumunuz soruluyor…');
      navigator.geolocation.getCurrentPosition(p => { yerSec(p.coords.latitude, p.coords.longitude, 18); durum(''); }, () => durum('Konum izni verilmedi.'), { timeout: 10000, enableHighAccuracy: true });
      return;
    }
    const y = YERLER.find(x => x.id === v); if(y){ yerSec(y.lat, y.lon, y.z, y.ad); ayar.yer.id = y.id; kaydet(); }
  });
  $('gn-ara').addEventListener('submit', async e => {
    e.preventDefault(); const q = $('gn-ara-g').value.trim(); if(!q) return;
    durum('Aranıyor…');
    try{
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=tr&q=' + encodeURIComponent(q));
      const j = await r.json();
      if(!j.length){ durum('“' + q + '” bulunamadı.'); return; }
      yerSec(+j[0].lat, +j[0].lon, 17, j[0].display_name); $('gn-yer').value = ''; durum('');
    }catch(err){ durum('Arama şu an yapılamadı.'); }
  });
  // harita kaydırılınca hesap haritanın ortasına göre yapılır
  harita.on('moveend', () => {
    const c = harita.getCenter();
    if(Math.abs(c.lat - d.lat) > 0.02 || Math.abs(c.lng - d.lon) > 0.02){ d.lat = c.lat; d.lon = c.lng; gunHesapla(); }
    else { d.lat = c.lat; d.lon = c.lng; }
    ayar.yer = Object.assign({}, ayar.yer, { lat: c.lat, lon: c.lng, z: harita.getZoom() }); kaydet();
    guncelle(); binalar();
  });

  // ── Binalar ──
  function durum(t){ if(uyarildi && /alınamadı|yükleniyor/.test(t || '')) t = ''; $('gn-durum').textContent = t || ''; $('gn-durum').hidden = !t; }
  let binaZ = 0;
  function binalar(){
    clearTimeout(binaZ);
    if(!$('gn-bina').checked){ return; }
    if(harita.getZoom() < 16){ durum('Bina gölgeleri için biraz daha yakınlaştırın.'); return; }
    binaZ = setTimeout(async () => {
      const yeni = await binaGetir(harita.getBounds(), durum);
      if(yeni){ const t = [...BINA.values()], tah = t.filter(b => b.tahmini).length; durum(t.length ? `${tr(t.length)} bina · ${tah ? tr(Math.round(tah / t.length * 100)) + '%’sinin yüksekliği tahmini' : 'yükseklikler OSM’den'}` : 'Bu bölgede kayıtlı bina yok.'); setTimeout(() => { if($('gn-durum').textContent.includes('bina')) durum(''); }, 5000); }
      katman.ciz();
    }, 500);
  }
  $('gn-bina').addEventListener('change', () => { ayar.binaKapali = !$('gn-bina').checked; kaydet(); if($('gn-bina').checked) binalar(); else { BINA.clear(); yuklenen.clear(); katman.ciz(); durum(''); } });
  $('gn-bina').checked = !ayar.binaKapali;
  $('gn-direk').value = d.direk; $('gn-iz').checked = d.iz;
  $('gn-direk').addEventListener('input', e => { const v = +String(e.target.value).replace(',', '.'); if(v > 0){ d.direk = Math.min(300, v); ayar.direk = d.direk; kaydet(); katman.ciz(); } });
  $('gn-iz').addEventListener('change', e => { d.iz = e.target.checked; ayar.iz = d.iz; kaydet(); katman.ciz(); });
  $('gn-katman').addEventListener('click', () => {
    const u = harita.hasLayer(uydu); if(u){ harita.removeLayer(uydu); sokak.addTo(harita); } else { harita.removeLayer(sokak); uydu.addTo(harita); }
    $('gn-katman').textContent = u ? 'Uydu görünümü' : 'Sokak haritası';
  });

  // ── Kendi nesnen: dokunarak çiz, yüksekliğini ver ──
  const nesneKatman = L.layerGroup().addTo(harita);
  const nesneleriCiz = () => {
    nesneKatman.clearLayers();
    d.nesneler.forEach((n, i) => {
      const st = { color: '#ffc61e', weight: 2, fillColor: '#ffc61e', fillOpacity: 0.35 };
      const sekil = n.yol.length === 1 ? L.circleMarker(n.yol[0], Object.assign({ radius: 6 }, st)) : L.polygon(n.yol, st);
      sekil.bindTooltip(`${esc(n.ad)} · ${tr(n.h, 1)} m`, { direction: 'top' }).addTo(nesneKatman);
    });
    $('gn-nesneler').innerHTML = d.nesneler.map((n, i) => `<li><span>${esc(n.ad)}</span><label>Yükseklik <input type="number" min="0.5" max="300" step="0.5" value="${n.h}" data-gn-h="${i}" inputmode="decimal"> m</label><button type="button" data-gn-sil="${i}" aria-label="${esc(n.ad)} sil">Sil</button></li>`).join('');
    ayar.nesneler = d.nesneler; kaydet(); katman.ciz();
  };
  $('gn-nesneler').addEventListener('input', e => { const i = e.target.dataset.gnH; if(i != null){ d.nesneler[+i].h = Math.max(0.5, +String(e.target.value).replace(',', '.') || 1); ayar.nesneler = d.nesneler; kaydet(); katman.ciz(); } });
  $('gn-nesneler').addEventListener('click', e => { const i = e.target.dataset.gnSil; if(i != null){ d.nesneler.splice(+i, 1); nesneleriCiz(); } });
  let taslak = null, taslakCizgi = null;
  const cizimBitir = (iptal) => {
    harita.off('click', noktaEkle); harita.getContainer().classList.remove('gn-ciziyor');
    if(!iptal && taslak && taslak.length){
      const tek = taslak.length === 1;
      d.nesneler.push({ ad: tek ? 'Direk, ağaç ya da kişi' : 'Nesne ' + (d.nesneler.length + 1), yol: taslak, h: tek ? 1.75 : 10 });
    }
    taslak = null; if(taslakCizgi){ harita.removeLayer(taslakCizgi); taslakCizgi = null; }
    $('gn-ciz').textContent = '+ Nesne çiz'; $('gn-ciz-ipucu').hidden = true; $('gn-ciz-iptal').hidden = true;
    nesneleriCiz();
  };
  function noktaEkle(e){
    taslak.push([e.latlng.lat, e.latlng.lng]);
    if(taslakCizgi) harita.removeLayer(taslakCizgi);
    taslakCizgi = (taslak.length === 1 ? L.circleMarker(taslak[0], { radius: 6, color: '#ffc61e' }) : L.polygon(taslak, { color: '#ffc61e', dashArray: '6 6', fillOpacity: 0.2 })).addTo(harita);
  }
  $('gn-ciz').addEventListener('click', () => {
    if(taslak){ cizimBitir(false); return; }
    taslak = []; harita.on('click', noktaEkle); harita.getContainer().classList.add('gn-ciziyor');
    $('gn-ciz').textContent = '✓ Bitti'; $('gn-ciz-ipucu').hidden = false; $('gn-ciz-iptal').hidden = false;
  });
  $('gn-ciz-iptal').addEventListener('click', () => cizimBitir(true));

  gunHesapla(); nesneleriCiz(); guncelle(); binalar();
  new ResizeObserver(() => { harita.invalidateSize(); katman.ciz(); }).observe($('gn-harita'));
}
