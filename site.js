// ─────────────────────────────────────────────────────────────
// İçerik /content klasöründeki JSON dosyalarından yüklenir.
// Bu dosyalar yönetim panelinden (/admin) düzenlenir; kodu elle
// değiştirmeye gerek yoktur.
// ─────────────────────────────────────────────────────────────
document.documentElement.classList.add('js');
const $ = id => document.getElementById(id);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function esc(s){
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
// Küçük kopya: /images/a/b.jpg → /images/k/a/b.webp (en uzun kenar 1000 px).
// Panelden yeni yüklenen bir fotoğrafın küçük kopyası henüz yoksa tarayıcı kendiliğinden orijinale döner.
function T(src){
  src = String(src || '');
  if(!/^\/?images\//.test(src) || /^\/?images\/k\//.test(src)) return src;
  return src.replace(/^(\/?)images\//, '$1images/k/').replace(/\.(jpe?g|png|webp)$/i, '.webp');
}
// Küçük kopyaların ölçüleri: görsel yüklenmeden yeri ayrılır, sayfa zıplamaz
let OLCU = {};
function olcu(src){ const k = T(src); return OLCU[k.charAt(0) === '/' ? k : '/' + k] || null; }
function TI(src){ const o = olcu(src); return 'class="dev" src="' + esc(T(src)) + '" data-full="' + esc(src) + '"' + (o ? ' width="' + o[0] + '" height="' + o[1] + '"' : ''); }
function setT(img, src){ img.dataset.full = src; img.classList.add('dev'); const o = olcu(src); if(o){ img.width = o[0]; img.height = o[1]; } img.src = T(src); }

// ── Fotoğraflar yüklendikçe yumuşakça görünür ──
const devIO = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  entries.forEach(e => {
    if(!e.isIntersecting) return;
    const im = e.target; devIO.unobserve(im);
    const up = () => im.classList.add('up');
    im.complete && im.naturalWidth ? up() : im.addEventListener('load', up, {once:true});
    im.addEventListener('error', () => im.classList.add('up'), {once:true});
  });
}, {rootMargin:'0px 0px -6% 0px'}) : null;
new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(n => {
  if(n.nodeType !== 1) return;
  const imgs = n.matches && n.matches('img.dev') ? [n] : n.querySelectorAll ? n.querySelectorAll('img.dev:not(.up)') : [];
  imgs.forEach(im => devIO && !reduceMotion ? devIO.observe(im) : im.classList.add('up'));
}))).observe(document.documentElement, {childList:true, subtree:true});
document.addEventListener('error', e => {
  const im = e.target;
  if(im && im.tagName === 'IMG' && im.dataset.full && !im.dataset.fell){ im.dataset.fell = '1'; im.src = im.dataset.full; }
}, true);
function slug(s){
  const map = {'ç':'c','ğ':'g','ı':'i','i̇':'i','ö':'o','ş':'s','ü':'u','â':'a','î':'i','û':'u'};
  return String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c => map[c] || c)
    .normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'x';
}
// Boş, "#" ya da geçersiz bağlantıları gösterme (örn. henüz yayınlanmamış bülten)
function realLink(u){
  u = String(u || '').trim();
  if(!u || u === '#') return '';
  if(/^(https?:|mailto:|\/)/i.test(u)) return u;
  return '';
}
async function loadContent(name){
  const res = await fetch('/content/' + name + '.json', {cache: 'no-cache'});
  if(!res.ok) throw new Error(name + '.json yüklenemedi (' + res.status + ')');
  return res.json();
}
function showLoadError(el, what){
  if(el) el.innerHTML = '<p class="empty-note">' + esc(what) + ' şu anda yüklenemedi. Lütfen sayfayı yenileyin.</p>';
}

// ── Görünür olma animasyonu ───────────────────────────────────
const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
}, {rootMargin:'0px 0px -8% 0px', threshold:.05}) : null;
function reveal(root){
  (root || document).querySelectorAll('.rv:not(.in)').forEach(el => io ? io.observe(el) : el.classList.add('in'));
}

// ── Işık masası (lightbox) ────────────────────────────────────
const lb = $('lb'), lbImg = $('lbImg');
let lbList = [], lbCaps = [], lbIndex = 0, lbReturn = null;
function lbShow(){
  const src = lbList[lbIndex];
  lbImg.classList.add('loading');
  lbImg.onload = () => lbImg.classList.remove('loading');
  lbImg.src = src;
  const cap = lbCaps[lbIndex] || '';
  $('lbCap').textContent = cap;
  lbImg.alt = cap ? ('Fotoğraf: ' + cap) : ('Fotoğraf ' + (lbIndex + 1));
  $('lbCount').textContent = lbList.length > 1 ? (lbIndex + 1) + ' / ' + lbList.length : '';
  $('lbPrev').hidden = $('lbNext').hidden = lbList.length < 2;
  [1, -1].forEach(d => { const n = lbList[(lbIndex + d + lbList.length) % lbList.length]; if(n){ const im = new Image(); im.src = n; } });
}
function openLightbox(i, list, caps){
  lbList = list || []; lbCaps = caps || []; lbIndex = i;
  if(!lbList.length) return;
  lbReturn = document.activeElement;
  lbShow();
  lb.classList.add('open');
  document.body.classList.add('lb-on');
  $('lbClose').focus();
}
function closeLightbox(){
  lb.classList.remove('open');
  document.body.classList.remove('lb-on');
  lbImg.removeAttribute('src');
  if(lbReturn && lbReturn.focus) lbReturn.focus();
}
function lbStep(d){ if(lbList.length < 2) return; lbIndex = (lbIndex + d + lbList.length) % lbList.length; lbShow(); }
$('lbClose').addEventListener('click', closeLightbox);
$('lbPrev').addEventListener('click', () => lbStep(-1));
$('lbNext').addEventListener('click', () => lbStep(1));
$('lbStage').addEventListener('click', e => { if(e.target.id === 'lbStage') closeLightbox(); });
document.addEventListener('keydown', e => {
  if(!lb.classList.contains('open')) return;
  if(e.key === 'Escape') closeLightbox();
  else if(e.key === 'ArrowLeft') lbStep(-1);
  else if(e.key === 'ArrowRight') lbStep(1);
  else if(e.key === 'Tab'){
    const f = [...lb.querySelectorAll('button:not([hidden])')];
    const i = f.indexOf(document.activeElement);
    if(e.shiftKey && i <= 0){ e.preventDefault(); f[f.length - 1].focus(); }
    else if(!e.shiftKey && i === f.length - 1){ e.preventDefault(); f[0].focus(); }
  }
});
// kaydırma (telefon)
let sx = null, sy = null;
lb.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
lb.addEventListener('pointerup', e => {
  if(sx === null) return;
  const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
  if(Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) lbStep(dx < 0 ? 1 : -1);
  else if(dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5) closeLightbox();
});

// ── Veri ──────────────────────────────────────────────────────
const DATA = {};
let MEMBERS = [], EXHIBITIONS = [];
const photoOwner = new Map();   // fotoğraf yolu → çeken kişi (anasayfa altyazısı için)

// ── Anasayfa: kontak baskı ve lup ──
// Kareler panelden gelen kapak fotoğrafları ile sergi fotoğraflarından harmanlanır; lup imleci izler,
// imleç yokken işaretli karelerde gezinir. Bir kareye dokununca fotoğraf büyür.
const ISARET = [
  '<path class="kalem" d="M22 20C52 6 112 8 126 34c12 26-26 46-66 46C22 80 2 62 8 40 13 22 50 10 92 14"/>',
  '<path class="kalem" d="M67 3L78 32L111 33L85 53L94 83L67 65L40 83L49 53L23 33L56 32z"/>',
  '<path class="kalem" d="M10 30V10h22M104 10h22v20M126 62v20h-22M32 82H10V62"/>'
];
function startHero(kapak){
  const gor = new Set(), K = [];
  const ekle = (src, ad) => { if(src && !gor.has(src)){ gor.add(src); K.push({ src, ad: ad || photoOwner.get(src) || '' }); } };
  const A = (kapak || []).filter(Boolean), B = [];
  EXHIBITIONS.slice(0, 4).forEach((e, k) => e.works.slice(k ? 0 : 4, k ? 5 : 9).forEach((w, i) => { (B[i] = B[i] || []).push([w.src, [w.by, e.name].filter(Boolean).join(' · ')]); }));
  const sergi = B.flat();
  for(let i = 0; K.length < 20 && i < 40; i++){ if(A[i]) ekle(A[i]); if(sergi[i]) ekle(...sergi[i]); }
  const el = $('kontak'); if(!K.length){ $('masa').hidden = true; return; }
  const isaretli = { 5: 0, 6: 2, 9: 1, 13: 0 };
  let h = '';
  for(let r = 0; r * 4 < K.length && r < 5; r++){
    const kod = Array.from({ length: 4 }, (_, i) => '<span>' + (r * 4 + i + 1) + (i % 2 ? 'A' : ' ▸') + '</span>').join('');
    h += '<div class="k-serit"><div class="k-kod" aria-hidden="true">' + kod + '</div><div class="k-kareler">' + K.slice(r * 4, r * 4 + 4).map((k, i) => {
      const n = r * 4 + i;
      return '<button type="button" class="k-kare" data-n="' + n + '" aria-label="Büyüt' + (k.ad ? ': ' + esc(k.ad) : '') + '"><img src="' + esc(T(k.src)) + '" data-full="' + esc(k.src) + '" class="dev" alt="" decoding="async" draggable="false">' + (n in isaretli ? '<svg viewBox="0 0 134 90" preserveAspectRatio="none" aria-hidden="true">' + ISARET[isaretli[n]] + '</svg>' : '') + '</button>';
    }).join('') + '</div><div class="k-kod" aria-hidden="true"><span>EFOT 400</span><span>▸ 1985</span></div></div>';
  }
  el.innerHTML = h;
  el.addEventListener('click', e => { const b = e.target.closest('.k-kare'); if(b) openLightbox(+b.dataset.n, K.map(k => k.src), K.map(k => k.ad)); });
  lupKur(el, Object.keys(isaretli).map(Number).filter(n => n < K.length));
  const st = $('stamp'); if(st && !st.firstChild){ const im = new Image(); setT(im, K[0].src); im.alt = ''; im.loading = 'lazy'; st.appendChild(im); }
}
function lupKur(el, duraklar){
  const BUYUT = 2.1, lup = document.createElement('div'); lup.className = 'lup'; lup.setAttribute('aria-hidden', 'true');
  const ic = document.createElement('div'); ic.className = 'lup-ic'; ic.innerHTML = el.innerHTML;
  ic.querySelectorAll('button').forEach(b => { b.tabIndex = -1; });
  lup.appendChild(ic); el.appendChild(lup);
  let W = 0, H = 0, elde = 0, sira = 0;
  const olc = () => { W = el.offsetWidth; H = el.offsetHeight; const s = getComputedStyle(el); ic.style.width = (W - parseFloat(s.paddingLeft) * 2) + 'px'; ic.style.transform = 'scale(' + BUYUT + ')'; };
  const koy = (x, y) => {
    const p = parseFloat(getComputedStyle(el).paddingLeft), r = lup.clientWidth / 2;
    lup.style.left = x + 'px'; lup.style.top = y + 'px';
    ic.style.left = (r - (x - p) * BUYUT) + 'px'; ic.style.top = (r - (y - p) * BUYUT) + 'px';
  };
  const durak = () => {
    const G = duraklar.map(n => el.querySelector('.k-kare[data-n="' + n + '"]')).filter(b => b && b.offsetWidth);
    const b = G[sira++ % G.length]; if(!b) return;
    let x = b.offsetWidth / 2, y = b.offsetHeight / 2; for(let o = b; o && o !== el; o = o.offsetParent){ x += o.offsetLeft; y += o.offsetTop; }
    koy(x, y);
  };
  olc(); durak(); addEventListener('resize', () => { olc(); durak(); });
  new ResizeObserver(() => { olc(); if(!elde) durak(); }).observe(el);
  // eğik kâğıtta imlecin yerini kâğıdın kendi koordinatına çevir
  el.addEventListener('pointermove', e => {
    if(e.pointerType !== 'mouse') return;
    const q = el.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(el).transform), a = -Math.atan2(m.b, m.a);
    const dx = e.clientX - (q.left + q.width / 2), dy = e.clientY - (q.top + q.height / 2);
    elde = performance.now(); lup.classList.add('izle');
    koy(dx * Math.cos(a) - dy * Math.sin(a) + W / 2, dx * Math.sin(a) + dy * Math.cos(a) + H / 2);
  });
  el.addEventListener('pointerleave', () => { lup.classList.remove('izle'); });
  if(!reduceMotion) setInterval(() => { if(document.hidden || !isView('home') || performance.now() - elde < 2500) return; elde = 0; lup.classList.remove('izle'); durak(); }, 3600);
}
// ── Anasayfa: son etkinliklerden kareler ──
function renderAnlar(gruplar){
  const G = ['Geziler', 'Buluşmalar', 'Atölyeler'].map(b => (gruplar.find(g => g.baslik === b) || {}).ogeler || []).map(l => l.filter(o => o.gorsel));
  const L = []; for(let i = 0; i < 4; i++) G.forEach(l => { if(l[i] && L.length < 6) L.push(l[i]); });
  if(!L.length) return;
  $('sipsak').innerHTML = L.map(o => '<li><a href="#/etkinlikler"><img ' + TI(o.gorsel) + ' alt="" loading="lazy" decoding="async"><b>' + esc(o.baslik) + '</b><span>' + esc(o.tarih || '') + '</span></a></li>').join('');
  $('anlar').hidden = false; reveal($('anlar'));
}

