// Yönetim paneli (/admin) için GitHub girişi.
// Panelde "GitHub ile Giriş"e basınca /auth açılır; GitHub onayından sonra
// /callback giriş anahtarını panele iletir. Diğer bütün adresler statik dosyalardır.
// Gerekenler (Cloudflare → efotege → Settings → Variables and Secrets):
//   GITHUB_CLIENT_ID      (Text)
//   GITHUB_CLIENT_SECRET  (Secret)

const CEREZ = '__Host-giris';
const cerez = (deger, sure) => `${CEREZ}=${deger}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${sure}`;
const GUVENLIK = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Robots-Tag': 'noindex'
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/auth' && url.pathname !== '/callback') return env.ASSETS.fetch(request);
    if (request.method !== 'GET') return new Response('Yöntem desteklenmiyor.', { status: 405, headers: { ...GUVENLIK, Allow: 'GET' } });
    return url.pathname === '/auth' ? auth(url, env) : callback(request, url, env);
  }
};

function auth(url, env) {
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return new Response('Panel girişi henüz ayarlanmamış.', { status: 500, headers: GUVENLIK });
  const state = crypto.randomUUID();
  const gh = new URL('https://github.com/login/oauth/authorize');
  gh.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  gh.searchParams.set('redirect_uri', url.origin + '/callback');
  // Depo herkese açık olduğu için yalnızca açık depolara yazma izni istenir.
  // Depo gizli yapılırsa burası ve admin/config.yml → auth_scope "repo" olmalı.
  gh.searchParams.set('scope', 'public_repo');
  gh.searchParams.set('state', state);
  return new Response(null, { status: 302, headers: { ...GUVENLIK, Location: gh.toString(), 'Set-Cookie': cerez(state, 600) } });
}

async function callback(request, url, env) {
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const m = /(?:^|;\s*)__Host-giris=([^;]+)/.exec(request.headers.get('Cookie') || '');
  if (!code || !state || !m || m[1] !== state) return sonuc(url.origin, 'error', { message: 'Giriş doğrulanamadı, tekrar deneyin.' });

  let data = {};
  try {
    const r = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'User-Agent': 'efot-panel' },
      body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: url.origin + '/callback' })
    });
    data = await r.json();
  } catch (_) { /* aşağıda hata olarak bildirilir */ }
  if (!data.access_token) return sonuc(url.origin, 'error', { message: 'GitHub girişi tamamlanamadı, tekrar deneyin.' });
  return sonuc(url.origin, 'success', { token: data.access_token, provider: 'github' });
}

// Decap CMS'in beklediği el sıkışma: açılır pencere panele "authorizing:github" der,
// panel cevap verince anahtarı yalnızca aynı sitedeki panele gönderir.
// Sayfada yalnızca tek kullanımlık numarası (nonce) olan betik çalışır.
function sonuc(origin, durum, icerik) {
  const nonce = crypto.randomUUID();
  const guvenli = v => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const mesaj = 'authorization:github:' + durum + ':' + JSON.stringify(icerik);
  const html = `<!doctype html><html lang="tr"><meta charset="utf-8"><title>Giriş</title><p>Giriş tamamlanıyor…</p>
<script nonce="${nonce}">
(function(){
  var hedef = ${guvenli(origin)}, mesaj = ${guvenli(mesaj)}, panel = window.opener;
  if(!panel){ document.querySelector('p').textContent = 'Bu sayfa yönetim panelinden açılır.'; return; }
  window.addEventListener('message', function(e){
    if(e.origin !== hedef || e.source !== panel) return;
    panel.postMessage(mesaj, hedef);
    setTimeout(function(){ window.close(); }, 300);
  });
  panel.postMessage('authorizing:github', hedef);
})();
</script></html>`;
  return new Response(html, {
    headers: {
      ...GUVENLIK,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
      'Set-Cookie': cerez('', 0)
    }
  });
}
