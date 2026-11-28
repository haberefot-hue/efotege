// ─────────────────────────────────────────────────────────────
// EFOT Rehber — görünüm
// #/rehber            → konu listesi
// #/rehber/<konu>     → konu anlatımı
// #/rehber/sozluk     → terimler sözlüğü (#/rehber/sozluk/<terim> ile terime gider)
// ─────────────────────────────────────────────────────────────
import { KATEGORILER, KONULAR, SOZLUK } from './rehber-icerik.js';
import { TESTLER } from './rehber-test.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TERIM = Object.fromEntries(SOZLUK.map(t => [t.id, t]));
const KONU = Object.fromEntries(KONULAR.map(k => [k.slug, k]));
const katAd = id => (KATEGORILER.find(k => k.id === id) || {}).ad || '';
const kucuk = s => s.toLocaleLowerCase('tr');
// ── Mini testler: sonuçlar bu cihazda hatırlanır ──
const TKAYIT = 'efot-rehber-test';
const testler = () => { try{ return JSON.parse(localStorage.getItem(TKAYIT) || '{}'); }catch(_){ return {}; } };
const testYaz = (slug, puan) => { const t = testler(); t[slug] = Math.max(puan, t[slug] || 0); try{ localStorage.setItem(TKAYIT, JSON.stringify(t)); }catch(_){} };
function testBolumu(k){
  const T = TESTLER[k.slug]; if(!T) return '';
  const once = testler()[k.slug];
  return `<section class="rh-test" id="rh-test" data-konu="${k.slug}" aria-labelledby="rh-test-b">
    <h2 id="rh-test-b">Kendini dene</h2>
    <p class="rh-test-alt">Üç kısa soru. ${once != null ? `Daha önce ${once}/${T.length} yaptın.` : 'Cevabını seçince hemen görürsün.'}</p>
    <ol>${T.map((q, i) => `<li class="rh-soru" data-soru="${i}">
      <p>${esc(q.s)}</p>
      <div class="rh-secenek" role="group" aria-label="Seçenekler">${q.c.map((c, j) => `<button type="button" data-cevap="${j}">${esc(c)}</button>`).join('')}</div>
      <p class="rh-aciklama" hidden></p>
    </li>`).join('')}</ol>
    <p class="rh-test-sonuc" aria-live="polite"></p>
  </section>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('.rh-secenek button'); if(!b) return;
  const li = b.closest('.rh-soru'), sec = b.closest('.rh-test'); if(li.dataset.bitti) return;
  const q = TESTLER[sec.dataset.konu][+li.dataset.soru], dogru = +b.dataset.cevap === q.d;
  li.dataset.bitti = dogru ? '1' : '0';
  li.querySelectorAll('button').forEach((x, j) => { x.disabled = true; if(j === q.d) x.classList.add('dogru'); });
  if(!dogru) b.classList.add('yanlis');
  const a = li.querySelector('.rh-aciklama'); a.hidden = false; a.innerHTML = `<b>${dogru ? 'Doğru.' : 'Olmadı.'}</b> ${esc(q.a)}`;
  const hepsi = [...sec.querySelectorAll('.rh-soru')];
  if(hepsi.every(x => x.dataset.bitti)){
    const puan = hepsi.filter(x => x.dataset.bitti === '1').length, n = hepsi.length;
    testYaz(sec.dataset.konu, puan);
    sec.querySelector('.rh-test-sonuc').textContent = puan === n ? `${puan}/${n}. Bu konu tamam; Atölye'de bir de kendin dene.` : `${puan}/${n}. Kaçırdığın yerleri yukarıdaki bölümlerden bir kez daha okuyabilirsin.`;
  }
});
const sade = s => kucuk(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');

// ── Çizimler (SVG) ──────────────────────────────────────────
const SEMA = {
  diyafram(){
    const f = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16];
    const daire = f.map((n, i) => {
      const r = 34 / n * 1.4 * 0.95, x = 50 + i * 96;
      return `<g transform="translate(${x},60)"><circle r="40" fill="none" stroke="var(--light-soft)" stroke-opacity=".35"/><circle r="${r.toFixed(1)}" fill="var(--yellow)"/><text y="68" text-anchor="middle" font-size="15" font-weight="700" fill="var(--light)">f/${String(n).replace('.', ',')}</text></g>`;
    }).join('');
    return `<svg viewBox="0 0 780 150" role="img" aria-label="f/1,4'ten f/16'ya diyafram açıklıkları: her adımda açıklığın alanı yarıya iner">${daire}</svg>
<figcaption>Her adım bir durak: açıklığın alanı yarıya, içeri giren ışık yarıya iner.</figcaption>`;
  },
  histogram(){
    const egri = (fn, x0) => { let d = `M${x0},110`; for(let i = 0; i <= 60; i++){ const t = i / 60; d += ` L${(x0 + t * 220).toFixed(1)},${(110 - fn(t) * 90).toFixed(1)}`; } return d + ` L${x0 + 220},110 Z`; };
    const g = (m, s) => t => Math.exp(-((t - m) ** 2) / (2 * s * s));
    const ornek = [
      ['Az pozlanmış', t => Math.min(1, g(0.08, 0.1)(t) * 1.1 + g(0.3, 0.12)(t) * 0.4)],
      ['Dengeli', t => g(0.5, 0.18)(t) * 0.9 + g(0.25, 0.08)(t) * 0.3],
      ['Patlamış', t => Math.min(1, g(0.78, 0.12)(t) * 0.6 + (t > 0.95 ? 1 : 0))]
    ];
    const ciz = ornek.map(([ad, fn], i) => { const x = 20 + i * 250; return `<rect x="${x}" y="20" width="220" height="90" fill="var(--ground-3)"/><path d="${egri(fn, x)}" fill="var(--light)" fill-opacity=".85"/><text x="${x + 110}" y="134" text-anchor="middle" font-size="15" font-weight="700" fill="var(--light)">${ad}</text><text x="${x}" y="14" font-size="11" fill="var(--light-soft)">siyah</text><text x="${x + 220}" y="14" text-anchor="end" font-size="11" fill="var(--light-soft)">beyaz</text>`; }).join('');
    return `<svg viewBox="0 0 770 145" role="img" aria-label="Üç örnek histogram: sola yığılmış az pozlanmış, ortada dengeli ve sağ kenara dayanmış patlamış">${ciz}</svg>
<figcaption>Aynı sahnenin üç pozlaması. Sağdakinde tonlar beyaz kenara dayanmış: o bölgede ayrıntı yok.</figcaption>`;
  },
  kelvin(){
    const durak = [[1900, '#ff8a1f'], [2700, '#ffa84d'], [3200, '#ffbd73'], [4000, '#ffd7a8'], [5500, '#fff6ea'], [6500, '#e6eeff'], [8000, '#c3d4ff'], [10000, '#a9c1ff']];
    const min = 1900, max = 10000, x = k => 20 + (Math.log(k / min) / Math.log(max / min)) * 740;
    const stops = durak.map(([k, c]) => `<stop offset="${((x(k) - 20) / 740 * 100).toFixed(1)}%" stop-color="${c}"/>`).join('');
    const isaret = [[1900, 'Mum'], [3200, 'Tungsten'], [5500, 'Öğle güneşi'], [6500, 'Kapalı hava'], [8000, 'Gölge']].map(([k, ad]) => `<line x1="${x(k)}" x2="${x(k)}" y1="52" y2="64" stroke="var(--light)"/><text x="${x(k)}" y="80" text-anchor="middle" font-size="13" fill="var(--light)">${ad}</text><text x="${x(k)}" y="98" text-anchor="middle" font-size="12" fill="var(--light-soft)">${k.toLocaleString('tr-TR')} K</text>`).join('');
    return `<svg viewBox="0 0 780 108" role="img" aria-label="Kelvin ölçeği: mum ışığının turuncusundan gölgenin mavisine renk sıcaklıkları"><defs><linearGradient id="kelvinG">${stops}</linearGradient></defs><rect x="20" y="12" width="740" height="40" fill="url(#kelvinG)"/>${isaret}</svg>
<figcaption>Düşük Kelvin sıcak, yüksek Kelvin soğuk ışıktır.</figcaption>`;
  },
  terskare(){
    const kutu = [1, 2, 3, 4].map(d => { const x = 120 + (d - 1) * 165, a = 1 / (d * d); return `<rect x="${x}" y="${70 - 50 * d / 2}" width="10" height="${50 * d}" fill="var(--yellow)" fill-opacity="${(0.2 + a * 0.8).toFixed(2)}"/><text x="${x + 5}" y="150" text-anchor="middle" font-size="14" font-weight="700" fill="var(--light)">${d} m</text><text x="${x + 5}" y="168" text-anchor="middle" font-size="13" fill="var(--light-soft)">${d === 1 ? 'tam ışık' : '1/' + d * d + ' ışık'}</text>`; }).join('');
    return `<svg viewBox="0 0 780 180" role="img" aria-label="Ters kare kanunu: ışık kaynağından 1, 2, 3 ve 4 metre uzakta ışık 1, 1/4, 1/9 ve 1/16'ya iner"><circle cx="40" cy="70" r="16" fill="var(--yellow)"/><path d="M56 62 L640 -30 M56 78 L640 170" stroke="var(--yellow)" stroke-opacity=".3"/>${kutu}</svg>
<figcaption>Uzaklık iki katına çıkınca aynı ışık dört kat geniş bir alana yayılır.</figcaption>`;
  },
  dof(){
    return `<svg viewBox="0 0 780 170" role="img" aria-label="Alan derinliği: odak düzleminin önünde dar, arkasında daha geniş bir net bölge">
<rect x="0" y="0" width="780" height="170" fill="none"/>
<rect x="300" y="20" width="250" height="110" fill="var(--yellow)" fill-opacity=".16"/>
<line x1="380" x2="380" y1="14" y2="136" stroke="var(--yellow)" stroke-width="2"/>
<text x="380" y="154" text-anchor="middle" font-size="13" font-weight="700" fill="var(--yellow)">odak düzlemi</text>
<text x="425" y="40" text-anchor="middle" font-size="13" fill="var(--light)">net alan</text>
<text x="340" y="122" text-anchor="middle" font-size="12" fill="var(--light-soft)">~1/3 önde</text><text x="465" y="122" text-anchor="middle" font-size="12" fill="var(--light-soft)">~2/3 arkada</text>
<rect x="20" y="64" width="40" height="24" rx="4" fill="var(--light)"/><circle cx="40" cy="76" r="7" fill="var(--ground)"/><rect x="60" y="70" width="18" height="12" fill="var(--light)"/>
${[160, 240, 380, 470, 560, 660, 740].map(x => { const d = Math.abs(x - 380); const r = x > 300 && x < 550 ? 3 : Math.min(14, 3 + (x < 300 ? (300 - x) / 9 : (x - 550) / 14)); return `<circle cx="${x}" cy="76" r="${r.toFixed(1)}" fill="var(--light)" fill-opacity="${x > 300 && x < 550 ? 1 : 0.45}"/>`; }).join('')}
</svg>
<figcaption>Net alanın dışındaki noktalar büyüyen bulanıklık dairelerine dönüşür.</figcaption>`;
  },
  sensor(){
    const f = [['Tam kare', 36, 24, 'var(--yellow)'], ['APS-C', 23.5, 15.6, 'var(--light)'], ['Mikro 4/3', 17.3, 13, 'var(--light-soft)'], ['1 inç', 13.2, 8.8, '#8a857c']];
    const s = 6.2;
    const ciz = f.map(([ad, w, h, c], i) => `<rect x="${(390 - w * s / 2).toFixed(1)}" y="${(85 - h * s / 2).toFixed(1)}" width="${(w * s).toFixed(1)}" height="${(h * s).toFixed(1)}" fill="none" stroke="${c}" stroke-width="2"/><text x="${(390 - w * s / 2 + 6).toFixed(1)}" y="${(85 - h * s / 2 + 18).toFixed(1)}" font-size="13" font-weight="700" fill="${c}">${ad}</text>`).join('');
    return `<svg viewBox="0 0 780 170" role="img" aria-label="Sensör boyutları gerçek oranlarıyla iç içe: tam kare, APS-C, Mikro Dört Üçte ve 1 inç">${ciz}</svg>
<figcaption>Gerçek oranlarıyla sensörler. Küçük sensör, objektifin görüntüsünün yalnızca ortasını kullanır.</figcaption>`;
  },
  bit(){
    const bant = (y, n, ad) => { let s = ''; for(let i = 0; i < n; i++){ const v = Math.round(30 + i / (n - 1) * 70); s += `<rect x="${(20 + i * 740 / n).toFixed(2)}" y="${y}" width="${(740 / n + 0.6).toFixed(2)}" height="34" fill="hsl(212 45% ${v}%)"/>`; } return s + `<text x="20" y="${y - 6}" font-size="13" font-weight="700" fill="var(--light)">${ad}</text>`; };
    return `<svg viewBox="0 0 780 170" role="img" aria-label="Aynı gökyüzü geçişi az tonla basamaklı, çok tonla pürüzsüz">${bant(24, 12, 'Düzenlemede zorlanmış 8 bit: basamaklar görünür')}${bant(100, 160, 'Aynı düzenleme RAW ya da 16 bitte: geçiş pürüzsüz')}</svg>
<figcaption>Bantlaşma: ton sayısı azaldığında yumuşak geçişler basamaklara bölünür.</figcaption>`;
  }
};