// ── Anasayfa: son sergimiz ve sergi arşivi ──────────────────────
function renderFeature(){
  const sec = $('son-sergi');
  if(!EXHIBITIONS.length){ sec.hidden = true; return; }
  const ex = EXHIBITIONS[0];
  const href = '#/sergiler/' + ex.slug;
  const poster = $('feat-poster');
  poster.href = href;
  poster.innerHTML = ex.poster ? '<img alt="' + esc(ex.name) + ' sergi afişi" loading="lazy" decoding="async">' : '<div class="placeholder" style="aspect-ratio:1/1.414">Sergi afişi yakında</div>';
  if(ex.poster) setT(poster.querySelector('img'), ex.poster);
  $('feat-title').textContent = ex.name;
  $('feat-date').textContent = ex.date || ex.year;
  const paras = ex.desc.map(d => typeof d === 'string' ? d : d.text).filter(t => t && t.length > 60);
  let excerpt = paras[0] || '';
  if(excerpt.length > 280) excerpt = excerpt.slice(0, 280).replace(/\s+\S*$/, '') + '…';
  $('feat-excerpt').textContent = excerpt;
  $('feat-excerpt').hidden = !excerpt;
  const thumbs = $('feat-thumbs'); thumbs.innerHTML = '';
  const all = ex.works.map(w => w.src), caps = ex.works.map(w => w.by);
  ex.works.slice(0, 4).forEach((w, k) => {
    const b = document.createElement('button'); b.type = 'button';
    b.setAttribute('aria-label', 'Fotoğrafı büyüt' + (w.by ? ': ' + w.by : ''));
    b.innerHTML = '<img loading="lazy" decoding="async" alt="' + esc(ex.name) + ' sergisinden' + (w.by ? ', fotoğraf: ' + esc(w.by) : '') + '">';
    setT(b.querySelector('img'), w.src);
    b.addEventListener('click', () => openLightbox(k, all, caps));
    thumbs.appendChild(b);
  });
  thumbs.hidden = !ex.works.length;
  $('feat-open').href = href;
  reveal(sec);
}

// ── Anasayfa: kareler şeridi (kendiliğinden akar; parmakla, fareyle ya da oklarla kaydırılır) ──
const strip = { el: $('strip'), run: false, pauseUntil: 0, half: 0, raf: 0, last: 0, pos: 0 };
function renderStrip(){
  const picks = [];
  const per = Math.max(3, Math.ceil(20 / Math.max(1, EXHIBITIONS.length)));
  // son sergi vitrininde gösterilen ilk dört kare burada tekrar edilmez; sergiler sırayla harmanlanır
  const lists = EXHIBITIONS.map((e, k) => e.works.slice(k === 0 ? 4 : 0, (k === 0 ? 4 : 0) + per).map(w => ({ src: w.src, by: w.by, ex: e.name })));
  for(let r = 0; lists.some(l => r < l.length); r++) lists.forEach(l => { if(l[r]) picks.push(l[r]); });
  if(!picks.length){ $('kareler').hidden = true; return; }
  const srcs = picks.map(p => p.src), labels = picks.map(p => (p.by ? p.by + ' · ' : '') + p.ex);
  const el = strip.el; el.innerHTML = '';
  // kesintisiz döngü için şerit iki kez dizilir; ikinci kopya ekran okuyuculardan gizlenir
  [0, 1].forEach(copy => picks.forEach((p, k) => {
    const fig = document.createElement('figure');
    if(copy) fig.setAttribute('aria-hidden', 'true');
    fig.innerHTML = '<button type="button"' + (copy ? ' tabindex="-1"' : '') + '><img loading="lazy" decoding="async" draggable="false"></button><figcaption>' + esc(labels[k]) + '</figcaption>';
    const img = fig.querySelector('img'); setT(img, p.src); img.alt = labels[k];
    fig.querySelector('button').setAttribute('aria-label', 'Büyüt: ' + labels[k]);
    fig.querySelector('button').addEventListener('click', e => { if(strip.dragged){ e.preventDefault(); return; } openLightbox(k, srcs, labels); });
    el.appendChild(fig);
  }));
  const measure = () => { const f = el.children[picks.length]; strip.half = f ? f.offsetLeft - el.children[0].offsetLeft : 0; };
  measure(); el.querySelectorAll('img').forEach(im => im.addEventListener('load', measure, {once:true}));
  addEventListener('resize', measure);
  strip.pos = el.scrollLeft;
  if(!reduceMotion && !strip.run){ strip.run = true; strip.raf = requestAnimationFrame(stripTick); }
}
function stripTick(t){
  const el = strip.el, dt = Math.min(64, t - (strip.last || t)); strip.last = t;
  const visible = isView('home') && !document.hidden;
  if(visible && t > strip.pauseUntil && strip.half > 0){
    strip.pos += dt * 0.035;               // yaklaşık saniyede 35 piksel
    if(strip.pos >= strip.half) strip.pos -= strip.half;
    el.scrollLeft = strip.pos;
  } else {
    strip.pos = el.scrollLeft;
  }
  strip.raf = requestAnimationFrame(stripTick);
}
function stripHold(ms){ strip.pauseUntil = performance.now() + (ms || 3500); strip.pos = strip.el.scrollLeft; }
(() => {
  const el = strip.el;
  ['pointerdown','wheel','touchstart','focusin','keydown'].forEach(ev => el.addEventListener(ev, () => stripHold(), {passive:true}));
  el.addEventListener('mouseenter', () => stripHold(600000));
  el.addEventListener('mouseleave', () => stripHold(1500));
  el.addEventListener('scroll', () => {
    if(performance.now() < strip.pauseUntil){
      // elle kaydırırken de döngü kopmasın
      if(strip.half && el.scrollLeft >= strip.half) el.scrollLeft -= strip.half;
      else if(strip.half && el.scrollLeft <= 0) el.scrollLeft += strip.half;
      strip.pos = el.scrollLeft;
    }
  }, {passive:true});
  // fareyle sürükleyerek kaydırma (dokunmatikte tarayıcının kendi kaydırması çalışır)
  let dx0 = null, sl0 = 0;
  el.addEventListener('pointerdown', e => { if(e.pointerType !== 'mouse' || e.button !== 0) return; dx0 = e.clientX; sl0 = el.scrollLeft; strip.dragged = false; });
  addEventListener('pointermove', e => { if(dx0 === null) return; const d = e.clientX - dx0; if(Math.abs(d) > 5){ strip.dragged = true; el.classList.add('drag'); } el.scrollLeft = sl0 - d; });
  addEventListener('pointerup', () => { if(dx0 === null) return; dx0 = null; el.classList.remove('drag'); setTimeout(() => { strip.dragged = false; }, 0); stripHold(); });
  const step = d => { stripHold(5000); el.scrollBy({ left: d * Math.max(260, el.clientWidth * 0.7), behavior: reduceMotion ? 'auto' : 'smooth' }); };
  $('stripPrev').addEventListener('click', () => step(-1));
  $('stripNext').addEventListener('click', () => step(1));
  el.addEventListener('keydown', e => { if(e.key === 'ArrowRight'){ e.preventDefault(); step(1); } else if(e.key === 'ArrowLeft'){ e.preventDefault(); step(-1); } });
})();

