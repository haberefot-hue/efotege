# EFOT Web Sitesi — Kurulum ve Kullanım Rehberi

Bu klasör, Ege Üniversitesi Fotoğraf Topluluğu web sitesinin tamamını içerir:

| Klasör / dosya | Ne işe yarar |
|---|---|
| `index.html` | Sitenin kendisi (tasarım ve kod) |
| `content/` | Sitedeki tüm içerik: duyurular, sergiler, portfolyo, bülten, dergiler, envanter… |
| `images/` | Tüm fotoğraflar. Panelden yüklenenler `images/uploads/` içine gider |
| `admin/` | Yönetim paneli (`siteadresi/admin`) |

İçerik **yönetim panelinden** düzenlenir; kod bilgisi gerekmez. Kurulum bir kez yapılır.

---

## 1. GitHub'a yükleme

Site dosyaları GitHub'da saklanır; panelde yapılan her değişiklik oraya kaydedilir.

1. [github.com](https://github.com) üzerinden, topluluğun ortak e-postasıyla bir hesap açın.
2. Sağ üstteki **+** → **New repository**. Ad: `efot-site`. Diğerlerini olduğu gibi bırakıp **Create repository**.
3. Dosyaları yükleyin. En kolay yol **GitHub Desktop** uygulamasıdır ([desktop.github.com](https://desktop.github.com)):
   - Uygulamada depoyu bilgisayarınıza klonlayın (**Clone repository**).
   - Bu klasörün **içindeki** tüm dosya ve klasörleri, klonladığınız klasöre kopyalayın.
   - Uygulamada bir açıklama yazıp **Commit to main**, ardından **Push origin**.

   > Tarayıcıdan yüklemek isterseniz: GitHub tek seferde en fazla 100 dosya kabul eder. Önce `images` dışındaki her şeyi, sonra `images` içindeki klasörleri parça parça sürükleyin.

## 2. Netlify'da yayına alma

Site **Netlify**'da çalışır (`efotege.netlify.app`, topluluğun `haberefot-hue` GitHub hesabıyla açılmıştır). Ayarlar depodadır: `netlify.toml` ve `_headers`.

- `main` dalına giden her değişiklik kendiliğinden yayımlanır; paylaşım sayfaları, `sitemap.xml` ve `robots.txt` her yayında üretilir.
- Ücretsiz planda ayda 300 kredi vardır. Her yayın 15, her GB trafik 20 kredi harcar; kredi biterse site ay sonuna kadar kapanır. Panelde değişiklikleri biriktirip birlikte kaydedin.

## 3. Yönetim paneli girişi (bir kerelik)

1. GitHub → **Settings** → **Developer settings** → **OAuth Apps** → EFOT Panel → *Authorization callback URL:* `https://api.netlify.com/auth/done`
2. Netlify → efotege → **Project configuration** → **Access & security** → **OAuth** → **Install provider** → **GitHub** → Client ID ve Client Secret.
3. `https://efotege.netlify.app/admin` → **GitHub ile Giriş**.

## 4. Başka yöneticiler eklemek

Paneli kullanacak her kişinin bir GitHub hesabı olmalı. GitHub'da depo → **Settings** → **Collaborators** → **Add people** ile ekleyin. Davet kabul edildiğinde `/admin` adresinden giriş yapabilirler. Görevi biten yöneticileri buradan çıkarabilirsiniz.

## 5. Panelin kullanımı

- Sol menüden bölümü seçin (Sergiler, Duyurular, Envanter…).
- Listelerde **Ekle** ile yeni öğe açılır; öğeleri tutup sürükleyerek sıralayabilirsiniz. Sitede de aynı sırayla görünür.
- İşiniz bitince üstteki **Yayınla** (Publish) düğmesine basın. Değişiklik yaklaşık 1 dakika içinde siteye yansır.

**Fotoğraf yüklerken:** Panel fotoğrafları küçültmez. Telefondan ya da makineden gelen dosyaları yüklemeden önce uzun kenarı **1600–2000 piksel**, boyutu **1 MB'ın altında** olacak şekilde küçültün (ör. squoosh.app ücretsiz ve tarayıcıda çalışır). Böylece site hızlı açılır.

## 6. Alan adı değişirse

Netlify → efotege → **Domain management** → alan adını ekleyin. Sonra eski adresi şu yerlerde yenisiyle değiştirin:

- `index.html` → `canonical`, `og:url`, `og:image`
- GitHub OAuth App → *Homepage URL* ve *callback URL*

## 7. Taslak → yayın düzeni

Kod ve tasarım değişiklikleri önce **`taslak`** dalına gönderilir, önizlemeden kontrol edilir, hazır olunca `main`'e birleştirilir. Panelden (`/admin`) yapılan değişiklikler doğrudan `main`'e gider.

## 8. Güvenlik

Sitenin veritabanı ve üye girişi yoktur; değiştirmenin tek yolu GitHub deposuna yazabilmektir. Bu yüzden asıl korunacak şey hesaplardır:

- GitHub, Netlify ve bunlara bağlı e-posta hesabında iki adımlı doğrulama açık olmalı.
- Panele giren herkes kendi GitHub hesabıyla, **Write** yetkisiyle eklenir; ortak parola kullanılmaz. Görevi biten kişi **Collaborators**'tan çıkarılır.
- `main` dalı için silme ve zorla üzerine yazma kapatılır (GitHub → **Settings** → **Rules** → **Rulesets** → *Restrict deletions*, *Block force pushes*).
- Client Secret bir yere sızdıysa GitHub'daki OAuth App sayfasından yenisi üretilip Netlify'dakiyle değiştirilir.
- Depo herkese açıktır: silinen dosyalar da geçmişte görünür. Yayımlanmayacak fotoğraf, telefon numarası ya da öğrenci bilgisi yüklemeyin.

**Panel yazılımını güncelleme (yılda birkaç kez ya da güvenlik duyurusu çıkınca):** Decap CMS'in sürümü `admin/index.html` içinde sabittir ve `integrity` özetiyle korunur. Yeni sürümde `admin/index.html` ve `_headers` içindeki sürüm numarası ile `integrity` değeri birlikte değiştirilir. Duyurular: github.com/decaporg/decap-cms/security/advisories

**Yeni bir dış servis eklenirse** (harita, video, sayaç…) `_headers` içindeki `Content-Security-Policy` satırına adresi yazılmalı, yoksa tarayıcı engeller.

---

**Not:** Siteyi bilgisayarınızda `index.html`'e çift tıklayarak açarsanız içerik görünmez; bu normaldir. İçerik ayrı dosyalardan yüklendiği için site yalnızca yayındayken  doğru çalışır.