// ── Ortak parçalar ───────────────────────────────────────────
// ── Geri dönüş: Rehber içinde gezilen sayfaların kısa geçmişi ──
const gecmis = [], kaydirma = {};
function geriHedef(){
  const onceki = gecmis[gecmis.length - 2];
  if(onceki === undefined) return null;
  if(onceki === '') return { ad: 'Tüm konular', geri: true };
  if(onceki.startsWith('sozluk')) return { ad: 'Sözlük', geri: true };
  return KONU[onceki] ? { ad: KONU[onceki].baslik, geri: true } : null;
}
function geriDugmesi(item){
  if(!item) return '';
  const h = geriHedef() || { ad: item === 'sozluk' ? 'Tüm konular' : 'Tüm konular', geri: false };
  return `<a class="rh-geri" href="#/rehber" data-geri="${h.geri ? 1 : 0}" aria-label="Geri: ${esc(h.ad)}"><span aria-hidden="true">←</span><b>${esc(h.ad)}</b><i class="rh-geri-k">Geri</i></a>`;
}
function geriBagla(){
  const g = document.querySelector('.rh-geri');
  if(g) g.addEventListener('click', e => { if(g.dataset.geri === '1'){ e.preventDefault(); history.back(); } });
}
let simdiki = null, simdikiAnahtar = null, kayitAcik = false;
// kaydırma konumunu sürekli not et: sayfa değişirken uygulama en üste kaydırdığı için o an okunamaz
window.addEventListener('scroll', () => { if(kayitAcik && simdikiAnahtar !== null && decodeURIComponent(location.hash) === '#/rehber' + (simdikiAnahtar ? '/' + simdikiAnahtar : '')) kaydirma[simdikiAnahtar] = window.scrollY; }, { passive: true });