// ── Duyurular ─────────────────────────────────────────────────
// "3 Ekim 2026", "6–8 Ekim 2026", "6–7-8 Ekim 2026", "30 Eylül – 2 Ekim 2026" gibi tarihlerden
// duyurunun son gününü çıkarır. Okunamayan tarihlerde null döner ve duyuru gösterilmeye devam eder.
const AYLAR = ['ocak','şubat','mart','nisan','mayıs','haziran','temmuz','ağustos','eylül','ekim','kasım','aralık'];
function duyuruBitis(tarih){
  const t = String(tarih || '').toLocaleLowerCase('tr');
  const yil = t.match(/\b(20\d{2})\b/); if(!yil) return null;
  let ay = -1, ayPos = -1;
  AYLAR.forEach((a, i) => { const p = t.lastIndexOf(a); if(p > ayPos){ ayPos = p; ay = i; } });
  if(ay < 0) return null;
  const gunler = t.slice(0, ayPos).match(/\d{1,2}/g); if(!gunler) return null;
  const gun = Number(gunler[gunler.length - 1]);
  if(!gun || gun > 31) return null;
  return new Date(Number(yil[1]), ay, gun, 23, 59, 59);
}
function duyuruBaslangic(tarih){
  const b = duyuruBitis(tarih); if(!b) return null;
  const t = String(tarih).toLocaleLowerCase('tr'), ilk = t.match(/\d{1,2}/);
  const g = ilk ? Number(ilk[0]) : b.getDate();
  const bas = new Date(b.getFullYear(), b.getMonth(), g);
  return bas > b ? new Date(b.getFullYear(), b.getMonth(), b.getDate()) : bas;
}
function siradakiGoster(all){
  const bugun = new Date(); bugun.setHours(0, 0, 0, 0);
  const gelecek = all.map(d => ({ d, bas: duyuruBaslangic(d.tarih), bit: duyuruBitis(d.tarih) }))
    .filter(x => x.bas && x.bit >= bugun).sort((a, b) => a.bas - b.bas)[0];
  const el = $('siradaki'); if(!el) return;
  if(!gelecek){ el.hidden = true; return; }
  const gun = Math.round((gelecek.bas - bugun) / 864e5);
  $('sr-baslik').textContent = gelecek.d.baslik;
  $('sr-tarih').textContent = [gelecek.d.tarih, gelecek.d.gun].filter(Boolean).join(' · ');
  $('sr-gun').textContent = gun <= 0 ? (gelecek.bit >= bugun && gun < 0 ? 'Sürüyor' : 'Bugün') : gun === 1 ? 'Yarın' : gun;
  $('sr-birim').textContent = gun > 1 ? 'gün kaldı' : '';
  el.hidden = false;
}
function renderDuyurular(all){
  siradakiGoster(all);
  const el = $('duyuru-list');
  const now = new Date();
  // tarihi geçen duyurular kendiliğinden gizlenir; panelden silinmeleri gerekmez
  const list = all.filter(d => { const b = duyuruBitis(d.tarih); return !b || b >= now; });
  if(!list.length){
    el.innerHTML = '<li class="notice-empty"><p>Şu anda güncel bir duyuru yok.</p><p class="note-sub">Yeni etkinliklerimizi ilk önce <a class="tlink" href="https://www.instagram.com/efot_ege/" target="_blank" rel="noopener">Instagram’da ↗</a> duyuruyoruz.</p></li>';
    return;
  }
  el.innerHTML = list.map((d, k) =>
    '<li class="notice rv' + (k ? ' d1' : '') + '">' +
      '<div class="notice-date"><b>' + esc(d.tarih) + '</b>' + (d.gun ? '<span>' + esc(d.gun) + '</span>' : '') + '</div>' +
      '<div>' +
        '<h3>' + esc(d.baslik) + '</h3>' +
        (d.metin ? '<p>' + esc(d.metin) + '</p>' : '') +
        (d.bilgi ? '<p class="meta">' + esc(d.bilgi) + '</p>' : '') +
      '</div>' +
    '</li>').join('');
  reveal(el);
}

// ── Etkinlikler ───────────────────────────────────────────────
function renderEtkinlikler(groups){
  const el = $('etkinlik-groups');
  el.innerHTML = groups.map((g, k) =>
    '<details class="group"' + (k === 0 ? ' open' : '') + '>' +
      '<summary><h2>' + esc(g.baslik) + '</h2><span class="plus" aria-hidden="true"></span></summary>' +
      '<div class="group-body">' +
        (g.giris ? '<p class="group-intro">' + esc(g.giris) + '</p>' : '') +
        '<ul class="items">' + (g.ogeler || []).map(o => {
          const ac = String(o.aciklama || '').replace(/^\[.*\]$/, '');
          const bag = realLink(o.baglanti);
          const foto = o.gorsel ? '<figure class="item-foto"><img ' + TI(o.gorsel) + ' alt="' + esc(o.baslik) + '" loading="lazy" decoding="async"></figure>' : '';
          return '<li' + (o.gorsel ? ' class="gorselli"' : '') + '>' +
            (bag && o.gorsel ? '<a class="item-foto-link" href="' + esc(o.baglanti) + '" target="_blank" rel="noopener" aria-label="' + esc(o.baslik) + ': Instagram’da gör">' + foto + '</a>' : foto) +
            '<div class="item-metin">' +
              ((o.etiket || o.tarih) ? '<div class="item-ust">' + (o.etiket ? '<span class="label">' + esc(o.etiket) + '</span>' : '') + (o.tarih ? '<span class="item-tarih">' + esc(o.tarih) + '</span>' : '') + '</div>' : '') +
              '<h3>' + esc(o.baslik) + '</h3>' + (ac ? '<p>' + esc(ac) + '</p>' : '') +
              (bag ? '<a class="tlink item-ig" href="' + esc(o.baglanti) + '" target="_blank" rel="noopener">Instagram’da gör ↗</a>' : '') +
            '</div>' +
          '</li>'; }).join('') + '</ul>' +
      '</div>' +
    '</details>').join('');
}

// ── Bülten ────────────────────────────────────────────────────
// "[İsim Soyisim]" gibi köşeli parantezli örnek metin taşıyan ve bağlantısı olmayan sayılar yer tutucudur
function yerTutucu(b){ return !realLink(b.link) && /\[[^\]]+\]/.test([b.baslik, b.editorler, b.katkida_bulunanlar, b.ozet].join(' ')); }
function renderBulten(all){
  const el = $('bulten-list');
  const list = all.filter(b => !yerTutucu(b));
  document.querySelectorAll('[data-nav="bulten"]').forEach(a => { a.closest('li').hidden = !list.length; });
  if(!list.length){ el.innerHTML = '<li class="empty-note">İlk sayılar hazırlanıyor; yayımlandıklarında burada olacak.</li>'; return; }
  el.innerHTML = list.map(b => {
    const link = realLink(b.link);
    return '<li class="issue">' +
      '<div class="when">' + esc(b.tarih) + '</div>' +
      '<div>' +
        '<h2>' + esc(b.baslik) + '</h2>' +
        (b.editorler ? '<p class="people"><b>Editörler:</b> ' + esc(b.editorler) + '</p>' : '') +
        (b.katkida_bulunanlar ? '<p class="people"><b>Katkıda Bulunanlar:</b> ' + esc(b.katkida_bulunanlar) + '</p>' : '') +
        (b.ozet ? '<p class="summary">' + esc(b.ozet) + '</p>' : '') +
        (link ? '<a class="tlink" href="' + esc(link) + '" target="_blank" rel="noopener">Substack\'te Oku ↗</a>' : '') +
      '</div>' +
    '</li>';
  }).join('');
}

// ── Dergiler ──────────────────────────────────────────────────
let DERGILER = [];
function renderDergiler(list){
  const el = $('dergi-list');
  DERGILER = list.map((d, i, all) => {
    let sl = slug(d.ad);
    if(all.slice(0, i).some(o => slug(o.ad) === sl)) sl += '-' + (i + 1);
    return Object.assign({}, d, { slug: sl, sayfalar: (d.sayfalar || []).filter(Boolean) });
  });
  el.innerHTML = DERGILER.map(d => {
    const ic = d.sayfalar.length ? '#/dergiler/' + d.slug : '';
    const dis = realLink(d.link);
    const cover = d.kapak ? '<img ' + TI(d.kapak) + ' alt="' + esc(d.ad) + ' kapak görseli" loading="lazy" decoding="async">' : '<div class="placeholder" style="aspect-ratio:3/4">' + esc(d.ad) + '</div>';
    return '<article class="mag">' +
      (ic ? '<a class="cover" href="' + ic + '" aria-label="' + esc(d.ad) + ' — dergiyi oku">' + cover + '</a>'
          : dis ? '<a class="cover" href="' + esc(dis) + '" target="_blank" rel="noopener" aria-label="' + esc(d.ad) + ' — dergiyi aç">' + cover + '</a>'
          : '<div class="cover">' + cover + '</div>') +
      '<p class="when">' + esc(d.donem) + '</p>' +
      '<h2>' + esc(d.ad) + '</h2>' +
      (d.yer ? '<p class="place">' + esc(d.yer) + '</p>' : '') +
      (ic ? '<a class="tlink" href="' + ic + '">Dergiyi oku (' + d.sayfalar.length + ' sayfa) →</a>'
          : dis ? '<a class="tlink" href="' + esc(dis) + '" target="_blank" rel="noopener">Dergiyi Görüntüle ↗</a>' : '') +
    '</article>';
  }).join('');
}

