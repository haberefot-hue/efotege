// Yönetim paneli (/admin) için GitHub girişi.
// Panelde "GitHub ile Giriş"e basınca /auth açılır; GitHub onayından sonra
// /callback giriş anahtarını panele iletir. Diğer bütün adresler statik dosyalardır.
// Gerekenler (Cloudflare → efotege → Settings → Variables and Secrets):
//   GITHUB_CLIENT_ID      (Text)
//   GITHUB_CLIENT_SECRET  (Secret)

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/auth') return auth(url, env);
    if (url.pathname === '/callback') return callback(request, url, env);
    return env.ASSETS.fetch(request);
  }
};

function auth(url, env) {
  if (!env.GITHUB_CLIENT_ID) return new Response('GITHUB_CLIENT_ID ayarlanmamış.', { status: 500 });
  const state = crypto.randomUUID();
  const gh = new URL('https://github.com/login/oauth/authorize');
  gh.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  gh.searchParams.set('redirect_uri', url.origin + '/callback');
  gh.searchParams.set('scope', 'repo');
  gh.searchParams.set('state', state);
  return new Response(null, {
    status: 302,
    headers: {
      Location: gh.toString(),
      'Set-Cookie': `giris_state=${state}; Path=/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=600`
    }
  });
}

async function callback(request, url, env) {
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const m = /(?:^|;\s*)giris_state=([^;]+)/.exec(request.headers.get('Cookie') || '');
  if (!code || !state || !m || m[1] !== state) return sonuc(url.origin, 'error', { message: 'Giriş doğrulanamadı, tekrar deneyin.' });

  const r = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'User-Agent': 'efot-panel' },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: url.origin + '/callback' })
  });
  const data = await r.json().catch(() => ({}));
  if (!data.access_token) return sonuc(url.origin, 'error', { message: data.error_description || 'GitHub anahtar vermedi.' });
  return sonuc(url.origin, 'success', { token: data.access_token, provider: 'github' });
}

// Decap CMS'in beklediği el sıkışma: açılır pencere panele "authorizing:github" der,
// panel cevap verince anahtarı yalnızca aynı sitedeki panele gönderir.
function sonuc(origin, durum, icerik) {
  const mesaj = 'authorization:github:' + durum + ':' + JSON.stringify(icerik);
  const html = `<!doctype html><meta charset="utf-8"><title>Giriş</title><p>Giriş tamamlanıyor…</p>
<script>
(function(){
  var hedef = ${JSON.stringify(origin)}, mesaj = ${JSON.stringify(mesaj)};
  window.addEventListener('message', function(e){
    if(e.origin !== hedef) return;
    window.opener.postMessage(mesaj, hedef);
    setTimeout(function(){ window.close(); }, 300);
  });
  if(window.opener) window.opener.postMessage('authorizing:github', hedef);
})();
</script>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