function sekmeler(aktif){
  return `<nav class="rh-sekmeler" aria-label="Rehber bölümleri">${geriDugmesi(simdiki)}
    <a href="#/rehber" ${aktif === 'konular' ? 'aria-current="page"' : ''}>Konular <span>${KONULAR.length}</span></a>
    <a href="#/rehber/sozluk" ${aktif === 'sozluk' ? 'aria-current="page"' : ''}>Sözlük <span>${SOZLUK.length} terim</span></a>
  </nav>`;
}

function konuListesi(){
  const gruplar = KATEGORILER.map(k => {
    const konular = KONULAR.filter(x => x.kategori === k.id);
    return `<section class="rh-grup" aria-labelledby="rh-g-${k.id}">
      <h2 id="rh-g-${k.id}">${esc(k.ad)}</h2>
      <ol class="rh-kartlar">${konular.map(x => `<li><a class="rh-kart" href="#/rehber/${x.slug}">
        <span class="rh-no">${String(KONULAR.indexOf(x) + 1).padStart(2, '0')}</span>
        <h3>${esc(x.baslik)}</h3><p>${esc(x.ozet)}</p>
        <span class="rh-meta">${x.sure} dk okuma${x.atolye ? ' · Atölyede dene' : ''}${TESTLER[x.slug] && testler()[x.slug] != null ? ` · <b class="rh-cozuldu">Test ${testler()[x.slug]}/${TESTLER[x.slug].length}</b>` : ''}</span></a></li>`).join('')}</ol>
    </section>`;
  }).join('');
  return sekmeler('konular') + `<div class="rh-liste">${gruplar}</div>`;
}