// ── Dergi okuyucu: sayfa sayfa, oklar, kaydırma, küçük resimler ──
const OK = { d: null, i: 0 };
function sayfaKucuk(src){ return String(src).replace(/\/([^\/]+)$/, '/kucuk/$1'); }   // 01.webp → kucuk/01.webp
function openDergi(d, sayfa){
  OK.d = d;
  $('okuyucu-ad').textContent = d.ad;
  $('okuyucu-bilgi').textContent = [d.donem, d.yer, d.sayfalar.length + ' sayfa'].filter(Boolean).join(' · ');
  const k = $('okuyucu-kaydir'); k.max = d.sayfalar.length;
  const th = $('okuyucu-kucukler'); th.innerHTML = '';
  d.sayfalar.forEach((src, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Sayfa ' + (i + 1));
    const im = document.createElement('img'); im.loading = 'lazy'; im.decoding = 'async'; im.alt = '';
    im.src = sayfaKucuk(src); im.onerror = () => { im.onerror = null; im.src = T(src); };
    b.appendChild(im); b.addEventListener('click', () => sayfaGit(i));
    th.appendChild(b);
  });
  document.title = d.ad + ' · Dergiler · Ege Fotoğraf Topluluğu';
  sayfaGit(Math.max(0, Math.min(d.sayfalar.length - 1, (sayfa || 1) - 1)), true);
}
function sayfaGit(i, ilk){
  const d = OK.d; if(!d) return;
  OK.i = Math.max(0, Math.min(d.sayfalar.length - 1, i));
  const img = $('okuyucu-sayfa'), src = d.sayfalar[OK.i];
  img.classList.add('loading');
  img.onload = () => img.classList.remove('loading');
  img.onerror = () => img.classList.remove('loading');
  img.srcset = T(src) !== src ? T(src) + ' 1000w, ' + src + ' 1600w' : '';
  img.sizes = '(max-width:700px) 100vw, 70vw';
  img.src = src;
  img.alt = d.ad + ', sayfa ' + (OK.i + 1);
  $('okuyucu-sayac').textContent = (OK.i + 1) + ' / ' + d.sayfalar.length;
  $('okuyucu-kaydir').value = OK.i + 1;
  $('okuyucu-geri').disabled = OK.i === 0;
  $('okuyucu-ileri').disabled = OK.i === d.sayfalar.length - 1;
  const th = $('okuyucu-kucukler');
  th.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-current', k === OK.i));
  const cur = th.children[OK.i];
  if(cur) th.scrollTo({ left: cur.offsetLeft - th.clientWidth / 2 + cur.clientWidth / 2, behavior: ilk || reduceMotion ? 'auto' : 'smooth' });
  [1, 2, -1].forEach(o => { const n = d.sayfalar[OK.i + o]; if(n){ const p = new Image(); p.src = innerWidth < 700 ? T(n) : n; } });
  // adres çubuğunda sayfa numarası: #/dergiler/<ad>/12
  const h = '#/dergiler/' + d.slug + (OK.i ? '/' + (OK.i + 1) : '');
  if(location.hash !== h) history.replaceState(null, '', h);
}
$('okuyucu-geri').addEventListener('click', () => sayfaGit(OK.i - 1));
$('okuyucu-ileri').addEventListener('click', () => sayfaGit(OK.i + 1));
$('okuyucu-kaydir').addEventListener('input', e => sayfaGit(Number(e.target.value) - 1));
document.addEventListener('keydown', e => {
  if(!OK.d || !isView('dergiler') || $('dergi-okuyucu').hidden || lb.classList.contains('open')) return;
  if(e.target.closest('input, textarea, select')) return;
  if(e.key === 'ArrowRight'){ e.preventDefault(); sayfaGit(OK.i + 1); }
  else if(e.key === 'ArrowLeft'){ e.preventDefault(); sayfaGit(OK.i - 1); }
});
(() => {
  const st = $('okuyucu-sahne'); let x0 = null, y0 = 0;
  st.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  st.addEventListener('pointerup', e => {
    if(x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if(Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) sayfaGit(OK.i + (dx < 0 ? 1 : -1));
  });
  st.addEventListener('pointercancel', () => { x0 = null; });
  st.addEventListener('click', e => {
    if(e.target.closest('button')) return;
    const r = st.getBoundingClientRect();
    if(e.clientX < r.left + r.width * 0.3) sayfaGit(OK.i - 1); else if(e.clientX > r.left + r.width * 0.7) sayfaGit(OK.i + 1);
  });
})();
$('okuyucu-tam').addEventListener('click', async () => {
  try{
    if(document.fullscreenElement) await document.exitFullscreen();
    else await $('okuyucu').requestFullscreen();
  }catch(e){ $('okuyucu-tam').hidden = true; }
});
document.addEventListener('fullscreenchange', () => { $('okuyucu-tam').textContent = document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekran'; });
if(!document.fullscreenEnabled) $('okuyucu-tam').hidden = true;

// ── Envanter ──────────────────────────────────────────────────
function renderEnvanter(data){
  const kameralar = data.kameralar || [];
  const toplam = kameralar.reduce((t, k) => t + (Number(k.adet) || 0), 0);
  $('kamera-ozet').textContent = kameralar.length + ' model, toplam ' + toplam + ' kamera. Pilini, film takmayı ve ilk ruloyu öğrenmek için bir kameraya tıklayın.';
  $('kamera-list').innerHTML = kameralar.map(k => {
    const specs = [["Çıkış yılı",k.yil],["Tür",k.tur],["Film",k.film],["Odaklama",k.odak],["Lens yuvası",k.yuva],["Envanterdeki lensler",k.lensler],["Pil",k.pil]];
    const kind = [k.film ? k.film + ' Film' : '', k.tur].filter(Boolean).join(' · ');
    const adim = (k.baslarken || []).filter(Boolean);
    return '<li><details class="cam"><summary>' +
        '<h3>' + esc(k.model) + (Number(k.adet) > 1 ? '<span class="count">' + esc(k.adet) + ' adet</span>' : '') + '</h3>' +
        '<span class="kind">' + esc(kind) + '</span>' +
        '<span class="plus" aria-hidden="true"></span>' +
      '</summary>' +
      '<div class="cam-detail">' + (k.aciklama ? '<p>' + esc(k.aciklama) + '</p>' : '') +
        (adim.length ? '<div class="baslarken-k"><h4>İlk ruloya başlarken</h4><ol class="baslarken">' + adim.map(t => '<li><span>' + esc(t) + '</span></li>').join('') + '</ol></div>' : '') +
        '<dl class="specs">' + specs.filter(s => s[0] !== 'Pil' || s[1]).map(s => '<div><dt>' + s[0] + '</dt><dd>' + esc(s[1] || '–') + '</dd></div>').join('') + '</dl>' +
        '<p class="cam-bag">' + (realLink(k.kilavuz) ? '<a class="tlink" href="' + esc(realLink(k.kilavuz)) + '" target="_blank" rel="noopener">Kullanım kılavuzu ↗</a>' : '') +
        '<a class="tlink" href="#odunc" data-odunc>Nasıl ödünç alırım?</a></p>' +
      '</div></details></li>';
  }).join('');
  const o = data.odunc;
  if(o && o.adimlar && o.adimlar.length){
    $('odunc').hidden = false;
    $('odunc-baslik').textContent = o.baslik || 'Nasıl ödünç alınır?';
    $('odunc-adim').innerHTML = o.adimlar.map(t => '<li>' + esc(t).replace(/İletişim/, '<a class="tlink" href="#/iletisim">İletişim</a>') + '</li>').join('');
    $('odunc-not').textContent = o.not || '';
  } else $('odunc').hidden = true;
  $('st-kamera').textContent = toplam;
  $('st-yayin').textContent = (data.kitaplar || []).length;
  KITAPLAR = (data.kitaplar || []).map((b, i) => {
    const yil = (String(b.baslik).match(/\b(19|20)\d{2}\b/g) || []).map(Number);
    return Object.assign({}, b, { sira: i, yil: yil.length ? Math.max(...yil) : null, ara: aramaMetni(b.etiket + ' ' + b.baslik + ' ' + (b.not || '')) });
  });
  const turler = [...new Set(KITAPLAR.map(b => b.etiket).filter(Boolean))];
  $('kitap-tur').innerHTML = turler.length > 1 ? [['', 'Tümü', KITAPLAR.length]].concat(turler.map(t => [t, t, KITAPLAR.filter(b => b.etiket === t).length]))
    .map(([v, l, n]) => '<button type="button" data-tur="' + esc(v) + '" aria-pressed="' + (v === kitapTur) + '">' + esc(l) + '<small>' + n + '</small></button>').join('') : '';
  renderKitaplar();
}

document.addEventListener('click', e => {
  if(e.target.closest('[data-odunc]')){ e.preventDefault(); $('odunc').scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'start'}); }
});
// ── Kitap ve dergi arşivi: arama, tür süzgeci ve sıralama ────
let KITAPLAR = [], kitapTur = '', kitapHepsi = false;
const KITAP_ILK = 30;   // ilk açılışta gösterilen kayıt sayısı
function aramaMetni(t){
  return String(t || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
const trCompare = new Intl.Collator('tr', { sensitivity: 'base', numeric: true }).compare;
function renderKitaplar(){
  const q = aramaMetni($('kitap-ara').value);
  const sira = $('kitap-sirala').value;
  const kelimeler = q ? q.split(' ') : [];
  let list = KITAPLAR.filter(b => (!kitapTur || b.etiket === kitapTur) && kelimeler.every(k => b.ara.includes(k)));
  const ad = (a, b) => trCompare(a.baslik, b.baslik);
  const yilSirala = yon => (a, b) => {
    if(a.yil === null && b.yil === null) return ad(a, b);
    if(a.yil === null) return 1;
    if(b.yil === null) return -1;
    return yon * (a.yil - b.yil) || ad(a, b);
  };
  const sorters = {
    'ad': ad,
    'ad-ters': (a, b) => -ad(a, b),
    'tur': (a, b) => (a.etiket === b.etiket ? 0 : a.etiket === 'Kitap' ? -1 : b.etiket === 'Kitap' ? 1 : trCompare(a.etiket, b.etiket)) || ad(a, b),
    'yil-yeni': yilSirala(-1),
    'yil-eski': yilSirala(1)
  };
  list = list.slice().sort(sorters[sira] || ad);
  $('kitap-ozet').textContent = q
    ? KITAPLAR.length + ' yayından ' + list.length + ' tanesi aramanıza uyuyor.'
    : (kitapTur ? list.length + ' ' + kitapTur.toLocaleLowerCase('tr') + '.' : KITAPLAR.length + ' yayın.') + ' Ödünç almak için bize ulaşabilirsiniz.';
  const el = $('kitap-list'), more = $('kitap-hepsi');
  if(!list.length){ el.innerHTML = '<li class="none">Aramanıza uyan bir kitap ya da dergi bulunamadı. Farklı bir kelime deneyin.</li>'; more.hidden = true; return; }
  const kisalt = !kitapHepsi && !q && list.length > KITAP_ILK + 10;
  const shown = kisalt ? list.slice(0, KITAP_ILK) : list;
  el.innerHTML = shown.map(b => {
    const meta = [b.etiket && !kitapTur && b.etiket !== 'Kitap' ? '<b>' + esc(b.etiket) + '</b>' : '', b.not ? esc(b.not) : ''].filter(Boolean).join(' · ');
    return '<li><h3>' + esc(b.baslik) + '</h3>' + (meta ? '<p class="meta">' + meta + '</p>' : '') + '</li>';
  }).join('');
  more.hidden = !kisalt;
  more.textContent = 'Tümünü göster (' + list.length + ')';
}
$('kitap-ara').addEventListener('input', renderKitaplar);
$('kitap-tur').addEventListener('click', e => {
  const b = e.target.closest('button[data-tur]'); if(!b) return;
  kitapTur = b.dataset.tur;
  $('kitap-tur').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  renderKitaplar();
});
$('kitap-hepsi').addEventListener('click', () => { kitapHepsi = true; renderKitaplar(); });
$('kitap-sirala').addEventListener('change', renderKitaplar);

// ── Sergiler ──────────────────────────────────────────────────
function toExhibition(s, i, all){
  let sl = slug(s.ad);
  if(all.slice(0, i).some(o => slug(o.ad) === sl)) sl += '-' + (i + 1);
  return {
    slug: sl,
    name: s.ad || '',
    year: s.yil || '',
    date: s.tarih_yer || '',
    poster: s.afis || '',
    bookmark: (s.ayrac_on || s.ayrac_arka) ? { front: s.ayrac_on || '', back: s.ayrac_arka || '' } : null,
    desc: (s.yazi || []).filter(y => y && y.metin).map(y => y.baslik ? { term: y.baslik, text: y.metin } : y.metin),
    participants: (s.katilimcilar || []).filter(n => n && String(n).trim()),
    works: (s.eserler || []).filter(e => e && e.foto).map(e => ({ src: e.foto, by: e.fotografci || '' })),
    opening: (s.acilis || []).filter(Boolean)
  };
}
function renderSergiler(list){
  EXHIBITIONS = list.map(toExhibition);
  $('sergi-list').innerHTML = EXHIBITIONS.map((ex, k) =>
    '<a class="poster rv' + (k % 4 ? ' d' + Math.min(k % 4, 3) : '') + '" href="#/sergiler/' + ex.slug + '">' +
      '<div class="ph">' + (ex.poster ? '<img ' + TI(ex.poster) + ' alt="' + esc(ex.name) + ' sergi afişi" loading="lazy" decoding="async">' : '<div class="placeholder">Sergi afişi yakında</div>') + '</div>' +
      '<h2>' + esc(ex.name) + '</h2>' +
      '<p>' + esc(ex.year || ex.date) + '</p>' +
    '</a>').join('');
  renderFeature();
  renderStrip();
}
function renderWall(el, items, alt, emptyText){
  if(!items.length){ el.innerHTML = '<p class="empty-note">' + emptyText + '</p>'; return; }
  const list = items.map(s => typeof s === 'string' ? s : s.src);
  const caps = items.map(s => (typeof s === 'object' && s.by) ? s.by : '');
  el.innerHTML = '';
  items.forEach((s, idx) => {
    const fig = document.createElement('figure');
    fig.innerHTML = '<button type="button"><img loading="lazy" decoding="async"></button>' + (caps[idx] ? '<figcaption>' + esc(caps[idx]) + '</figcaption>' : '');
    const img = fig.querySelector('img');
    setT(img, list[idx]);
    img.alt = caps[idx] ? (alt + ', fotoğraf: ' + caps[idx]) : (alt + ' ' + (idx + 1));
    fig.querySelector('button').setAttribute('aria-label', 'Büyüt: ' + img.alt);
    fig.querySelector('button').addEventListener('click', () => openLightbox(idx, list, caps));
    el.appendChild(fig);
  });
}
// ── Sergi galerisi: duvar ya da kontak baskı görünümü ──
const GAL = { works: [], opening: [], name: '', view: 'wall', per: 0 };
function contactPer(){ const w = $('sergi-works').parentElement.clientWidth; return w < 560 ? 3 : w < 980 ? 4 : 6; }
function buildContact(which){
  let el = $('sergi-' + which + '-c');
  if(!el){ el = document.createElement('div'); el.id = 'sergi-' + which + '-c'; el.className = 'contact'; el.setAttribute('role', 'tabpanel'); $('sergi-' + which).after(el); }
  const items = GAL[which], per = contactPer();
  el.dataset.per = per; el.dataset.key = GAL.name;
  el.innerHTML = '';
  if(!items.length){ el.innerHTML = '<p class="empty-note">Bu bölümün fotoğrafları yakında eklenecek.</p>'; return el; }
  const list = items.map(x => typeof x === 'string' ? x : x.src);
  const caps = items.map(x => (typeof x === 'object' && x.by) ? x.by : '');
  for(let i = 0; i < items.length; i += per){
    const strip = document.createElement('div'); strip.className = 'cstrip';
    const n = Math.min(per, items.length - i);
    strip.innerHTML = '<div class="holes" aria-hidden="true">' + '<i></i>'.repeat(60) + '</div>' +
      '<div class="edge-t" aria-hidden="true"><span>EFOT 400</span><span>' + esc(GAL.name).toLocaleUpperCase('tr') + '</span><span>EFOT 400</span></div>' +
      '<div class="cframes" style="grid-template-columns:repeat(' + per + ',minmax(0,1fr))"></div>' +
      '<div class="cnum" aria-hidden="true" style="grid-template-columns:repeat(' + per + ',minmax(0,1fr))"></div>' +
      '<div class="holes" aria-hidden="true">' + '<i></i>'.repeat(60) + '</div>';
    const fr = strip.querySelector('.cframes'), nu = strip.querySelector('.cnum');
    for(let k = i; k < i + n; k++){
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cframe';
      b.setAttribute('aria-label', 'Büyüt: ' + (caps[k] || (GAL.name + ' ' + (k + 1))));
      const im = document.createElement('img'); im.loading = 'lazy'; im.decoding = 'async'; im.alt = caps[k] ? GAL.name + ', fotoğraf: ' + caps[k] : GAL.name + ' ' + (k + 1);
      setT(im, list[k]); b.appendChild(im);
      b.addEventListener('click', () => openLightbox(k, list, caps));
      fr.appendChild(b);
      const sp = document.createElement('span'); sp.textContent = (k + 1) + ' ▸ ' + (k + 1) + 'A'; nu.appendChild(sp);
    }
    el.appendChild(strip);
  }
  return el;
}
function applyGal(){
  const tab = $('tab-works').getAttribute('aria-selected') === 'true' ? 'works' : 'opening';
  ['works', 'opening'].forEach(k => {
    const on = k === tab;
    $('sergi-' + k).hidden = !(on && GAL.view === 'wall');
    let c = $('sergi-' + k + '-c');
    if(on && GAL.view === 'contact' && (!c || c.dataset.key !== GAL.name || Number(c.dataset.per) !== contactPer())) c = buildContact(k);
    if(c) c.hidden = !(on && GAL.view === 'contact');
  });
  $('vw-wall').setAttribute('aria-pressed', GAL.view === 'wall');
  $('vw-contact').setAttribute('aria-pressed', GAL.view === 'contact');
}
$('vw-wall').addEventListener('click', () => { GAL.view = 'wall'; applyGal(); });
$('vw-contact').addEventListener('click', () => { GAL.view = 'contact'; applyGal(); });
let galResize = 0;
addEventListener('resize', () => { clearTimeout(galResize); galResize = setTimeout(() => { if(GAL.view === 'contact' && isView('sergiler')) applyGal(); }, 200); });
function selectTab(which){
  [['works','tab-works'],['opening','tab-opening']].forEach(([k, t]) => {
    const on = k === which;
    $(t).setAttribute('aria-selected', on); $(t).tabIndex = on ? 0 : -1;
  });
  applyGal();
}
$('sergi-more').addEventListener('click', () => { $('sergi-desc').classList.add('open'); $('sergi-more').setAttribute('aria-expanded', 'true'); });
$('tab-works').addEventListener('click', () => selectTab('works'));
$('tab-opening').addEventListener('click', () => selectTab('opening'));
document.querySelector('.tabs').addEventListener('keydown', e => {
  if(e.key === 'ArrowRight' || e.key === 'ArrowLeft'){
    const next = $('tab-works').getAttribute('aria-selected') === 'true' ? 'opening' : 'works';
    selectTab(next); $(next === 'works' ? 'tab-works' : 'tab-opening').focus();
  }
});
function openSergi(ex){
  $('sergi-title').textContent = ex.name;
  $('sergi-date').textContent = ex.date || ex.year || '';
  // Sergi yazısı: her eleman ayrı paragraf; kısa ilk satır vurgulanır, kısa son satır imza gibi durur
  const desc = $('sergi-desc'); desc.innerHTML = '';
  ex.desc.forEach((t, k, arr) => {
    const p = document.createElement('p');
    if(t && typeof t === 'object'){
      const b = document.createElement('strong'); b.className = 'term'; b.textContent = t.term + ':';
      p.append(b, document.createTextNode(' ' + t.text));
    } else {
      const term = String(t).match(/^([A-ZÇĞİÖŞÜ][a-zçğıöşü]+):\s+/);
      if(term){ const b = document.createElement('strong'); b.className = 'term'; b.textContent = term[1] + ':'; p.append(b, document.createTextNode(' ' + t.slice(term[0].length))); }
      else p.textContent = t;
      if(k === 0 && arr.length > 1 && t.length < 40) p.className = 'lead-line';
      else if(k === arr.length - 1 && arr.length > 1 && t.length < 40) p.className = 'sign';
    }
    desc.appendChild(p);
  });
  desc.hidden = !ex.desc.length;
  desc.classList.remove('open');
  desc.classList.toggle('fold', ex.desc.length > 2 || ex.desc.map(d => typeof d === 'string' ? d : d.text).join(' ').length > 700);
  $('sergi-more').setAttribute('aria-expanded', 'false');
  $('sergi-participants').innerHTML = ex.participants.map(n => { const t = String(n).trim(), k = /^\*\*(.+)\*\*$/.exec(t); return '<li>' + (k ? '<strong>' + esc(k[1]) + '</strong>' : esc(t)) + '</li>'; }).join('');
  $('sergi-participants-wrap').hidden = !ex.participants.length;
  if(!ex.desc.length && ex.participants.length) $('sergi-participants-wrap').style.marginTop = '0'; else $('sergi-participants-wrap').style.marginTop = '';

  // afiş ve kitap ayracı
  const media = $('sergi-media'); media.innerHTML = '';
  const mList = [], mCaps = [];
  if(ex.poster){ mList.push(ex.poster); mCaps.push(ex.name + ' · Afiş'); }
  const sides = ex.bookmark ? [[ex.bookmark.front,'Ön yüz'],[ex.bookmark.back,'Arka yüz']].filter(s => s[0]) : [];
  sides.forEach(s => { mList.push(s[0]); mCaps.push(ex.name + ' · Kitap ayracı, ' + s[1].toLocaleLowerCase('tr')); });
  if(ex.poster){
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Afişi büyüt');
    b.innerHTML = '<img class="poster-img" alt="' + esc(ex.name) + ' sergi afişi">';
    setT(b.querySelector('img'), ex.poster);
    b.addEventListener('click', () => openLightbox(0, mList, mCaps));
    media.appendChild(b);
  } else {
    media.innerHTML = '<div class="placeholder" style="aspect-ratio:1/1.414">Sergi afişi yakında</div>';
  }
  if(sides.length){
    const wrap = document.createElement('div');
    wrap.innerHTML = '<h2>Kitap ayracı</h2><div class="bookmark"></div>';
    const off = ex.poster ? 1 : 0;
    sides.forEach((s, k) => {
      const fig = document.createElement('figure');
      fig.innerHTML = '<button type="button" aria-label="' + s[1] + ' — büyüt"><img class="bm-img" alt="' + esc(ex.name) + ' kitap ayracı, ' + s[1].toLocaleLowerCase('tr') + '"></button><figcaption>' + s[1] + '</figcaption>';
      setT(fig.querySelector('img'), s[0]);
      fig.querySelector('button').addEventListener('click', () => openLightbox(off + k, mList, mCaps));
      wrap.querySelector('.bookmark').appendChild(fig);
    });
    media.appendChild(wrap);
  }
  $('n-works').textContent = ex.works.length ? '(' + ex.works.length + ')' : '';
  $('n-opening').textContent = ex.opening.length ? '(' + ex.opening.length + ')' : '';
  GAL.works = ex.works; GAL.opening = ex.opening; GAL.name = ex.name;
  renderWall($('sergi-works'), ex.works, ex.name + ' sergisinden', 'Bu bölümün fotoğrafları yakında eklenecek.');
  renderWall($('sergi-opening'), ex.opening, ex.name + ' açılış günü', 'Bu bölümün fotoğrafları yakında eklenecek.');
  selectTab(ex.works.length || !ex.opening.length ? 'works' : 'opening');
  document.title = ex.name + ' · Sergiler · Ege Fotoğraf Topluluğu';
}

// ── Portfolyo ─────────────────────────────────────────────────
function renderPortfolyo(uyeler){
  MEMBERS = uyeler.map((u, i, all) => {
    let sl = slug(u.ad);
    if(all.slice(0, i).some(o => slug(o.ad) === sl)) sl += '-' + (i + 1);
    const ig = String(u.instagram || '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, '');
    return { slug: sl, name: u.ad || '', photos: (u.fotograflar || []).filter(Boolean), bio: String(u.tanitim || '').trim(), gear: String(u.ekipman || '').trim(), ig: /^[A-Za-z0-9._]{1,30}$/.test(ig) ? ig : '' };
  }).filter(m => m.photos.length);   // fotoğrafı olmayan üyeler listede gösterilmez; fotoğraf eklenince kendiliğinden görünür
  MEMBERS.forEach(m => m.photos.forEach(p => { if(!photoOwner.has(p)) photoOwner.set(p, m.name); }));
  $('member-list').innerHTML = MEMBERS.length ? MEMBERS.map(m =>
    '<a class="member rv" href="#/portfolyo/' + m.slug + '">' +
      '<div class="info"><h2>' + esc(m.name) + '</h2>' + (m.gear ? '<span class="gear">' + esc(m.gear) + '</span>' : '') + '<p>' + m.photos.length + ' fotoğraf <span class="arr" aria-hidden="true">→</span></p></div>' +
      '<div class="ph"><img ' + TI(m.photos[0]) + ' alt="' + esc(m.name) + ' portfolyo kapağı" loading="lazy" decoding="async"></div>' +
    '</a>').join('') : '<p class="empty-note">Üye portfolyoları yakında eklenecek.</p>';
}
function openMember(m){
  $('detail-name').textContent = m.name;
  $('detail-count').textContent = m.photos.length ? m.photos.length + ' fotoğraf' : '';
  $('detail-bio').textContent = m.bio;
  const meta = [];
  if(m.gear) meta.push('<div><dt>Makine ve film</dt><dd>' + esc(m.gear) + '</dd></div>');
  if(m.ig) meta.push('<div><dt>Instagram</dt><dd><a class="tlink" href="https://www.instagram.com/' + esc(m.ig) + '/" target="_blank" rel="noopener">@' + esc(m.ig) + ' ↗</a></dd></div>');
  $('detail-meta').innerHTML = meta.join('');
  $('detail-profile').hidden = !m.bio && !meta.length;
  const grid = $('detail-grid');
  document.title = m.name + ' · Portfolyo · Ege Fotoğraf Topluluğu';
  if(!m.photos.length){
    grid._mosaic = null; grid.className = ''; grid.style.height = '';
    grid.innerHTML = '<p class="empty-note">Bu üyenin fotoğrafları yakında eklenecek.</p>';
    return;
  }
  buildMosaic(grid, m.photos, m.name + ' portfolyosundan bir fotoğraf', idx => openLightbox(idx, m.photos, m.photos.map(() => m.name)));
}

/* ---------- Mozaik (kolaj) yerleşim ----------
   Fotoğraflar bir ağaç yapısında ya yan yana (aynı yükseklik) ya da üst üste
   (aynı genişlik) birleştirilir. Bu birleştirme en-boy oranlarını birebir korur,
   kırpma yapmaz ve boşluk bırakmaz; sonuç tek bir dikdörtgen tuvaldir.
   Fotoğrafların arasında ince bir karanlık oda boşluğu bırakılır. */
const ratioCache = new Map();
function getRatio(src){
  if(ratioCache.has(src)) return Promise.resolve(ratioCache.get(src));
  return new Promise(res => {
    const im = new Image();
    im.onload = () => { const r = im.naturalWidth / im.naturalHeight || 1; ratioCache.set(src, r); res(r); };
    im.onerror = () => { if(im.src.includes('/k/')){ im.src = src; } else res(1); };
    im.src = T(src);   // oran küçük kopyadan okunur, daha hızlı
  });
}
function seededRandom(seed){
  let t = seed >>> 0;
  return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; };
}
function hashStr(s){ let x = 2166136261; for(const c of s){ x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; }
function randomTree(idx, ratios, rnd, targetAr){
  if(idx.length === 1) return { leaf: idx[0], ar: ratios[idx[0]] };
  const n = idx.length;
  const k = Math.max(1, Math.min(n - 1, Math.round(n / 2 + (rnd() - 0.5) * n * 0.7)));
  const ta = targetAr * k / n, tb = targetAr * (n - k) / n;
  const a = randomTree(idx.slice(0, k), ratios, rnd, ta), b = randomTree(idx.slice(k), ratios, rnd, tb);
  const arH = a.ar + b.ar, arV = 1 / (1 / a.ar + 1 / b.ar);
  let horiz = Math.abs(Math.log(arH / targetAr)) < Math.abs(Math.log(arV / targetAr));
  if(rnd() < 0.3) horiz = !horiz;
  return { a, b, horiz, ar: horiz ? arH : arV };
}
function placeTree(node, x, y, w, h, out){
  if(node.leaf !== undefined){ out.push({ i: node.leaf, x, y, w, h }); return; }
  if(node.horiz){ const wa = h * node.a.ar; placeTree(node.a, x, y, wa, h, out); placeTree(node.b, x + wa, y, w - wa, h, out); }
  else { const ha = w / node.a.ar; placeTree(node.a, x, y, w, ha, out); placeTree(node.b, x, y + ha, w, h - ha, out); }
}
function collageLayout(ratios, width, seed){
  const n = ratios.length;
  if(n === 1) return { H: width / ratios[0], rects: [{ i: 0, x: 0, y: 0, w: width, h: width / ratios[0] }] };
  const perRow = width < 520 ? 1.5 : width < 900 ? 2.2 : 2.8;
  const targetH = n * Math.pow(width / perRow, 2) * 0.8 / width;
  const minSide = width < 520 ? 110 : width < 900 ? 160 : 190;
  const rnd = seededRandom(seed);
  let best = null;
  for(let t = 0; t < 900; t++){
    const order = ratios.map((_, i) => i);
    for(let i = n - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const groups = Math.max(1, Math.round(n / (perRow * 1.7)));
    const bands = []; let start = 0;
    for(let g = 0; g < groups; g++){
      const left = n - start, rest = groups - g;
      let size = rest === 1 ? left : Math.round(left / rest * (0.75 + rnd() * 0.5));
      size = Math.max(1, Math.min(left - (rest - 1), size));
      bands.push(randomTree(order.slice(start, start + size), ratios, rnd, width / (targetH * size / n)));
      start += size;
    }
    let tree = bands[0];
    for(let g = 1; g < bands.length; g++) tree = { a: tree, b: bands[g], horiz: false, ar: 1 / (1 / tree.ar + 1 / bands[g].ar) };
    const H = width / tree.ar;
    const rects = []; placeTree(tree, 0, 0, width, H, rects);
    const areas = rects.map(r => r.w * r.h);
    const spread = Math.max(...areas) / Math.min(...areas);
    const smallest = Math.min(...rects.map(r => Math.min(r.w, r.h)));
    let score = Math.pow(Math.log(H / targetH), 2) * 6;
    if(spread > 4.5) score += Math.pow(spread - 4.5, 2);
    if(spread < 2) score += (2 - spread) * 2;
    if(smallest < minSide) score += Math.pow((minSide - smallest) / 20, 2);
    if(!best || score < best.score) best = { score, H, rects };
  }
  return best;
}
function renderMosaic(el){
  const st = el._mosaic; if(!st) return;
  const width = el.clientWidth; if(!width) return;
  if(st.lastWidth === width) return;
  st.lastWidth = width;
  const lay = collageLayout(st.ratios, width, st.seed);
  const g = width < 600 ? 4 : 8;   // fotoğraflar arası boşluk
  el.innerHTML = '';
  el.style.height = Math.round(lay.H) + 'px';
  lay.rects.forEach(r => {
    const x0 = Math.round(r.x), y0 = Math.round(r.y), x1 = Math.round(r.x + r.w), y1 = Math.round(r.y + r.h);
    const fig = document.createElement('figure');
    const lft = x0 === 0 ? 0 : g / 2, rgt = x1 >= width - 1 ? 0 : g / 2, top = y0 === 0 ? 0 : g / 2, bot = y1 >= Math.round(lay.H) - 1 ? 0 : g / 2;
    fig.style.left = (x0 + lft) + 'px'; fig.style.top = (y0 + top) + 'px';
    fig.style.width = (x1 - x0 - lft - rgt) + 'px'; fig.style.height = (y1 - y0 - top - bot) + 'px';
    fig.innerHTML = '<button type="button"><img decoding="async"></button>';
    const img = fig.querySelector('img');
    setT(img, st.srcs[r.i]); img.alt = st.alt;
    fig.querySelector('button').setAttribute('aria-label', 'Büyüt: ' + st.alt);
    fig.querySelector('button').addEventListener('click', () => st.onClick(r.i));
    el.appendChild(fig);
  });
}
function buildMosaic(el, srcs, alt, onClick){
  el.innerHTML = ''; el.style.height = ''; el.className = 'mosaic';
  const token = {}; el._token = token;
  Promise.all(srcs.map(getRatio)).then(ratios => {
    if(el._token !== token) return;   // bu arada başka bir üyeye geçildiyse eskisini çizme
    el._mosaic = { srcs, ratios, alt, onClick, lastWidth: 0, seed: hashStr(alt) };
    renderMosaic(el);
    if(!el._ro && 'ResizeObserver' in window){ el._ro = new ResizeObserver(() => renderMosaic(el)); el._ro.observe(el); }
  });
}

// ── Yönlendirme: her sayfanın kendi adresi var (#/sergiler/sokak gibi) ──
const VIEWS = ['home','portfolyo','etkinlikler','bulten','dergiler','sergiler','envanter','atolye','rehber'];
const TITLES = {home:'Ege Fotoğraf Topluluğu', portfolyo:'Portfolyo', etkinlikler:'Etkinlikler', bulten:'Bülten', dergiler:'Dergiler', sergiler:'Sergiler', envanter:'Envanter', atolye:'Atölye', rehber:'Rehber'};
let current = null, pending = null;
function isView(v){ return current && current.view === v; }
function parseRoute(){
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const first = parts[0] || '';
  if(first === 'duyurular' || first === 'katil' || first === 'iletisim' || first === 'hakkimizda') return { view: first === 'iletisim' ? (current ? current.view : 'home') : 'home', anchor: first, nav: first };
  if(VIEWS.includes(first)) return { view: first, item: parts[1] || null, page: parts[2] || null, nav: first };
  // eski bağlantılar (#duyurular, #iletisim) da çalışsın
  if(['duyurular','iletisim','hakkimizda'].includes(location.hash.slice(1))) return { view: 'home', anchor: location.hash.slice(1), nav: location.hash.slice(1) };
  return { view: 'home', nav: 'home' };
}
function setNav(nav, view){
  document.querySelectorAll('[data-nav]').forEach(a => {
    if(a.dataset.nav === nav || (a.dataset.nav === view && nav !== 'iletisim')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  document.querySelectorAll('.has-sub').forEach(l => l.querySelector('button').classList.toggle('current', !!l.querySelector('[aria-current]')));
}
// Modül sürümü: her yayında artırın, telefonlarda eski dosya önbellekte kalmasın
const SURUM = '20261223c';
// Atölye: aynı anda tek araç açıktır; stüdyo motoru yalnızca sekmesi açılınca yüklenir
const modul = (ad, yol) => window['__' + ad] = window['__' + ad] || import(`./${yol}?v=${SURUM}`);
function atolyeAc(id){
  document.querySelectorAll('[data-at]').forEach(t => { const a = t.dataset.at === id; t.setAttribute('aria-selected', a); t.tabIndex = a ? 0 : -1; $(t.dataset.at).hidden = !a; });
  if(id === 'studyo') modul('studyo', 'studyo.js').then(m => m.baslat()).catch(err => {
    console.error(err);
    const f = $('st-foto'); if(f && !f.querySelector('.empty-note')) f.insertAdjacentHTML('beforeend', '<p class="empty-note">Stüdyo şu anda yüklenemedi. Sayfayı yenile.</p>');
  });
  else modul('kamera', 'kamera.js').then(m => m.baslat()).catch(err => {
    console.error(err);
    const k = $('kx'); if(k && !k.querySelector('.empty-note')) k.insertAdjacentHTML('afterbegin', '<p class="empty-note">Kamera şu anda yüklenemedi. Sayfayı yenile.</p>');
  });
}
document.querySelectorAll('[data-at]').forEach((t, i, L) => {
  t.addEventListener('click', () => atolyeAc(t.dataset.at));
  t.addEventListener('keydown', e => { if(e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ e.preventDefault(); const y = L[1 - i]; atolyeAc(y.dataset.at); y.focus(); } });
});
function route(){
  const r = parseRoute();
  const prev = current;
  current = r;
  closeMenu();
  // içerik henüz yüklenmediyse ayrıntı sayfası sonra açılır
  if(r.item && ((r.view === 'sergiler' && !DATA.sergiler) || (r.view === 'portfolyo' && !DATA.portfolyo) || (r.view === 'dergiler' && !DATA.dergiler))){ pending = r; }
  const changed = !prev || prev.view !== r.view || prev.item !== r.item;
  VIEWS.forEach(v => $('view-' + v).classList.toggle('active', v === r.view));
  setNav(r.nav, r.view);
  document.title = r.view === 'home' ? TITLES.home : TITLES[r.view] + ' · Ege Fotoğraf Topluluğu';

  // Her sayfanın kurulumu ayrı korunur: birindeki hata gezinmeyi, kaydırmayı ve öbür sayfaları bozmaz
  const guvenli = (ad, is) => { try{ is(); }catch(err){ console.error(ad, err); const v = $('view-' + r.view); if(v && !v.querySelector('.sayfa-hata')) v.insertAdjacentHTML('beforeend', '<p class="wrap empty-note sayfa-hata">Bu sayfanın bir bölümü yüklenemedi. Sayfayı yenilemeyi deneyin.</p>'); } };
  if(r.view === 'sergiler') guvenli('sergiler', () => {
    const ex = r.item && EXHIBITIONS.find(e => e.slug === r.item);
    $('sergiler-list').hidden = !!ex || !!(r.item && !DATA.sergiler); $('sergiler-detail').hidden = !ex;
    if(ex && changed) openSergi(ex);
  });
  if(r.view === 'rehber'){
    modul('rehber', 'rehber.js').then(m => {
      if(!isView('rehber')) return;
      const c = current; m.goster(c.item, c.page);
      if(!c.page && !c.anchor) window.scrollTo(0, 0);
    }).catch(err => { console.error(err); $('rehber-govde').innerHTML = '<p class="empty-note">Rehber şu anda yüklenemedi. Lütfen sayfayı yenileyin.</p>'; });
  }
  if(r.view === 'atolye'){
    const h = sessionStorage.getItem('atolyeHedef'); sessionStorage.removeItem('atolyeHedef');
    const acik = document.querySelector('[data-at][aria-selected="true"]').dataset.at;
    atolyeAc(r.item === 'studyo' ? 'studyo' : r.item === 'kamera' ? 'lab-kamera' : h || acik);
  }
  if(r.view === 'dergiler') guvenli('dergiler', () => {
    const d = r.item && DERGILER.find(e => e.slug === r.item && e.sayfalar.length);
    $('dergiler-list').hidden = !!d || !!(r.item && !DATA.dergiler); $('dergi-okuyucu').hidden = !d;
    if(d && (changed || !OK.d || OK.d.slug !== d.slug)) openDergi(d, Number(r.page) || 1);
    else if(d && r.page && Number(r.page) - 1 !== OK.i) sayfaGit(Number(r.page) - 1);
  });
  if(r.view === 'portfolyo') guvenli('portfolyo', () => {
    const m = r.item && MEMBERS.find(e => e.slug === r.item);
    $('portfolyo-list').hidden = !!m || !!(r.item && !DATA.portfolyo); $('portfolyo-detail').hidden = !m;
    if(m && changed) openMember(m);
  });
  if(r.anchor){
    const t = $(r.anchor);
    if(t) requestAnimationFrame(() => t.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'start'}));
  } else if(changed){
    window.scrollTo(0, 0);
    if(prev) $('icerik').focus({preventScroll:true});
  }
  reveal();
}
window.addEventListener('hashchange', route);

// ── Paylaş: sergi, üye ve dergi bağlantıları kendi önizlemesiyle paylaşılır ──
// /sergiler/<ad>/ gibi adresler Netlify'da araclar/paylasim.mjs ile üretilir.
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-share]'); if(!b || !current || !current.item) return;
  const url = location.origin + '/' + current.view + '/' + current.item + '/';
  const title = document.title;
  const ok = () => { const t = b.innerHTML; b.classList.add('done'); b.textContent = 'Bağlantı kopyalandı'; setTimeout(() => { b.classList.remove('done'); b.innerHTML = t; }, 2200); };
  try{
    if(navigator.share && matchMedia('(pointer:coarse)').matches){ await navigator.share({ title, url }); return; }
    await navigator.clipboard.writeText(url); ok();
  }catch(err){
    if(err && err.name === 'AbortError') return;
    prompt('Bağlantıyı kopyalayın:', url);
  }
});

// ── Ziyaretçi sayacı (GoatCounter; çerez kullanmaz) ──
// goatcounter.com'da ücretsiz hesap açıp kodu buraya yazın, örn. 'efot'. Boşken sayaç çalışmaz.
const SAYAC_KODU = '';
function sayacKur(kod){
  kod = String(kod || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\.goatcounter\.com.*$/, '');
  if(!/^[a-z0-9-]{2,50}$/.test(kod) || /^(localhost|127\.)/.test(location.hostname) || window.goatcounter) return;
  window.goatcounter = { no_onload: true };
  const sc = document.createElement('script'); sc.async = true; sc.src = './vendor/goatcounter.js';
  sc.dataset.goatcounter = 'https://' + kod + '.goatcounter.com/count';
  sc.onload = () => sayfaSay();
  document.head.appendChild(sc);
}
// Kod panelden (Anasayfa ve site ayarları → Ziyaretçi sayacı) girilir; boşsa sayaç yüklenmez
if(SAYAC_KODU) sayacKur(SAYAC_KODU);
else loadContent('anasayfa').then(d => sayacKur(d.sayac_kodu)).catch(() => {});
function sayfaSay(){
  if(!window.goatcounter || !window.goatcounter.count) return;
  const yol = '/' + location.hash.replace(/^#\/?/, '');
  window.goatcounter.count({ path: yol, title: document.title });
}
window.addEventListener('hashchange', () => setTimeout(sayfaSay, 50));

// ── Site içi arama: Rehber, sözlük, sergiler, portfolyo, envanter, dergiler, etkinlikler ──
let ARA_DIZIN = null;
const araSade = t => String(t || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '');
async function araDizini(){
  if(ARA_DIZIN) return ARA_DIZIN;
  const D = [], ekle = (grup, baslik, alt, href, metin, dis) => D.push({ grup, baslik, alt, href, dis, ara: araSade(baslik + ' ' + (alt || '') + ' ' + (metin || '')), bas: araSade(baslik) });
  const veri = async n => DATA[n] || (DATA[n] = await loadContent(n).catch(() => ({})));
  const [ri, sg, pf, ev, dg, et, du] = await Promise.all([import('./rehber-icerik.js').catch(() => null), veri('sergiler'), veri('portfolyo'), veri('envanter'), veri('dergiler'), veri('etkinlikler'), veri('duyurular')]);
  const metinOf = h => String(h || '').replace(/<[^>]+>/g, ' ');
  if(ri){
    ri.KONULAR.forEach(k => ekle('Rehber', k.baslik, k.ozet, '#/rehber/' + k.slug, k.bolumler.map(b => b.b + ' ' + metinOf(b.h)).join(' ')));
    ri.SOZLUK.forEach(t => ekle('Sözlük', t.tr, t.tanim, '#/rehber/sozluk/' + t.id, t.en));
  }
  [['#/atolye', 'Atölye: pozlama üçgeni', 'Diyafram, enstantane ve ISO ile sanal bir makinede çekim yapın; histogram ve ND filtre'], ['#/atolye', 'Atölye: lens ve mesafe', 'Odak uzaklığı, konuya uzaklık ve alan derinliği üç boyutlu sahnede']].forEach(a => ekle('Atölye', a[1], a[2], a[0], 'histogram nd filtre bokeh alan derinliği'));
  (sg.sergiler || []).forEach((x, i, all) => { const e = toExhibition(x, i, all); ekle('Sergiler', e.name + (e.year ? ' (' + e.year + ')' : ''), e.date, '#/sergiler/' + e.slug, e.participants.join(' ') + ' ' + e.works.map(w => w.by).join(' ')); });
  (pf.uyeler || []).forEach((u, i, all) => { let sl = slug(u.ad); if(all.slice(0, i).some(o => slug(o.ad) === sl)) sl += '-' + (i + 1); ekle('Portfolyo', u.ad, u.ekipman || u.tanitim || 'Üye portfolyosu', '#/portfolyo/' + sl, u.tanitim); });
  (ev.kameralar || []).forEach(k => ekle('Envanter', k.model, [k.film ? k.film + ' film' : '', k.tur].filter(Boolean).join(' · '), '#/envanter', [k.aciklama, k.lensler, k.yuva, k.pil].join(' ')));
  (ev.kitaplar || []).forEach(b => ekle('Kitap ve dergi arşivi', b.baslik, b.etiket, '#/envanter', b.not));
  (dg.dergiler || []).forEach(d => ekle('Dergiler', d.ad, [d.donem, d.yer].filter(Boolean).join(' · '), realLink(d.link) || '#/dergiler', '', !!realLink(d.link)));
  (et.gruplar || []).forEach(g => (g.ogeler || []).forEach(o => ekle('Etkinlikler', o.baslik, g.baslik, '#/etkinlikler', String(o.aciklama || '').replace(/^\[.*\]$/, ''))));
  (du.duyurular || []).forEach(d => ekle('Duyurular', d.baslik, [d.tarih, d.gun].filter(Boolean).join(' · '), '#/duyurular', d.metin));
  return (ARA_DIZIN = D);
}
const SIRA = ['Rehber', 'Sözlük', 'Atölye', 'Sergiler', 'Portfolyo', 'Etkinlikler', 'Duyurular', 'Dergiler', 'Envanter', 'Kitap ve dergi arşivi'];
async function araYap(){
  const q = araSade($('araG').value).trim(), el = $('araSonuc');
  if(q.length < 2){ el.innerHTML = '<p class="ara-bos">En az iki harf yazın. Örneğin: bokeh, karanlık oda, Nikon, sokak.</p>'; return; }
  const D = await araDizini(), k = q.split(/\s+/);
  const bul = D.filter(x => k.every(w => x.ara.includes(w))).map(x => ({ x, p: (x.bas.startsWith(q) ? 3 : 0) + (x.bas.includes(q) ? 2 : 0) }));
  if(!bul.length){ el.innerHTML = '<p class="ara-bos">“' + esc($('araG').value) + '” için bir şey bulamadık.</p>'; return; }
  const isaret = t => { let h = esc(t); const w = esc($('araG').value.trim()); if(!w) return h; const i = araSade(t).indexOf(araSade($('araG').value.trim())); return i >= 0 ? esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + w.length)) + '</mark>' + esc(t.slice(i + w.length)) : h; };
  const enIyi = g => Math.max(-1, ...bul.filter(b => b.x.grup === g).map(b => b.p));
  el.innerHTML = SIRA.slice().sort((a, b) => enIyi(b) - enIyi(a) || SIRA.indexOf(a) - SIRA.indexOf(b)).map(g => {
    const l = bul.filter(b => b.x.grup === g).sort((a, b) => b.p - a.p).slice(0, g === 'Sözlük' || g === 'Kitap ve dergi arşivi' ? 6 : 5);
    return l.length ? '<h3>' + g + '</h3><ul>' + l.map(({ x }) => '<li><a href="' + esc(x.href) + '"' + (x.dis ? ' target="_blank" rel="noopener"' : '') + '><b>' + isaret(x.baslik) + (x.dis ? ' ↗' : '') + '</b>' + (x.alt ? '<span>' + esc(x.alt) + '</span>' : '') + '</a></li>').join('') + '</ul>' : '';
  }).join('');
}
function araAc(){ const d = $('araDlg'); if(d.open) return; closeMenu && closeMenu(); d.showModal ? d.showModal() : d.setAttribute('open', ''); $('araG').select(); araYap(); araDizini(); }
$('araAc').addEventListener('click', araAc);
$('araKapat').addEventListener('click', () => $('araDlg').close());
$('araDlg').addEventListener('click', e => { if(e.target === $('araDlg')) $('araDlg').close(); if(e.target.closest('.ara-sonuc a')) $('araDlg').close(); });
let araZ = 0; $('araG').addEventListener('input', () => { clearTimeout(araZ); araZ = setTimeout(araYap, 120); });
$('araG').addEventListener('keydown', e => {
  const l = [...$('araSonuc').querySelectorAll('a')]; if(!l.length) return;
  let i = l.findIndex(a => a.classList.contains('secili'));
  if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); l.forEach(a => a.classList.remove('secili')); i = e.key === 'ArrowDown' ? Math.min(l.length - 1, i + 1) : Math.max(0, i - 1); l[i].classList.add('secili'); l[i].scrollIntoView({ block: 'nearest' }); }
  if(e.key === 'Enter'){ e.preventDefault(); (l[i] || l[0]).click(); }
});
document.addEventListener('keydown', e => { if(e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !e.metaKey && !e.ctrlKey){ e.preventDefault(); araAc(); } });

