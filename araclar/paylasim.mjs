// ─────────────────────────────────────────────────────────────
// Her yayında çalışır (Cloudflare: wrangler.jsonc → build, Netlify: netlify.toml).
// İçerik dosyalarından şunları üretir:
//   • /sergiler/<ad>/, /portfolyo/<ad>/, /dergiler/<ad>/ paylaşım sayfaları:
//     WhatsApp, Instagram, X gibi yerlerde bağlantı kendi afişi/fotoğrafı ve
//     adıyla görünür; ziyaretçi sayfaya girince sitedeki ilgili bölüme geçer.
//   • sitemap.xml ve robots.txt
//   • _headers içindeki güvenlik kuralının import map özeti (index.html değişirse yenilenir)
// Üretilen dosyalar depoya yazılmaz (.gitignore), her yayında yeniden oluşur.
// Elle çalıştırmak için:  URL=https://alanadiniz node araclar/paylasim.mjs
// ─────────────────────────────────────────────────────────────
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Adres verilmezse panel ayarındaki base_url kullanılır (Cloudflare URL değişkeni vermez)
const panelAdresi = () => { const m = /^\s*base_url:\s*(\S+)/m.exec(readFileSync(join(ROOT, 'admin', 'config.yml'), 'utf8')); return m ? m[1] : ''; };
const SITE = (process.env.URL || process.env.SITE_URL || panelAdresi()).replace(/\/$/, '');
const ADI = 'Ege Üniversitesi Fotoğraf Topluluğu';
const VARSAYILAN_ACIKLAMA = 'Ege Üniversitesi Fotoğraf Topluluğu (EFOT) — 1985’ten beri fotoğrafı sevdirmek ve yaygınlaştırmak için bir aradayız.';

// Sitedeki (index.html) slug işleviyle birebir aynı olmalı
function slug(s){
  const map = {'ç':'c','ğ':'g','ı':'i','i̇':'i','ö':'o','ş':'s','ü':'u','â':'a','î':'i','û':'u'};
  return String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c => map[c] || c)
    .normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'x';
}
function uniq(list, name){
  return list.map((x, i, all) => {
    let sl = slug(x[name]);
    if(all.slice(0, i).some(o => slug(o[name]) === sl)) sl += '-' + (i + 1);
    return sl;
  });
}
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const abs = p => !p ? '' : /^https?:/i.test(p) ? p : SITE + (p.startsWith('/') ? p : '/' + p);
const kisalt = (t, n = 180) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t; };
const oku = f => { try{ return JSON.parse(readFileSync(join(ROOT, 'content', f), 'utf8')); }catch(e){ console.warn('okunamadı:', f, e.message); return {}; } };

function sayfa({ yol, hedef, baslik, aciklama, gorsel }){
  const url = abs(yol);
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(baslik)}</title>
<meta name="description" content="${esc(aciklama)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(ADI)}">
<meta property="og:locale" content="tr_TR">
<meta property="og:title" content="${esc(baslik)}">
<meta property="og:description" content="${esc(aciklama)}">
<meta property="og:url" content="${esc(url)}">
${gorsel ? `<meta property="og:image" content="${esc(abs(gorsel))}">
<meta name="twitter:image" content="${esc(abs(gorsel))}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0; url=${esc(hedef)}">
<link rel="icon" href="/images/logo.png">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0b;color:#f4efe6;font:17px/1.5 system-ui,sans-serif}a{color:#ffc61e}</style>
</head>
<body>
<p><a href="${esc(hedef)}">${esc(baslik)}</a></p>
</body>
</html>
`;
}

const uretilen = [];
function yaz(yol, html){
  const dir = join(ROOT, yol);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  uretilen.push(yol);
}

// eski çıktıları temizle (silinen sergi/üye sayfası kalmasın)
for(const d of ['sergiler', 'portfolyo', 'dergiler']){ const p = join(ROOT, d); if(existsSync(p)) rmSync(p, { recursive: true, force: true }); }

const sergiler = oku('sergiler.json').sergiler || [];
uniq(sergiler, 'ad').forEach((sl, i) => {
  const s = sergiler[i];
  const metin = (s.yazi || []).map(y => y && y.metin).filter(t => t && t.length > 60)[0] || '';
  yaz(`sergiler/${sl}`, sayfa({
    yol: `/sergiler/${sl}/`, hedef: `/#/sergiler/${sl}`,
    baslik: `${s.ad} · EFOT sergisi`,
    aciklama: [s.tarih_yer, kisalt(metin, 160)].filter(Boolean).join(' — ') || VARSAYILAN_ACIKLAMA,
    gorsel: s.afis || ((s.eserler || [])[0] || {}).foto
  }));
});

const uyeler = (oku('portfolyo.json').uyeler || []).filter(u => (u.fotograflar || []).length);
uniq(uyeler, 'ad').forEach((sl, i) => {
  const u = uyeler[i];
  yaz(`portfolyo/${sl}`, sayfa({
    yol: `/portfolyo/${sl}/`, hedef: `/#/portfolyo/${sl}`,
    baslik: `${u.ad} · EFOT portfolyo`,
    aciklama: kisalt(u.tanitim, 180) || `${u.ad} — ${u.fotograflar.length} fotoğraf. ${ADI} üye portfolyosu.`,
    gorsel: u.fotograflar[0]
  }));
});

const dergiler = oku('dergiler.json').dergiler || [];
uniq(dergiler, 'ad').forEach((sl, i) => {
  const d = dergiler[i];
  yaz(`dergiler/${sl}`, sayfa({
    yol: `/dergiler/${sl}/`, hedef: `/#/dergiler/${sl}`,
    baslik: `${d.ad} · EFOT`,
    aciklama: [d.donem, d.yer].filter(Boolean).join(' · ') || VARSAYILAN_ACIKLAMA,
    gorsel: d.kapak
  }));
});

if(SITE){
  const bugun = new Date().toISOString().slice(0, 10);
  const yollar = ['/', ...uretilen.map(y => `/${y}/`)];
  writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${yollar.map(y => `  <url><loc>${esc(SITE + y)}</loc><lastmod>${bugun}</lastmod></url>`).join('\n')}
</urlset>
`);
  writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nDisallow: /admin/\nSitemap: ${SITE}/sitemap.xml\n`);
} else {
  console.warn('URL tanımlı değil: sitemap.xml ve robots.txt üretilmedi, paylaşım görselleri göreli adresle yazıldı.');
}
console.log(`${uretilen.length} paylaşım sayfası üretildi${SITE ? ' (' + SITE + ')' : ''}.`);

// index.html'deki import map satır içi olduğu için güvenlik kuralında (CSP) özetiyle tanıtılır
{
  const ana = readFileSync(join(ROOT, 'index.html'), 'utf8');
  const harita = /<script type="importmap">([\s\S]*?)<\/script>/.exec(ana)[1];
  const ozet = 'sha256-' + createHash('sha256').update(harita).digest('base64');
  const yol = join(ROOT, '_headers'), eski = readFileSync(yol, 'utf8');
  const yeni = eski.replace(/'sha256-[^']+'/g, `'${ozet}'`);
  if(yeni !== eski){ writeFileSync(yol, yeni); console.log('_headers: import map özeti yenilendi.'); }
  if(SITE && !ana.includes(`<link rel="canonical" href="${SITE}/">`)) console.warn('index.html içindeki canonical, og:url ve og:image adresleri ' + SITE + ' ile aynı değil; alan adı değiştiyse güncelleyin.');
}