function konuSayfasi(k){
  const i = KONULAR.indexOf(k), onceki = KONULAR[i - 1], sonraki = KONULAR[i + 1];
  const ic = k.bolumler.map((b, j) => `<li><a href="#rh-b${j}" data-ic="${j}">${esc(b.b)}</a></li>`).join('');
  const govde = k.bolumler.map((b, j) => `<section class="rh-bolum" id="rh-b${j}"><h2>${esc(b.b)}</h2>${b.h}</section>`).join('');
  const gorsel = k.gorsel ? `<figure class="rh-gorsel${k.gorsel.izgara ? ' izgara' : ''}"><div class="rh-gorsel-ic"><img src="${k.gorsel.src}" alt="${esc(k.gorsel.alt)}" loading="lazy" decoding="async" width="1264" height="848">${k.gorsel.izgara ? '<svg viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true"><path d="M100 0V200M200 0V200M0 66.7H300M0 133.3H300" stroke="#ffc61e" stroke-width=".8" fill="none"/><path d="M150 82 L0 200 M150 82 L300 200" stroke="#fff" stroke-width=".6" stroke-dasharray="3 3" fill="none"/></svg>' : ''}</div><figcaption>${esc(k.gorsel.not)}</figcaption></figure>` : '';
  const terimler = (k.terimler || []).filter(t => TERIM[t]).map(t => `<li><a href="#/rehber/sozluk/${t}">${esc(TERIM[t].tr)}</a></li>`).join('');
  return sekmeler('konular') + `<article class="rh-konu">
    <header class="rh-konu-bas">
      <p class="rh-ust"><a href="#/rehber">Rehber</a> / ${esc(katAd(k.kategori))}</p>
      <h2 class="rh-baslik">${esc(k.baslik)}</h2>
      <p class="rh-ozet">${esc(k.ozet)}</p>
      <p class="rh-meta">${k.sure} dk okuma · ${k.bolumler.length} bölüm</p>
    </header>
    <div class="rh-konu-izgara">
      <aside class="rh-ic" aria-label="Bu konunun bölümleri"><p>Bu konuda</p><ol>${ic}</ol>
        ${k.atolye ? `<a class="btn rh-atolye" href="#/atolye" data-atolye="${k.atolye}">Atölyede dene</a>` : ''}
      </aside>
      <div class="rh-metin">${gorsel}${govde}
        ${testBolumu(k)}
        ${terimler ? `<section class="rh-terimler"><h2>Bu konudaki terimler</h2><ul>${terimler}</ul></section>` : ''}
        <nav class="rh-gecis" aria-label="Diğer konular">
          ${onceki ? `<a href="#/rehber/${onceki.slug}" class="rh-onceki"><span>Önceki konu</span>${esc(onceki.baslik)}</a>` : '<span></span>'}
          ${sonraki ? `<a href="#/rehber/${sonraki.slug}" class="rh-sonraki"><span>Sonraki konu</span>${esc(sonraki.baslik)}</a>` : ''}
        </nav>
      </div>
    </div>
  </article>`;
}