// ── Menü ──────────────────────────────────────────────────────
const menu = $('menu'), menuBtn = $('menuBtn'), altlar = [...document.querySelectorAll('.has-sub')];
const altAc = (li, ac) => { li.classList.toggle('open', ac); li.querySelector('button').setAttribute('aria-expanded', ac); };
function closeMenu(){ menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-open'); altlar.forEach(l => altAc(l, false)); }
menuBtn.addEventListener('click', () => {
  const open = !menu.classList.contains('open');
  menu.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); document.body.classList.toggle('menu-open', open);
});
const genisMenu = matchMedia('(hover:hover) and (min-width:1061px)');
altlar.forEach(li => {
  li.querySelector('button').addEventListener('click', e => { e.stopPropagation(); const ac = genisMenu.matches && e.detail ? true : !li.classList.contains('open'); altlar.forEach(l => altAc(l, l === li && ac)); });
  li.addEventListener('mouseenter', () => { if(genisMenu.matches) altlar.forEach(l => altAc(l, l === li)); });
  li.addEventListener('mouseleave', () => { if(genisMenu.matches) altAc(li, false); });
  li.addEventListener('focusout', e => { if(genisMenu.matches && !li.contains(e.relatedTarget)) altAc(li, false); });
});
document.addEventListener('click', e => { altlar.forEach(l => { if(!l.contains(e.target)) altAc(l, false); }); });
document.addEventListener('keydown', e => { if(e.key === 'Escape' && !lb.classList.contains('open')) closeMenu(); });
// aynı bağlantıya ikinci kez basınca da (#/duyurular gibi) yerine kaydır
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#/"]');
  if(a && a.getAttribute('href') === location.hash){ e.preventDefault(); route(); }
});