const ALFABE = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ0123456789'.split('');
const harfi = t => { const h = t.tr.charAt(0).toLocaleUpperCase('tr'); return /[0-9]/.test(h) ? '0–9' : h; };

function sozluk(){
  const gruplar = {};
  SOZLUK.forEach(t => { (gruplar[harfi(t)] = gruplar[harfi(t)] || []).push(t); });
  const harfler = Object.keys(gruplar).sort((a, b) => a.localeCompare(b, 'tr'));
  const dizin = ALFABE.filter(h => !/[0-9]/.test(h)).map(h => gruplar[h] ? `<a href="#rh-h-${h}" data-harf="${h}">${h}</a>` : `<span aria-hidden="true">${h}</span>`).join('') + (gruplar['0–9'] ? `<a href="#rh-h-0–9" data-harf="0–9">0–9</a>` : '');
  const liste = harfler.map(h => `<section class="rh-harf" id="rh-h-${h}" data-harf-grup="${h}"><h2>${h}</h2><dl>${gruplar[h].map(t => `
    <div class="rh-terim" id="t-${t.id}" data-ara="${esc(sade(t.tr + ' ' + t.en + ' ' + t.tanim))}">
      <dt><span class="rh-tr">${esc(t.tr)}</span><span class="rh-en" lang="en">${esc(t.en)}</span></dt>
      <dd>${esc(t.tanim)}${t.konu && KONU[t.konu] ? ` <a class="rh-git" href="#/rehber/${t.konu}">${esc(KONU[t.konu].baslik)} →</a>` : ''}</dd>
    </div>`).join('')}</dl></section>`).join('');
  return sekmeler('sozluk') + `<div class="rh-sozluk">
    <div class="rh-ara">
      <label for="rh-ara-g" class="ctl-label">Terim ara</label>
      <input type="search" id="rh-ara-g" placeholder="Örneğin: diyafram, bokeh, fixer" autocomplete="off" spellcheck="false">
      <p class="rh-sonuc" id="rh-sonuc" aria-live="polite"></p>
      <nav class="rh-dizin" aria-label="Harfe git">${dizin}</nav>
    </div>
    <div class="rh-sozluk-liste">${liste}<p class="rh-bos" id="rh-bos" hidden>Bu aramayla eşleşen bir terim bulamadık. Önerin, sözlüğe ekleyelim: <a href="#iletisim">bize yazın</a>.</p></div>
  </div>`;
}

function sozlukBagla(hedef){
  const g = $('rh-ara-g'), terimler = [...document.querySelectorAll('.rh-terim')], harfler = [...document.querySelectorAll('.rh-harf')];
  const uygula = () => {
    const q = sade(g.value.trim());
    let n = 0;
    terimler.forEach(t => { const v = !q || t.dataset.ara.includes(q); t.hidden = !v; if(v) n++; });
    harfler.forEach(h => { h.hidden = ![...h.querySelectorAll('.rh-terim')].some(t => !t.hidden); });
    $('rh-sonuc').textContent = q ? `${n} terim` : '';
    $('rh-bos').hidden = n > 0;
  };
  g.addEventListener('input', uygula);
  document.querySelectorAll('.rh-dizin a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); const h = document.getElementById(a.getAttribute('href').slice(1));
    if(h) h.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }));
  if(hedef){
    const t = $('t-' + hedef);
    if(t){ requestAnimationFrame(() => { t.scrollIntoView({ block: 'center' }); t.classList.add('vurgu'); setTimeout(() => t.classList.remove('vurgu'), 2600); }); }
  }
}

function konuBagla(){
  document.querySelectorAll('fig[data-sema]').forEach(f => {
    const fn = SEMA[f.dataset.sema]; if(!fn) return;
    const fig = document.createElement('figure'); fig.className = 'rh-sema'; fig.innerHTML = fn(); f.replaceWith(fig);
  });
  // içindekiler: bölümlere kaydır, okunan bölümü işaretle
  const linkler = [...document.querySelectorAll('.rh-ic a[data-ic]')];
  linkler.forEach(a => a.addEventListener('click', e => { e.preventDefault(); const s = $(a.getAttribute('href').slice(1)); s && s.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver(es => es.forEach(en => { if(en.isIntersecting){ linkler.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id)); } }), { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('.rh-bolum').forEach(s => io.observe(s));
  }
  const at = document.querySelector('[data-atolye]');
  if(at) at.addEventListener('click', () => { sessionStorage.setItem('atolyeHedef', at.dataset.atolye); });
}

// ── Dışa açılan ─────────────────────────────────────────────
export function goster(item, page){
  const kok = $('rehber-govde');
  const anahtar = item ? item + (item === 'sozluk' && page ? '/' + page : '') : '';
  let geriGeldi = false;
  if(gecmis[gecmis.length - 1] !== anahtar){
    if(gecmis[gecmis.length - 2] === anahtar){ gecmis.pop(); geriGeldi = true; } else gecmis.push(anahtar);
    if(gecmis.length > 30) gecmis.shift();
  }
  // geri dönüldüyse kaldığı yere götür
  if(geriGeldi && kaydirma[anahtar] != null){ const y = kaydirma[anahtar]; setTimeout(() => window.scrollTo({ top: y, behavior: 'instant' }), 60); }
  simdiki = item || null; simdikiAnahtar = anahtar;
  kayitAcik = false; setTimeout(() => { kayitAcik = true; }, 300);
  requestAnimationFrame(geriBagla);
  $('view-rehber').classList.toggle('rh-detay', !!(item && item !== 'sozluk' && KONU[item]));
  if(!item){ kok.innerHTML = konuListesi(); baslik('Rehber'); return; }
  if(item === 'sozluk'){ kok.innerHTML = sozluk(); sozlukBagla(page); baslik('Sözlük'); return; }
  const k = KONU[item];
  if(!k){ kok.innerHTML = konuListesi(); baslik('Rehber'); return; }
  kok.innerHTML = konuSayfasi(k); konuBagla(); baslik(k.baslik);
}
function baslik(t){ document.title = t + ' · Rehber · Ege Fotoğraf Topluluğu'; }

// günün terimi: her gün aynı terim, gün değişince sıradaki
export function gununTerimi(tarih = new Date()){
  const gun = Math.floor((Date.UTC(tarih.getFullYear(), tarih.getMonth(), tarih.getDate())) / 864e5);
  const t = SOZLUK[(gun * 37) % SOZLUK.length];
  return { ...t, konuBaslik: t.konu && KONU[t.konu] ? KONU[t.konu].baslik : null };
}
export { KONULAR, SOZLUK };