// ── Film şeridi delikleri ─────────────────────────────────────
document.querySelectorAll('.perf').forEach(p => { p.innerHTML = '<i></i>'.repeat(90); });

// ── İçeriği yükle ve sayfayı doldur ───────────────────────────
route();
reveal();
let ANA = [];
const jobs = [
  ['portfolyo',   d => renderPortfolyo(d.uyeler || []), 'member-list', 'Portfolyo'],
  ['anasayfa',    d => { ANA = d.arka_plan_fotograflari || []; }, null, ''],
  ['duyurular',   d => renderDuyurular(d.duyurular || []), 'duyuru-list', 'Duyurular'],
  ['etkinlikler', d => { renderEtkinlikler(d.gruplar || []); renderAnlar(d.gruplar || []); }, 'etkinlik-groups', 'Etkinlikler'],
  ['bulten',      d => renderBulten(d.sayilar || []), 'bulten-list', 'Bülten'],
  ['dergiler',    d => renderDergiler(d.dergiler || []), 'dergi-list', 'Dergiler'],
  ['sergiler',    d => renderSergiler(d.sergiler || []), 'sergi-list', 'Sergiler'],
  ['envanter',    d => renderEnvanter(d), 'kamera-list', 'Envanter']
];

// ── Haftanın görevi ve günün terimi ───────────────────────────
const AY_ADI = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const trTarih = iso => { const [y, m, d] = String(iso).split('-').map(Number); return d + ' ' + AY_ADI[m - 1]; };
function renderGorev(d){
  const list = (d.gorevler || []).filter(g => g.baslik && g.baslangic && g.bitis).sort((a, b) => a.baslangic.localeCompare(b.baslangic));
  if(!list.length) return;
  const bugun = new Date(); const b = bugun.getFullYear() + '-' + String(bugun.getMonth() + 1).padStart(2, '0') + '-' + String(bugun.getDate()).padStart(2, '0');
  let g = list.find(x => x.baslangic <= b && b <= x.bitis) || list.find(x => x.baslangic > b);
  let aktif = !!g && g.baslangic <= b && b <= g.bitis;
  if(!g){
    // takvim bittiyse görevler haftalık olarak baştan döner
    const gun = (Date.parse(b) - Date.parse(list[0].baslangic)) / 864e5, hafta = Math.floor(gun / 7);
    g = list[hafta % list.length]; aktif = true;
    const bas = new Date(Date.parse(list[0].baslangic) + hafta * 7 * 864e5), bit = new Date(bas.getTime() + 6 * 864e5);
    g = { ...g, baslangic: bas.toISOString().slice(0, 10), bitis: bit.toISOString().slice(0, 10) };
  }
  const sonraki = list[(list.indexOf(list.find(x => x.baslik === g.baslik)) + 1) % list.length];
  $('gorev-sonraki').textContent = sonraki && sonraki.baslik !== g.baslik ? 'Gelecek hafta: ' + sonraki.baslik : '';
  $('gorev-tarih').textContent = aktif ? 'Son gün: ' + trTarih(g.bitis) : (g.baslangic > b ? trTarih(g.baslangic) + '’de başlıyor' : trTarih(g.bitis) + '’de sona erdi');
  $('gorev-baslik').textContent = g.baslik;
  $('gorev-metin').textContent = g.aciklama || '';
  const et = d.etiket || '#efotgorev';
  $('gorev-etiket').textContent = et;
  $('gorev-etiket').onclick = async e => { try{ await navigator.clipboard.writeText(et); e.currentTarget.classList.add('kopyalandi'); setTimeout(() => $('gorev-etiket').classList.remove('kopyalandi'), 2000); }catch(_){} };
  $('gorev-oku').href = g.konu ? '#/rehber/' + g.konu : '#/rehber';
  $('gorev').hidden = false;
  const duvar = (d.duvar || []).filter(x => x && x.foto).slice(0, 12);
  if(duvar.length){
    $('duvar-etiket').textContent = et;
    $('duvar-liste').innerHTML = duvar.map(x => {
      const ig = x.instagram ? String(x.instagram).replace(/^@/, '').trim() : '';
      const alt = [x.uye, x.gorev].filter(Boolean).join(', ');
      const ic = '<figure><div class="kare"><img ' + TI(x.foto) + ' alt="' + esc(alt ? alt + ' — görev karesi' : 'Görev karesi') + '" loading="lazy" decoding="async"></div><figcaption><b>' + esc(x.uye || '') + '</b><span>' + esc(x.gorev || '') + '</span></figcaption></figure>';
      return '<li>' + (ig ? '<a href="https://www.instagram.com/' + encodeURIComponent(ig) + '/" target="_blank" rel="noopener">' + ic + '</a>' : ic) + '</li>';
    }).join('');
    $('gorev-duvari').hidden = false; reveal($('gorev-duvari'));
  }
}
loadContent('gorev').then(renderGorev).catch(err => console.error(err));
loadContent('karanlikoda').then(d => {
  const list = (d.baskilar || []).filter(x => x && x.foto);
  if(!list.length) return;
  $('ko-liste').innerHTML = list.slice(0, 9).map(x => '<li><figure class="ko-baski"><img ' + TI(x.foto) + ' alt="' + esc((x.baslik || 'Baskı') + (x.uye ? ', ' + x.uye : '')) + '" loading="lazy" decoding="async"><figcaption><b>' + esc(x.baslik || 'Adsız') + '</b><span>' + esc([x.uye, x.kagit, x.kamera && x.film ? x.kamera + ' · ' + x.film : (x.kamera || x.film)].filter(Boolean).join(' · ')) + '</span></figcaption></figure></li>').join('');
  $('karanlik-odadan').hidden = false; reveal($('karanlik-odadan'));
}).catch(() => {});
const gununTerimiYukle = () => (window.__rehber = window.__rehber || import(`./rehber.js?v=${SURUM}`)).then(m => {
  const t = m.gununTerimi();
  $('gt-tr').textContent = t.tr; $('gt-en').textContent = t.en; $('gt-tanim').textContent = t.tanim;
  $('gunun-terimi').href = '#/rehber/sozluk/' + t.id; $('gunun-terimi').hidden = false;
}).catch(err => console.error(err));
if('requestIdleCallback' in window) requestIdleCallback(gununTerimiYukle, { timeout: 2500 }); else setTimeout(gununTerimiYukle, 1200);
const OLCU_HAZIR = fetch('/images/k/olculer.json').then(r => r.ok ? r.json() : {}).catch(() => ({})).then(o => { OLCU = o; });
Promise.all(jobs.map(([name, render, elId, label]) =>
  Promise.all([loadContent(name), OLCU_HAZIR]).then(([d]) => d).then(d => { DATA[name] = d; render(d); reveal(); }).catch(err => {
    console.error(err);
    if(elId) showLoadError($(elId), label);
  })
)).then(() => { startHero(ANA); if(pending){ const p = pending; pending = null; current = null; route(); } });

// Arama kutusunda Enter sayfayı yenilemesin
document.querySelector('#araDlg form').addEventListener('submit', e => e.preventDefault());
