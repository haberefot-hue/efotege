// ─────────────────────────────────────────────────────────────
// EFOT Rehber — konu anlatımları ve terimler sözlüğü
// Metinler TDK yazım kurallarına göre yazılmıştır. Ondalıklar virgülle (f/2,8),
// enstantaneler "1/250 sn" biçiminde verilir.
// Her konu: { slug, baslik, kategori, ozet, sure (dk), atolye?, gorsel?, bolumler: [{ b, h }], terimler: [...] }
// h alanı HTML'dir; <fig data-sema="..."> yer tutucuları rehber.js tarafından çizimle değiştirilir.
// ─────────────────────────────────────────────────────────────

export const KATEGORILER = [
  { id: 'pozlama', ad: 'Pozlama' },
  { id: 'isik', ad: 'Işık ve renk' },
  { id: 'lens', ad: 'Lens, odak ve sensör' },
  { id: 'dosya', ad: 'Dosya ve renk yönetimi' },
  { id: 'anlatim', ad: 'Kompozisyon ve hareket' },
  { id: 'analog', ad: 'Analog ve karanlık oda' }
];

export const KONULAR = [
  // ── POZLAMA ────────────────────────────────────────────────
  {
    slug: 'pozlama-ucgeni', kategori: 'pozlama', sure: 9, atolye: 'lab-kamera',
    baslik: 'Pozlama üçgeni',
    ozet: 'Diyafram, enstantane ve ISO birlikte fotoğrafın ne kadar ışık alacağını belirler. Her biri bu ışığın yanında fotoğrafa kendi izini de bırakır.',
    bolumler: [
      { b: 'Pozlama nedir?', h: `<p>Pozlama, sensöre ya da filme ulaşan toplam ışık miktarıdır. Bu miktarı iki ayar belirler: ışığın içeri girdiği deliğin genişliği (diyafram) ve deliğin ne kadar süre açık kaldığı (enstantane). Üçüncü ayar olan ISO ise ulaşan ışığın ne kadar yükseltileceğine karar verir. Fotoğrafın aydınlık ya da karanlık görünmesi, bu üçünün çarpımıdır.</p>
<p>Üçünün ortak birimi <b>durak</b>tır (İng. <i>stop</i>). Bir durak, ışığın iki katına çıkması ya da yarıya inmesi demektir. Diyaframı bir durak açmak, enstantaneyi bir durak uzatmak ya da ISO'yu bir durak yükseltmek, fotoğrafı aynı ölçüde aydınlatır. Pozlama üçgeninin bütün mantığı bu eşdeğerliğe dayanır: birini bir durak değiştirdiğinizde, aynı parlaklığı korumak için bir başkasını ters yönde bir durak değiştirirsiniz.</p>` },
      { b: 'Diyafram: ışığın kapısı', h: `<p>Diyafram, objektifin içindeki ayarlanabilir açıklıktır ve f sayısıyla (f/1,4, f/2, f/2,8, f/4, f/5,6, f/8, f/11, f/16, f/22) gösterilir. f sayısı, odak uzaklığının açıklığın çapına oranıdır; bu yüzden <b>sayı küçüldükçe açıklık büyür</b>. f/2,8, f/4'ten bir durak daha fazla ışık alır.</p>
<p>Dizinin neden 1,4'ün katlarıyla ilerlediğini merak edebilirsiniz: Bir dairenin alanını iki katına çıkarmak için çapını √2 ≈ 1,4 ile çarpmak gerekir. Tam duraklar arasında üçte bir duraklık ara değerler de vardır (f/3,2, f/3,5, f/4,5 gibi).</p>
<p>Diyaframın fotoğrafa bıraktığı iz <b>alan derinliğidir</b>: Geniş açıklık (f/1,4–f/2,8) netliği ince bir dilime indirir ve arka planı yumuşatır; dar açıklık (f/8–f/16) önden arkaya geniş bir alanı net tutar. Çok dar açıklıklarda (f/16 ve ötesi) ışığın kırınımı yüzünden bütün kare hafifçe yumuşar; çoğu objektif en keskin sonucu f/5,6 ile f/8 arasında verir.</p>
<fig data-sema="diyafram"></fig>` },
      { b: 'Enstantane: zamanın dilimi', h: `<p>Enstantane (deklanşör hızı), sensörün ışığa açık kaldığı süredir: 1/4000 sn, 1/1000 sn, 1/250 sn, 1/60 sn, 1/15 sn, 1 sn, 30 sn… Her adım bir öncekinin yaklaşık iki katı ya da yarısıdır, yani bir duraktır.</p>
<p>Enstantanenin izi <b>harekettir</b>. Kısa süreler hareketi dondurur: Koşan bir çocuk için 1/500 sn, uçan bir kuş için 1/2000 sn genellikle yeterlidir. Uzun süreler hareketi iz olarak kaydeder: Akan su 1/2 sn'de ipeksileşir, gece trafiği 10 sn'de ışık çizgisine dönüşür.</p>
<p>Elde çekimde bir de makinenin kendi sarsıntısı vardır. Eski bir pratik kural, enstantanenin en az odak uzaklığının tersi kadar kısa olmasını önerir: 50 mm'de 1/50 sn, 200 mm'de 1/200 sn. Yüksek çözünürlüklü sensörlerde bu sınırı iki katına çıkarmak daha güvenlidir; gövde ya da objektif sabitleme (IBIS, OIS) ise birkaç durak kazandırır.</p>` },
      { b: 'ISO: ışığın sesini açmak', h: `<p>ISO, sensörün yakaladığı sinyalin ne kadar yükseltileceğidir. ISO 100'den 200'e çıkmak fotoğrafı bir durak aydınlatır ama sensöre <b>daha fazla ışık ulaştırmaz</b>; yalnızca var olanı büyütür. Bu yüzden yüksek ISO'da sinyalle birlikte gürültü de büyür: Karanlık alanlarda renkli kumlanma ve ayrıntı kaybı başlar.</p>
<p>Film döneminde ISO, filmin kendi duyarlılığıydı (eski adıyla ASA): ISO 100'lük bir film ince gren ve bol ışık isterken ISO 3200'lük bir film karanlıkta çekmeyi mümkün kılar ama iri gren verir. Dijitalde değer her karede değiştirilebilir.</p>
<p>Pratik yaklaşım: Önce diyaframı (alan derinliği için) ve enstantaneyi (hareket için) fotoğrafın ihtiyacına göre seçin; ISO'yu, bu ikisinin bıraktığı açığı kapatmak için en son ayarlayın. Gürültülü ama net bir fotoğraf, temiz ama bulanık bir fotoğraftan neredeyse her zaman daha kullanışlıdır.</p>` },
      { b: 'Durakları birlikte okumak', h: `<p>Aşağıdaki üç ayar aynı ışığı verir; fotoğrafın görünüşü ise birbirinden çok farklıdır:</p>
<table class="rh-tablo"><thead><tr><th>Diyafram</th><th>Enstantane</th><th>ISO</th><th>Sonuç</th></tr></thead><tbody>
<tr><td>f/2</td><td>1/1000 sn</td><td>100</td><td>Sığ alan derinliği, hareket donmuş</td></tr>
<tr><td>f/8</td><td>1/60 sn</td><td>100</td><td>Geniş net alan, hızlı hareket hafif bulanık</td></tr>
<tr><td>f/8</td><td>1/1000 sn</td><td>1600</td><td>Geniş net alan, hareket donmuş, belirgin gren</td></tr>
</tbody></table>
<p>Bu ilişki <b>pozlama değeri</b> (EV) ile de ifade edilir. ISO 100'de f/1 ve 1 sn'lik pozlama EV 0'dır; her durak bir EV'dir. Güneşli bir öğle yaklaşık EV 15, kapalı bir gün EV 12, aydınlatılmış bir gece sokağı EV 4–5 civarındadır. Eski “güneşli 16” kuralı da buradan gelir: Güneşli havada f/16'da enstantane, ISO değerinin tersi kadardır (ISO 100'de 1/100 sn).</p>` },
      { b: 'Çekim modları', h: `<ul>
<li><b>Manuel (M):</b> Üç ayarı da siz seçersiniz; ışık ölçer yalnızca yol gösterir. Işığın değişmediği sahnelerde, stüdyoda ve panoramada tutarlılık sağlar.</li>
<li><b>Diyafram önceliği (A / Av):</b> Diyaframı siz seçersiniz, makine enstantaneyi ayarlar. Alan derinliğinin önemli olduğu portre ve manzarada en çok kullanılan moddur.</li>
<li><b>Enstantane önceliği (S / Tv):</b> Enstantaneyi siz seçersiniz, makine diyaframı ayarlar. Spor, hayvan ve hareketli konular için uygundur.</li>
<li><b>Program (P):</b> Makine ikisini birden seçer ama siz kombinasyonu kaydırabilirsiniz.</li>
<li><b>Otomatik ISO:</b> Manuel modda bile ISO'yu makineye bırakabilirsiniz; diyafram ve enstantane sizde kalır, parlaklığı ISO dengeler.</li>
</ul>
<p>Otomatik modlarda sonucu düzeltmek için <b>pozlama telafisi</b> (±EV) kullanılır: Karlı bir sahnede makine her şeyi orta griye çekmek isteyeceği için +1 EV, karanlık bir sahnede −1 EV gerekebilir.</p>` }
    ],
    terimler: ['durak', 'diyafram', 'f-sayisi', 'enstantane', 'iso', 'pozlama-degeri', 'pozlama-telafisi', 'gunesli-16', 'kirinim']
  },
  {
    slug: 'isik-olcumu', kategori: 'pozlama', sure: 7,
    baslik: 'Işık ölçümü ve ölçüm modları',
    ozet: 'Makinenin ışık ölçeri dünyayı orta gri sanar. Neyi ölçtüğünü ve ne zaman yanıldığını bilmek, pozlamayı ona bırakmadan yönetmenin yoludur.',
    bolumler: [
      { b: 'Işık ölçer neyi ölçer?', h: `<p>Makinenin içindeki ışık ölçer, konudan yansıyan ışığı ölçer (yansıyan ışık ölçümü). Ancak bir yüzeyin parlak olduğu için mi yoksa çok aydınlatıldığı için mi aydınlık göründüğünü bilemez. Bu yüzden ölçtüğü her şeyi <b>orta gri</b> (yaklaşık %18 yansıtan bir yüzey) gibi göstermeye çalışır.</p>
<p>Sonuç: Beyaz bir gelinlik ya da karlı bir yamaç griye döner (az pozlanır); siyah bir kedi ya da gece sokağı griye açılır (fazla pozlanır). Ölçerin ne istediğini bilen fotoğrafçı, ona karşı ne kadar düzeltme yapacağını da bilir.</p>
<p>Elde tutulan ışık ölçerlerle konunun yanında <b>gelen ışık ölçümü</b> yapılabilir. Bu yöntem konunun rengine kanmaz, çünkü yüzeyden yansıyanı değil, yüzeye düşeni ölçer; stüdyoda ve portrede bu yüzden tercih edilir.</p>` },
      { b: 'Ölçüm modları', h: `<ul>
<li><b>Değerlendirmeli / matris ölçüm:</b> Kareyi çok sayıda bölgeye ayırır, parlaklık dağılımını, odak noktasını ve çoğu zaman renk bilgisini birlikte değerlendirir. Gündelik çekimde en isabetli başlangıç noktasıdır.</li>
<li><b>Merkez ağırlıklı ölçüm:</b> Bütün kareyi ölçer ama merkeze daha fazla ağırlık verir. Davranışı öngörülebilir olduğu için film makinelerinden gelen fotoğrafçılar sever.</li>
<li><b>Nokta ölçüm:</b> Karenin yalnızca %1–5'lik küçük bir bölümünü ölçer. Sahnedeki tek bir tonu, örneğin arkadan aydınlatılmış bir yüzü ya da sahnedeki şarkıcıyı doğru pozlamak için kullanılır.</li>
<li><b>Parlak alan öncelikli ölçüm:</b> Bazı makinelerde bulunur; en parlak bölgelerin patlamamasını önceler. Konser ve sahne ışığında işe yarar.</li>
</ul>` },
      { b: 'Zor ışıkta pratik', h: `<p><b>Kontr-jur (arkadan ışık):</b> Matris ölçüm parlak göğe bakıp konuyu karartır. Nokta ölçümle yüzü ölçün ya da +1,5 / +2 EV telafi verin.</p>
<p><b>Siyah fon önünde konu:</b> Ölçer fonu aydınlatmaya çalışır ve konu patlar. −1 / −2 EV telafi ya da nokta ölçüm kullanın.</p>
<p><b>Ölç ve kilitle:</b> Orta tonlu bir yüzeyi (çimen, gri asfalt, açık mavi gökyüzünün ufka yakın kısmı) ölçüp pozlamayı kilitleyebilir (AE-L), sonra kadrajı yeniden kurabilirsiniz.</p>
<p><b>Gri kart:</b> %18 yansıtan bir gri kart, hem ölçüm hem beyaz dengesi için güvenilir bir referanstır.</p>` }
    ],
    terimler: ['orta-gri', 'matris-olcum', 'merkez-agirlikli', 'nokta-olcum', 'gelen-isik', 'ae-l', 'kontr-jur', 'gri-kart']
  },
  {
    slug: 'histogram', kategori: 'pozlama', sure: 8, atolye: 'lab-kamera',
    baslik: 'Histogram ve dinamik aralık',
    ozet: 'Ekran yalan söyleyebilir, histogram söylemez. Tonların dağılımını okumayı ve sahnenin sensöre sığıp sığmadığını anlamayı öğrenin.',
    bolumler: [
      { b: 'Histogram nasıl okunur?', h: `<p>Histogram, karedeki piksellerin parlaklığa göre dağılımını gösteren grafiktir. Yatay eksenin solu saf siyah, sağı saf beyazdır; ortası orta tonlardır. Bir tepenin yüksekliği, o parlaklıkta kaç piksel bulunduğunu söyler.</p>
<fig data-sema="histogram"></fig>
<ul>
<li><b>Sola yığılmış:</b> Kare az pozlanmıştır ya da sahne gerçekten karanlıktır. Grafik sol kenara dayanıyorsa gölgelerde ayrıntı kalmamıştır.</li>
<li><b>Sağ kenara dayanmış:</b> Açık alanlar patlamıştır (İng. <i>clipping</i>). Saf beyaza dönen yerde bilgi yoktur ve düzenlemeyle geri gelmez.</li>
<li><b>Ortada toplanmış, kenarlardan uzak:</b> Düşük kontrastlı bir sahne; sisli bir sabah gibi. Düzenlemede kontrast eklemeye çok uygundur.</li>
<li><b>Kenarlara değmeden geniş yayılmış:</b> Sahnenin bütün tonları kareye sığmıştır.</li>
</ul>
<p>Doğru histogramın tek bir şekli yoktur. Karlı bir manzaranın histogramı doğal olarak sağa, bir gece sokağınınki sola yaslanır. Önemli olan, korumak istediğiniz tonların kenardan taşmamasıdır.</p>` },
      { b: 'RGB histogram ve renk kanalları', h: `<p>Parlaklık histogramı üç renk kanalının ağırlıklı ortalamasıdır. Bu yüzden parlaklık grafiği güvende görünürken tek bir kanal patlamış olabilir. Gün batımında kırmızı, mavi saatte mavi, sahne ışığında çoğu zaman kırmızı ya da mor kanal önce dolar. Bu durumda o rengin dokusu düz bir lekeye dönüşür. Makinenizde RGB histogram seçeneği varsa renkli ışıkta onu kullanın.</p>
<p>Patlayan alanları uyarı olarak yanıp söndüren <b>vurgu uyarısı</b> (İng. <i>highlight alert, blinkies</i>) da hızlı bir kontroldür.</p>` },
      { b: 'Dinamik aralık', h: `<p>Dinamik aralık, bir sensörün ya da filmin aynı karede ayrıntıyla kaydedebildiği en karanlık ve en aydınlık tonlar arasındaki farktır ve durakla ölçülür. Günümüz tam kare sensörler düşük ISO'da 12–15 durak, renkli negatif filmler geniş bir aralık, slayt filmler ise yalnızca 5–6 durak kaydedebilir. İnsan gözü bakışını gezdirerek çok daha geniş bir aralığı algılar; bu yüzden gözümüzün gördüğü bir iç mekân-pencere sahnesi fotoğrafta ya patlak pencere ya da kapkara oda olarak çıkar.</p>
<p>Sahnenin aralığı sensörünkinden büyükse seçenekleriniz şunlardır:</p>
<ul>
<li><b>Neyi feda edeceğinize karar verin:</b> Silüet çekiyorsanız gölgeleri bırakın; parlak alanı koruyun.</li>
<li><b>Basamaklı çekim (bracketing) ve HDR:</b> Farklı pozlamalarla birkaç kare çekip birleştirin.</li>
<li><b>Kademeli ND filtre:</b> Gökyüzünü karartıp ön planla dengeleyin.</li>
<li><b>Işık ekleyin:</b> Flaş ya da reflektörle gölgeleri doldurun.</li>
</ul>` },
      { b: 'Sağa pozlama (ETTR)', h: `<p>Dijital sensörlerde en temiz bilgi açık tonlardadır; gölgeler gürültüye en yakın bölgedir. <b>Sağa pozlama</b> (İng. <i>expose to the right</i>), histogramı patlatmadan olabildiğince sağa yaslayıp düzenlemede parlaklığı geri indirmektir. RAW çekerken gürültüyü azaltır. Dikkat: Makinenin histogramı RAW'dan değil, ekrandaki JPEG önizlemesinden hesaplanır; gerçek payınız genellikle biraz daha fazladır.</p>
<p>Film için kural tam tersidir: “Gölgeler için pozla, ışıklar için banyo et.” Negatif film fazla pozlamayı iyi tolere eder, az pozlamayı affetmez.</p>` }
    ],
    terimler: ['histogram', 'patlama', 'dinamik-aralik', 'bracketing', 'hdr', 'ettr', 'vurgu-uyarisi', 'kontrast']
  },
  // ── IŞIK VE RENK ───────────────────────────────────────────
  {
    slug: 'beyaz-dengesi', kategori: 'isik', sure: 7,
    baslik: 'Beyaz dengesi ve renk sıcaklığı',
    ozet: 'Gözümüz beyazı her ışıkta beyaz görür, sensör görmez. Kelvin ölçeğini ve beyaz dengesini bir düzeltme aracı kadar bir anlatım aracı olarak kullanmayı öğrenin.',
    bolumler: [
      { b: 'Renk sıcaklığı ve Kelvin', h: `<p>Her ışık kaynağının bir rengi vardır ve bu renk Kelvin (K) ile ölçülür. Ölçek ters işler gibi görünür: <b>Düşük Kelvin sıcak (turuncu), yüksek Kelvin soğuk (mavi)</b> ışıktır.</p>
<fig data-sema="kelvin"></fig>
<table class="rh-tablo"><thead><tr><th>Işık kaynağı</th><th>Yaklaşık değer</th></tr></thead><tbody>
<tr><td>Mum alevi</td><td>1800–1900 K</td></tr>
<tr><td>Ev ampulü (akkor)</td><td>2700–3000 K</td></tr>
<tr><td>Stüdyo tungsten lambası</td><td>3200 K</td></tr>
<tr><td>Gün doğumu ve batımı</td><td>3000–4000 K</td></tr>
<tr><td>Öğle güneşi, elektronik flaş</td><td>5500–5600 K</td></tr>
<tr><td>Kapalı hava</td><td>6000–7000 K</td></tr>
<tr><td>Açık mavi gökyüzü altında gölge</td><td>7500–8000 K ve üstü</td></tr>
</tbody></table>
<p>Sodyum buharlı sokak lambaları, floresanlar ve ucuz LED'ler bu sıcak-soğuk ekseninin dışına da kayar ve yeşil ya da mor bir ton ekler. Bu ikinci eksene <b>renk tonu</b> (yeşil-macenta, İng. <i>tint</i>) denir.</p>` },
      { b: 'Beyaz dengesi nasıl çalışır?', h: `<p>Beyaz dengesi, makinenin ışığın rengini telafi etmesidir. Makineye “ışık 3200 K” dediğinizde, sahneyi o kadar maviye kaydırır ki turuncu ampul ışığı altındaki beyaz kâğıt beyaz görünür.</p>
<ul>
<li><b>Otomatik (AWB):</b> Çoğu durumda iyi sonuç verir ama gün batımının sıcaklığını “düzeltip” öldürebilir.</li>
<li><b>Hazır ayarlar:</b> Güneşli, bulutlu, gölge, tungsten, floresan, flaş.</li>
<li><b>Kelvin:</b> Değeri doğrudan girersiniz; bir seri boyunca tutarlılık sağlar.</li>
<li><b>Özel (manuel) beyaz dengesi:</b> Gri kartı ya da beyaz bir kâğıdı o ışıkta çekip makineye referans olarak verirsiniz. Karışık ve tuhaf ışıkta en doğru yoldur.</li>
</ul>
<p>RAW çekiyorsanız beyaz dengesi kayıtsız bir etikettir; sonradan kayıpsız değiştirebilirsiniz. JPEG'de ise renklere işlenir ve büyük düzeltmeler renk bozulmasına yol açar.</p>` },
      { b: 'Anlatım aracı olarak beyaz dengesi', h: `<p>“Doğru” beyaz dengesi her zaman nötr olan değildir. Bir mum ışığı yemeğini tamamen nötrlemek, sahneyi soğuk bir fotokopiye çevirir. Gün batımında “bulutlu” ya da “gölge” ayarı sıcaklığı artırır; mavi saatte tungsten ayarı mavileri derinleştirir.</p>
<p><b>Karışık ışık:</b> Pencereden gelen gün ışığı ile odadaki ampul birlikteyse, birini nötrlediğinizde diğeri renkli kalır. Bu bir hata değil, bir karardır. İstemiyorsanız ışık kaynaklarından birini kapatın ya da flaşın önüne renk düzeltme jelatini (CTO, CTB) takın.</p>` }
    ],
    terimler: ['kelvin', 'beyaz-dengesi', 'awb', 'renk-tonu', 'gri-kart', 'cto-ctb', 'karisik-isik']
  },
  {
    slug: 'isik', kategori: 'isik', sure: 9,
    baslik: 'Işığın niteliği ve yönü',
    ozet: 'Fotoğraf, “ışıkla çizmek” demektir. Sert ve yumuşak ışığı, ışığın yönünü ve günün saatlerini okumayı öğrenin.',
    gorsel: { src: 'images/rehber/isik-yonu.webp', alt: 'Aynı portre dört farklı yönden aydınlatılmış: önden, yandan, arkadan ve tepeden', not: 'Aynı yüz, dört ışık yönü. Görsel Gemini (Nano Banana) ile üretildi.' },
    bolumler: [
      { b: 'Sert ışık, yumuşak ışık', h: `<p>Işığın sertliği, kaynağın <b>konuya göre</b> ne kadar büyük olduğuna bağlıdır. Küçük ve uzak bir kaynak (öğle güneşi, çıplak flaş) keskin kenarlı, koyu gölgeler ve yüksek kontrast üretir. Büyük ve yakın bir kaynak (bulutlu gökyüzü, büyük bir pencere, softbox) gölge kenarlarını yumuşatır, dokuyu inceltir, cildi pürüzsüz gösterir.</p>
<p>Aynı softbox'ı konudan uzaklaştırdığınızda ışık sertleşir, çünkü kaynak konuya göre küçülür. Güneş devasa ama çok uzak olduğu için serttir; bir bulut tabakası onu gökyüzü büyüklüğünde bir kaynağa çevirir.</p>
<p>Sert ışık kötü değildir: Mimari çizgileri, sokaktaki gölge oyunlarını ve dramatik portreleri o yaratır. Yumuşak ışık ise ayrıntıyı ve tenleri korur.</p>
<figure class="rh-gorsel"><img src="images/rehber/sert-yumusak.webp" alt="Aynı portre iki ışıkla: solda küçük bir kaynaktan keskin gölgeli sert ışık, sağda büyük bir kaynaktan yumuşak gölgeli ışık" loading="lazy" decoding="async" width="1264" height="848"><figcaption>Solda küçük kaynak: keskin gölge. Sağda büyük kaynak: yumuşak, dağılan gölge. Görsel Gemini (Nano Banana) ile üretildi.</figcaption></figure>` },
      { b: 'Işığın yönü', h: `<ul>
<li><b>Önden ışık:</b> Gölgeler konunun arkasına düşer; renkler doygun, biçim düz görünür.</li>
<li><b>Yandan ışık:</b> Yüzün yarısını gölgeye bırakır; dokuyu, hacmi ve dramı öne çıkarır. Rembrandt ışığı, gölge tarafındaki yanakta küçük bir ışık üçgeni bırakan klasik bir yan-önden düzendir.</li>
<li><b>Arkadan ışık (kontr-jur):</b> Saçın ve omuzların çevresinde parlak bir kontur, ışığa karşı silüet ve objektife giren ışık parlaması (flare) üretir.</li>
<li><b>Tepeden ışık:</b> Öğle güneşi göz çukurlarını karartır. Portrede genellikle sevilmez; bir şapka siperi ya da gölgeye geçmek çözer.</li>
<li><b>Alttan ışık:</b> Doğada pek yoktur; bu yüzden tekinsiz görünür.</li>
</ul>` },
      { b: 'Günün saatleri', h: `<p><b>Altın saat:</b> Gün doğumundan sonraki ve gün batımından önceki yaklaşık bir saat. Güneş alçaktır; ışık sıcak, yumuşak ve yandandır, gölgeler uzar.</p>
<p><b>Mavi saat:</b> Güneş ufkun hemen altındayken gökyüzünün derin maviye döndüğü kısa süre. Şehir ışıklarıyla gökyüzünün parlaklığı dengelendiği için gece şehir fotoğrafının en iyi anıdır.</p>
<p><b>Öğle:</b> Sert ve tepeden gelir. Gölgede, iç mekânda ya da sert gölgeleri bilinçli kullanarak çalışın.</p>
<p><b>Kapalı hava:</b> Dev bir softbox gibidir; portre, çiçek ve orman için idealdir ama gökyüzünü kadrajdan çıkarmak gerekir.</p>` },
      { b: 'Ters kare kanunu', h: `<p>Işık kaynağından uzaklaştıkça ışık, uzaklığın karesiyle azalır. Konuyu ışıktan iki kat uzağa götürdüğünüzde ışığın dörtte biri, yani <b>iki durak daha azı</b> ulaşır.</p>
<fig data-sema="terskare"></fig>
<p>Bunun pratik sonucu şudur: Işık konuya çok yakınsa, konu ile arka plan arasındaki küçük bir mesafe farkı büyük bir parlaklık farkına dönüşür ve arka plan kararır. Işık uzaktaysa düşüş yavaşlar ve sahne daha eşit aydınlanır. Pencere kenarında portre çekerken konuyu pencereye yaklaştırmak, arka planı karartmanın en kolay yoludur.</p>` }
    ],
    terimler: ['sert-isik', 'yumusak-isik', 'rembrandt-isigi', 'kontr-jur', 'altin-saat', 'mavi-saat', 'ters-kare', 'flare', 'reflektor']
  },
  {
    slug: 'flas', kategori: 'isik', sure: 8,
    baslik: 'Flaş temelleri',
    ozet: 'Flaşın pozlaması ortam ışığından ayrı işler. Senkron hızını, kılavuz sayıyı ve iki ışığı dengelemeyi öğrendiğinizde flaş düz ve sert olmaktan çıkar.',
    bolumler: [
      { b: 'İki ayrı pozlama', h: `<p>Flaşlı bir fotoğrafta aslında iki pozlama vardır: Ortam ışığının pozlaması ve flaşın pozlaması. Flaşın patlaması saniyenin binde biri kadar kısa olduğu için:</p>
<ul>
<li><b>Enstantane</b> yalnızca ortam ışığını etkiler (senkron hızının altında).</li>
<li><b>Diyafram ve ISO</b> ikisini birden etkiler.</li>
<li><b>Flaş gücü</b> ve flaşın konuya uzaklığı yalnızca flaşı etkiler.</li>
</ul>
<p>Bu ayrım bir kontrol paneli gibidir: Arka planı karartmak için enstantaneyi kısaltın; konuyu aydınlatmak için flaş gücünü artırın. Gece sokakta enstantaneyi uzatıp flaşı patlatırsanız (yavaş senkron), konu net donar, arkadaki şehir ışıkları da kaydedilir.</p>` },
      { b: 'Senkron hızı ve yüksek hızlı senkron', h: `<p>Perdeli deklanşörler iki perdeyle çalışır: Birinci perde açılır, ikinci perde kapanır. Belirli bir hızın üstünde ikinci perde, birinci perde tamamen açılmadan kapanmaya başlar ve sensörün üzerinden yalnızca bir yarık geçer. Flaş bu anda patlarsa karenin bir kısmı kararır. Perdelerin aynı anda tamamen açık olduğu en kısa süreye <b>senkron hızı</b> denir; çoğu makinede 1/160 ile 1/250 sn arasıdır.</p>
<p><b>Yüksek hızlı senkron</b> (HSS) bu sınırı aşmak için flaşı çok hızlı bir darbe dizisine çevirir; flaş sürekli bir ışık gibi davranır. Güneşte geniş diyaframla portre çekmenizi sağlar ama flaşın gücünü önemli ölçüde düşürür.</p>
<p><b>İkinci perde senkronu:</b> Flaş pozlamanın sonunda patlar. Uzun pozlamada hareket izi konunun arkasında kalır ve hareket doğal görünür.</p>` },
      { b: 'Kılavuz sayı ve TTL', h: `<p>Flaşın gücü <b>kılavuz sayı</b> (GN) ile verilir: GN = uzaklık (m) × f sayısı, genellikle ISO 100'de. GN'si 40 olan bir flaş, tam güçte 5 metredeki konuyu f/8'de doğru pozlar. Flaş kafası zum yapıyorsa GN, zum konumuna göre değişir.</p>
<p><b>TTL</b> (objektiften ölçüm) modunda flaş, asıl patlamadan hemen önce ölçüm için küçük bir ön flaş patlatır ve gücü buna göre ayarlar. Hızlı değişen sahnelerde (düğün, etkinlik) çok kullanışlıdır. <b>Manuel</b> modda gücü siz belirlersiniz (1/1, 1/2, 1/4… her adım bir durak); ışık ve uzaklık değişmiyorsa sonuç tutarlıdır.</p>` },
      { b: 'Flaşı yumuşatmak', h: `<ul>
<li><b>Sektirme:</b> Flaş kafasını tavana ya da duvara çevirmek, küçük kaynağı oda büyüklüğünde bir kaynağa dönüştürür. Yüzeyin rengi ışığa geçer.</li>
<li><b>Makine dışı flaş:</b> Flaşı makineden ayırıp yana almak, düz önden ışık yerine yön ve hacim verir.</li>
<li><b>Işık biçimlendiriciler:</b> Softbox, şemsiye ve beauty dish kaynağı büyütür; snoot ve grid daraltır.</li>
<li><b>Dolgu flaşı:</b> Güneşte gölgeleri hafifçe açmak için flaşı ortam ışığından 1–2 durak düşük patlatın.</li>
</ul>` }
    ],
    terimler: ['senkron-hizi', 'hss', 'ikinci-perde', 'kilavuz-sayi', 'ttl', 'sektirme', 'dolgu-flasi', 'softbox', 'yavas-senkron']
  },
  // ── LENS, ODAK VE SENSÖR ──────────────────────────────────
  {
    slug: 'alan-derinligi', kategori: 'lens', sure: 9, atolye: 'lab-kamera',
    baslik: 'Alan derinliği ve hiperfokal mesafe',
    ozet: 'Netlik bir düzlemdir; “net görünen” alan ise bir anlaşmadır. Alan derinliğini belirleyen dört etkeni ve hiperfokal mesafeyi öğrenin.',
    bolumler: [
      { b: 'Alan derinliği nedir?', h: `<p>Objektif tam olarak yalnızca tek bir uzaklığa odaklanır. Bu düzlemin önündeki ve arkasındaki noktalar sensörde nokta değil, küçük daireler olarak oluşur; bunlara <b>bulanıklık dairesi</b> (İng. <i>circle of confusion</i>) denir. Daire belirli bir boyuttan küçükse göz onu hâlâ nokta olarak algılar. Fotoğrafta net görünen bu bölgeye <b>alan derinliği</b> denir.</p>
<p>“Net görünen” bir anlaşmadır: Tam kare için kabul edilen daire çapı genellikle 0,03 mm'dir ve bir fotoğrafın normal izleme uzaklığından bakılan 20×25 cm'lik bir baskısına göre hesaplanmıştır. Fotoğrafı büyütüp yakından bakarsanız net alan daralır.</p>
<fig data-sema="dof"></fig>` },
      { b: 'Dört etken', h: `<ul>
<li><b>Diyafram:</b> Açıklık büyüdükçe (f sayısı küçüldükçe) alan derinliği daralır.</li>
<li><b>Konuya uzaklık:</b> Yaklaştıkça alan derinliği hızla daralır. Makro çekimde f/16'da bile net alan milimetrelerle ölçülür.</li>
<li><b>Odak uzaklığı:</b> Aynı uzaklıktan uzun odak, daha dar alan derinliği verir. Ancak konuyu kadrajda aynı boyda tutmak için uzaklaştığınızda bu fark büyük ölçüde kapanır; değişen asıl şey arka planın ne kadar büyütüldüğüdür.</li>
<li><b>Sensör boyutu:</b> Aynı kadraj ve aynı f sayısında küçük sensör daha geniş alan derinliği verir.</li>
</ul>
<p>Net alan, odak noktasının önüne değil arkasına doğru daha fazla uzanır; uzak mesafelerde bu oran yaklaşık üçte bir öne, üçte iki arkaya şeklindedir.</p>` },
      { b: 'Hiperfokal mesafe', h: `<p>Hiperfokal mesafe, odaklandığınızda net alanın sonsuza kadar uzandığı en yakın uzaklıktır. Bu uzaklığa odaklandığınızda, hiperfokal mesafenin yarısından sonsuza kadar her şey kabul edilebilir netlikte olur. Manzara ve sokak fotoğrafında ön planı ve ufku aynı anda net tutmak için kullanılır.</p>
<p>Formül: <b>H ≈ f² / (N × c)</b>; f odak uzaklığı, N f sayısı, c bulanıklık dairesi. Örneğin tam karede 24 mm, f/8 ve c = 0,03 mm için H ≈ 2,4 m'dir; 2,4 metreye odaklanınca 1,2 metreden sonsuza kadar her şey nettir.</p>
<p>Sokak fotoğrafçılarının “bölge odaklaması” da budur: 28 mm, f/8, 3 metreye ön odaklanmış bir makineyle odak beklemeden çekim yapılabilir.</p>` },
      { b: 'Bokeh', h: `<p>Bokeh, net olmayan alanların bulanıklığının <b>niteliğidir</b>, miktarı değil. Diyafram bıçaklarının sayısı ve biçimi, ışık noktalarının yuvarlak mı çokgen mi görüneceğini belirler. Objektifin optik tasarımı da bulanıklığın kremsi mi yoksa sinirli, çift çizgili mi olacağına karar verir. Arka planı uzak ve sade seçmek, iyi bir bokeh için diyaframdan bile daha önemlidir.</p>` }
    ],
    terimler: ['alan-derinligi', 'bulaniklik-dairesi', 'hiperfokal', 'bolge-odaklama', 'bokeh', 'makro']
  },
  {
    slug: 'lensler', kategori: 'lens', sure: 8, atolye: 'lab-kamera',
    baslik: 'Lensler ve odak uzaklığı',
    ozet: 'Odak uzaklığı ne kadar geniş gördüğünüzü, konuya uzaklığınız ise perspektifi belirler. Lens türlerini ve “sıkışma” denilen etkinin gerçekte ne olduğunu öğrenin.',
    bolumler: [
      { b: 'Odak uzaklığı ve görüş açısı', h: `<p>Odak uzaklığı, objektif sonsuza odaklıyken optik merkezinden sensöre kadar olan uzaklıktır ve milimetreyle verilir. Tam kare bir makinede yatay görüş açıları yaklaşık şöyledir:</p>
<table class="rh-tablo"><thead><tr><th>Odak uzaklığı</th><th>Yatay görüş açısı</th><th>Tür</th></tr></thead><tbody>
<tr><td>14–16 mm</td><td>~97–104°</td><td>Ultra geniş açı</td></tr>
<tr><td>24–35 mm</td><td>~54–74°</td><td>Geniş açı</td></tr>
<tr><td>50 mm</td><td>~40°</td><td>Normal</td></tr>
<tr><td>85–135 mm</td><td>~15–24°</td><td>Kısa tele, portre</td></tr>
<tr><td>200–600 mm</td><td>~3–10°</td><td>Tele, süper tele</td></tr>
</tbody></table>
<p>50 mm'ye “normal” denmesinin nedeni, tam karenin köşegenine (43 mm) yakın olmasıdır; çekildiği uzaklıktan bakıldığında perspektifi doğal görünür.</p>` },
      { b: 'Perspektifi uzaklık belirler', h: `<p>Yaygın bir yanılgı, tele objektiflerin arka planı “sıkıştırdığıdır”. Aslında perspektifi yalnızca <b>kameranın konuma uzaklığı</b> belirler. 200 mm ile 20 metreden çekilmiş bir kareyi, aynı yerden 50 mm ile çekip ortasını kırparsanız aynı görüntüyü elde edersiniz. Tele objektifler sizi uzaktan çekmeye zorladığı için konu ile arka plan arasındaki göreli uzaklık küçülür; arka plan büyür ve konuya yaklaşmış gibi görünür.</p>
<p>Geniş açıda ise yakından çekmek zorunda kalırsınız. Yakındaki nesneler büyür, uzaktakiler hızla küçülür; derinlik abartılır. Bir yüzü 24 mm ile yakından çekmek burnu büyütür; aynı yüz 85 mm ile birkaç metreden doğal oranlarda görünür.</p>
<p>Atölyedeki “Lens ve mesafe” bölümünde bu etkiyi kendiniz deneyebilirsiniz.</p>` },
      { b: 'Sabit ve zum objektifler', h: `<p><b>Sabit odaklı</b> (İng. <i>prime</i>) objektifler tek bir odak uzaklığına sahiptir. Genellikle daha geniş maksimum diyafram (f/1,2–f/1,8), daha küçük boyut ve daha keskin görüntü sunar; sizi ayaklarınızla kadraj kurmaya zorlar.</p>
<p><b>Zum</b> objektifler bir aralığı kapsar (24–70 mm, 70–200 mm). Sabit maksimum diyaframlı zumlar (f/2,8 gibi) bütün aralıkta aynı ışığı geçirir; değişken diyaframlılar (f/3,5–5,6) uzun uçta bir durak kadar ışık kaybeder.</p>
<p>Diğer türler: <b>Makro</b> objektifler 1:1 büyütmeye kadar yakın odaklanır; <b>kaydırma-eğme</b> objektifleri perspektifi ve odak düzlemini düzeltir; <b>balık gözü</b> objektifler düz çizgileri bilinçli olarak büker.</p>` },
      { b: 'Objektif kusurları', h: `<ul>
<li><b>Distorsiyon:</b> Düz çizgilerin kenarlarda bükülmesi; geniş açıda fıçı, telede iğne yastığı biçiminde.</li>
<li><b>Vinyet:</b> Köşelerin kararması; geniş diyaframda belirginleşir.</li>
<li><b>Kromatik sapma:</b> Kontrastlı kenarlarda mor ya da yeşil renk saçağı.</li>
<li><b>Parlama (flare) ve hayalet görüntü:</b> Güçlü ışığın objektif içinde yansıması. Parasoley azaltır.</li>
</ul>
<p>Bunların çoğu düzenleme yazılımlarındaki objektif profilleriyle düzeltilebilir.</p>` }
    ],
    terimler: ['odak-uzakligi', 'gorus-acisi', 'perspektif', 'sabit-objektif', 'zum', 'makro', 'distorsiyon', 'vinyet', 'kromatik-sapma', 'parasoley']
  },
  {
    slug: 'odaklama', kategori: 'lens', sure: 7,
    baslik: 'Odaklama: modlar ve alanlar',
    ozet: 'Netliği tesadüfe bırakmamak için makinenin odak modlarını ve alan seçimlerini, sahnenize göre doğru eşleştirmeyi öğrenin.',
    bolumler: [
      { b: 'Odak modları', h: `<ul>
<li><b>Tekli otomatik odak (AF-S / One Shot):</b> Deklanşöre yarım bastığınızda odaklanır ve kilitlenir. Duran konular, manzara, portre için.</li>
<li><b>Sürekli otomatik odak (AF-C / AI Servo):</b> Deklanşör basılı tutuldukça konuyu izler ve odağı günceller. Spor, hayvan, çocuk, dans için.</li>
<li><b>Otomatik seçim (AF-A / AI Focus):</b> Makine konunun hareket edip etmediğine göre ikisi arasında karar verir.</li>
<li><b>Manuel odak (MF):</b> Halkayı siz çevirirsiniz. Makro, gece gökyüzü, cam arkası ve düşük kontrastlı sahnelerde güvenilirdir.</li>
</ul>` },
      { b: 'Odak alanları', h: `<ul>
<li><b>Tek nokta:</b> Odağı tam olarak sizin seçtiğiniz noktaya kurar; kontrol en yüksektir.</li>
<li><b>Bölge / genişletilmiş nokta:</b> Küçük bir nokta grubunu kullanır; hareketli ama öngörülebilir konular için.</li>
<li><b>Geniş / otomatik alan:</b> Makine konuyu kendisi bulur; boş bir arka plan önündeki konularda işe yarar.</li>
<li><b>İzleme ve konu tanıma:</b> Günümüz makineleri insan gözünü, hayvanı, aracı tanıyıp kare boyunca izleyebilir. Portrede göz algılamalı odak, netliği yakın göze kurmanın en güvenilir yoludur.</li>
</ul>` },
      { b: 'Yardımcı teknikler', h: `<p><b>Arka düğme odağı:</b> Odaklamayı deklanşörden alıp makinenin arkasındaki bir düğmeye (AF-ON) verir. Odağı bir kez kurup deklanşöre istediğiniz kadar basabilir, gerektiğinde düğmeyi basılı tutarak sürekli odağa geçebilirsiniz.</p>
<p><b>Odaklan ve yeniden kadrajla:</b> Merkez noktayla odaklanıp makineyi çevirmek. Geniş diyaframda ve yakın mesafede odak düzlemi kayacağı için dikkat gerektirir.</p>
<p><b>Odak tepe noktası (focus peaking):</b> Manuel odakta net kenarları renkli olarak işaretler. <b>Büyüteç</b> ise odak noktasını ekranda büyütür.</p>
<p><b>Odak kaydırma ve istifleme:</b> Makro ve manzarada farklı uzaklıklara odaklanmış kareler birleştirilerek tek bir karede olanaksız bir alan derinliği elde edilir.</p>` }
    ],
    terimler: ['af-s', 'af-c', 'manuel-odak', 'goz-algilama', 'arka-dugme-odagi', 'focus-peaking', 'odak-istifleme']
  },
  {
    slug: 'sensor', kategori: 'lens', sure: 6,
    baslik: 'Sensör boyutu ve kırpma çarpanı',
    ozet: 'Tam kare, APS-C ve Mikro Dört Üçte formatlarının farkı yalnızca kadraj değildir. Eşdeğer odak uzaklığını ve eşdeğer diyaframı öğrenin.',
    bolumler: [
      { b: 'Formatlar', h: `<fig data-sema="sensor"></fig>
<table class="rh-tablo"><thead><tr><th>Format</th><th>Boyut</th><th>Kırpma çarpanı</th></tr></thead><tbody>
<tr><td>Orta format (dijital)</td><td>~44×33 mm</td><td>~0,8</td></tr>
<tr><td>Tam kare (35 mm)</td><td>36×24 mm</td><td>1</td></tr>
<tr><td>APS-C (Nikon, Sony, Fujifilm)</td><td>~23,5×15,6 mm</td><td>1,5</td></tr>
<tr><td>APS-C (Canon)</td><td>~22,3×14,9 mm</td><td>1,6</td></tr>
<tr><td>Mikro Dört Üçte</td><td>17,3×13 mm</td><td>2</td></tr>
<tr><td>1 inç</td><td>13,2×8,8 mm</td><td>2,7</td></tr>
</tbody></table>` },
      { b: 'Eşdeğer odak uzaklığı', h: `<p>Küçük sensör, objektifin oluşturduğu görüntünün ortasını kullanır. Bu yüzden 50 mm'lik bir objektif, 1,5 çarpanlı bir APS-C makinede tam karedeki 75 mm'nin görüş açısını verir. Objektifin odak uzaklığı değişmez; değişen, görüntünün ne kadarının kullanıldığıdır.</p>
<p>Sonuç: Tele çekenler için küçük sensör bir avantajdır (100–400 mm, Mikro Dört Üçte'de 200–800 mm gibi görünür); geniş açı isteyenler ise daha kısa objektiflere ihtiyaç duyar (tam karedeki 24 mm için APS-C'de 16 mm).</p>` },
      { b: 'Eşdeğer diyafram ve gürültü', h: `<p>f sayısı pozlama açısından her formatta aynıdır: f/2,8, her sensörde aynı ışık yoğunluğunu verir. Ancak <b>alan derinliği ve toplam ışık</b> açısından küçük sensör, aynı kadrajda daha geniş net alan verir. Mikro Dört Üçte'de f/2,8, tam karedeki f/5,6'nın alan derinliğine yakındır.</p>
<p>Büyük sensör aynı yoğunlukta daha fazla toplam ışık topladığı için, eşit teknolojide yüksek ISO'da daha az gürültü ve genellikle daha geniş dinamik aralık sunar. Küçük sensör ise daha küçük, hafif ve ucuz bir sistem demektir. Hangisinin “daha iyi” olduğu, ne çektiğinize bağlıdır.</p>` }
    ],
    terimler: ['tam-kare', 'aps-c', 'mft', 'kirpma-carpani', 'esdeger-odak', 'orta-format', 'piksel']
  },
  // ── DOSYA VE RENK YÖNETİMİ ─────────────────────────────────
  {
    slug: 'dosya-formatlari', kategori: 'dosya', sure: 9,
    baslik: 'Fotoğraf dosya formatları',
    ozet: 'RAW, DNG, JPEG, HEIF, TIFF, PNG… Her formatın ne sakladığını, ne kaybettiğini ve hangi iş için seçileceğini öğrenin.',
    bolumler: [
      { b: 'RAW: dijital negatif', h: `<p>RAW dosyası sensörün kaydettiği veriyi, makinenin yorumuna girmeden saklar. Her üreticinin kendi biçimi vardır: Canon .CR3, Nikon .NEF, Sony .ARW, Fujifilm .RAF. Çoğu 12 ya da 14 bit derinliğindedir; yani her kanal için 4096 ya da 16 384 ton kaydeder.</p>
<p>Beyaz dengesi, keskinleştirme, renk profili gibi ayarlar RAW'a işlenmez, yalnızca etiket olarak eklenir; sonradan kayıpsız değiştirilebilir. Patlamamış açık tonlardan ve gölgelerden JPEG'e göre çok daha fazla ayrıntı geri getirilebilir.</p>
<p>Bedeli: Dosyalar büyüktür (20–60 MB), doğrudan paylaşılamaz ve bir “banyo” programında (Lightroom, Capture One, darktable, RawTherapee) işlenmesi gerekir. RAW dosyası, tıpkı bir negatif gibi değişmez; her düzenleme yalnızca bir talimat listesidir.</p>
<p><b>DNG</b> (Digital Negative), Adobe'nin herkese açık RAW biçimidir. Bazı makineler doğrudan DNG kaydeder; diğer RAW'lar DNG'ye dönüştürülerek uzun vadeli arşiv için tek bir biçimde saklanabilir.</p>` },
      { b: 'JPEG: evrensel ve bitmiş', h: `<p>JPEG, makinenin RAW veriyi işleyip beyaz dengesini, kontrastı, renkleri ve keskinliği uyguladıktan sonra sıkıştırdığı <b>8 bitlik</b> bir dosyadır: Kanal başına 256 ton, yaklaşık 16,7 milyon renk. Her cihazda açılır, küçüktür ve hemen paylaşılabilir.</p>
<p>Sıkıştırması kayıplıdır: Göze en az görünen bilgiyi atar. Her yeniden kaydedişte kayıp biraz daha artar. Düzenlemede gökyüzü gibi yumuşak geçişler zorlandığında <b>bantlaşma</b> (basamaklı renk geçişleri) ve blok biçiminde sıkıştırma izleri ortaya çıkar.</p>
<p>Hızlı teslim gereken spor, haber ve etkinlik çekimlerinde ya da makinenin renk profilini (Fujifilm film simülasyonları gibi) sevdiğinizde JPEG mükemmel bir seçimdir.</p>` },
      { b: 'HEIF / HEIC: 10 bitlik yeni nesil', h: `<p>HEIF (High Efficiency Image File Format), JPEG'in yerini almaya aday bir kapsayıcı biçimdir. Fotoğraf makinelerinde genellikle <b>10 bit</b> kaydeder: Kanal başına 1024 ton, bir milyarı aşkın renk. Aynı kalitede JPEG'den yaklaşık yarı yarıya küçüktür. Telefonlarda HEIC uzantısıyla karşınıza çıkar.</p>
<p>Avantajı, düzenlemeye JPEG'den daha dayanıklı olması ve HDR ekranlarda daha geniş bir parlaklık aralığı gösterebilmesidir. Dezavantajı ise uyumluluktur: Bazı eski yazılımlar ve web siteleri hâlâ açamaz ya da yalnızca 8 bit sürümünü destekler.</p>` },
      { b: 'TIFF, PNG ve diğerleri', h: `<ul>
<li><b>TIFF:</b> Kayıpsız, 8 ya da 16 bitlik, katman ve renk profili taşıyabilen büyük dosyalar. Baskıya hazırlık, arşiv ve programlar arası aktarım için.</li>
<li><b>PNG:</b> Kayıpsız, saydamlık destekli. Logolar, ekran görüntüleri ve grafikler için; fotoğraf için gereksiz büyüktür.</li>
<li><b>WebP / AVIF:</b> Web için geliştirilmiş, JPEG'den çok daha küçük biçimler. Bu sitedeki fotoğraflar WebP olarak sunulur.</li>
<li><b>PSD:</b> Photoshop'un katmanlı çalışma dosyası.</li>
</ul>` },
      { b: 'Bit derinliği neden önemli?', h: `<p>Bit derinliği, her renk kanalının kaç farklı ton kaydedebildiğidir. 8 bit 256, 10 bit 1024, 14 bit 16 384, 16 bit 65 536 ton demektir. Ton sayısı ekranda fark edilmez; ama düzenlemede parlaklığı iki durak artırdığınızda, karanlık tonlar arasındaki az sayıdaki basamak gerilir ve gökyüzünde çizgiler belirir. Fazla bit, düzenleme için yedek tondur.</p>
<fig data-sema="bit"></fig>
<p><b>Önerimiz:</b> Önemli işlerde RAW çekin; düzenledikten sonra baskı için 16 bit TIFF, web için sRGB JPEG ya da WebP dışa aktarın. Hızın önemli olduğu işlerde RAW+JPEG birlikte kaydedin.</p>` }
    ],
    terimler: ['raw', 'dng', 'jpeg', 'heif', 'tiff', 'png', 'webp', 'bit-derinligi', 'bantlasma', 'sikistirma']
  },
  {
    slug: 'renk-yonetimi', kategori: 'dosya', sure: 7,
    baslik: 'Renk uzayları ve renk yönetimi',
    ozet: 'Aynı fotoğraf telefonda, monitörde ve baskıda neden farklı görünür? sRGB, Adobe RGB, Display P3 ve kalibrasyonun ne işe yaradığını öğrenin.',
    bolumler: [
      { b: 'Renk uzayı nedir?', h: `<p>Bir renk uzayı, bir dosyanın içindeki sayıların hangi gerçek renklere karşılık geldiğini tanımlar. “Kırmızı 255” sRGB'de bir kırmızıyı, Adobe RGB'de daha doygun başka bir kırmızıyı anlatır. Bir uzayın kapsayabildiği renklerin bütününe <b>gamut</b> denir.</p>
<ul>
<li><b>sRGB:</b> Web'in, telefonların ve çoğu ekranın standart uzayı. En dar ama en güvenli olanı.</li>
<li><b>Display P3:</b> Apple cihazlarının ve birçok yeni ekranın uzayı; özellikle kırmızı ve yeşilde sRGB'den geniştir.</li>
<li><b>Adobe RGB (1998):</b> Baskı dünyası için tasarlanmış; camgöbeği-yeşil tonlarda sRGB'den belirgin biçimde geniştir.</li>
<li><b>ProPhoto RGB:</b> Gözün görebildiği renklerin büyük kısmını kapsayan çok geniş bir çalışma uzayı. 16 bitle birlikte kullanılmalıdır.</li>
</ul>` },
      { b: 'Hangi uzay, ne zaman?', h: `<p>RAW çekiyorsanız makinenin renk uzayı ayarı yalnızca önizlemeyi ve JPEG'i etkiler; RAW dosyasının bir renk uzayı yoktur. Uzayı düzenleme ya da dışa aktarma sırasında seçersiniz.</p>
<p>Web ve sosyal medya için daima <b>sRGB</b> dışa aktarın. Geniş uzaylı bir dosyayı renk yönetimi olmayan bir yerde açtığınızda renkler soluk ve donuk görünür. Baskı için laboratuvarınıza hangi uzayı istediklerini sorun; çoğu sRGB ya da Adobe RGB kabul eder.</p>` },
      { b: 'Kalibrasyon ve baskı', h: `<p>Monitörünüz doğru değilse, düzenlediğiniz renkler yalnızca sizin ekranınızda doğrudur. Bir kolorimetreyle yapılan <b>ekran kalibrasyonu</b>, ekranın beyaz noktasını (genellikle 6500 K), parlaklığını (baskı için 100–120 cd/m²) ve ton eğrisini ölçer ve bir profil oluşturur.</p>
<p>Baskıda her kâğıt-yazıcı-mürekkep birleşiminin kendi <b>ICC profili</b> vardır. Düzenleme programındaki <b>baskı provası</b> (soft proofing) özelliği, ekranda baskının nasıl görüneceğini taklit eder; baskı ekrandan her zaman daha karanlık ve daha az kontrastlı çıkacağı için bu adım hayal kırıklığını önler.</p>` }
    ],
    terimler: ['renk-uzayi', 'srgb', 'adobe-rgb', 'display-p3', 'gamut', 'kalibrasyon', 'icc-profili', 'baski-provasi']
  },
  {
    slug: 'duzenleme', kategori: 'dosya', sure: 8,
    baslik: 'Düzenleme akışı',
    ozet: 'İyi bir düzenleme, fotoğrafı değiştirmekten çok çekim anında gördüğünüzü geri getirmektir. Temel araçları ve sağlıklı bir iş akışını öğrenin.',
    bolumler: [
      { b: 'Sıralama önemlidir', h: `<ol>
<li><b>Seçme ve eleme:</b> Önce en iyi kareleri seçin; zayıf bir kareyi düzenlemek zaman kaybıdır.</li>
<li><b>Objektif düzeltmeleri ve düzleştirme:</b> Distorsiyonu, vinyeti, kromatik sapmayı giderin; ufku düzeltin.</li>
<li><b>Kırpma:</b> Kompozisyonu son haline getirin.</li>
<li><b>Beyaz dengesi:</b> Renklerin temelini kurun.</li>
<li><b>Pozlama ve tonlar:</b> Genel parlaklık, sonra açık tonlar, gölgeler, beyaz ve siyah noktası.</li>
<li><b>Kontrast ve eğriler:</b> Tonların birbirine göre ilişkisini kurun.</li>
<li><b>Renk:</b> HSL ile tek tek renkleri ayarlayın.</li>
<li><b>Yerel düzeltmeler:</b> Maskelerle belirli bölgeleri açın, karartın (dijital “dodge & burn”).</li>
<li><b>Gürültü azaltma ve keskinleştirme:</b> En sonda, çıktı boyutuna göre.</li>
</ol>` },
      { b: 'Temel araçlar', h: `<ul>
<li><b>Seviyeler:</b> Siyah noktası, beyaz noktası ve orta ton (gama) ile tonları yeniden dağıtır.</li>
<li><b>Eğriler:</b> Her tonun parlaklığını ayrı ayrı belirler. Hafif bir S eğrisi kontrastı artırır; sol alt köşeyi yükseltmek siyahları soluklaştırıp film benzeri bir görünüm verir.</li>
<li><b>Netlik (clarity) ve doku:</b> Orta ton kontrastını artırır. Aşırısı “HDR” görünümünün ve hale izlerinin nedenidir.</li>
<li><b>Canlılık (vibrance) ve doygunluk:</b> Canlılık, zaten doygun renklere ve tenlere daha az dokunur; doygunluk hepsine eşit davranır.</li>
<li><b>Maskeler:</b> Gökyüzü, konu, fırça ya da kademeli maske ile değişikliği yalnızca bir bölgeye uygular.</li>
</ul>` },
      { b: 'İyi alışkanlıklar', h: `<p>Yıkıcı olmayan düzenleme yapın: RAW düzenleyicileri orijinale dokunmaz; Photoshop'ta ayar katmanları kullanın. Dosyalarınızı tarih ve etkinliğe göre adlandırın, anahtar sözcük ekleyin. Yedeklerde 3-2-1 kuralını izleyin: <b>3 kopya, 2 farklı ortam, 1 kopya başka bir yerde.</b></p>
<p>Düzenledikten sonra bir gün bekleyip yeniden bakın; göz, uzun süre baktığı doygunluğa ve kontrasta alışır.</p>` }
    ],
    terimler: ['seviyeler', 'egriler', 'hsl', 'netlik', 'canlilik', 'maske', 'dodge-burn', 'yikici-olmayan', 'keskinlestirme']
  },
  // ── KOMPOZİSYON VE HAREKET ─────────────────────────────────
  {
    slug: 'kompozisyon', kategori: 'anlatim', sure: 9,
    baslik: 'Kompozisyon',
    ozet: 'Kompozisyon, izleyicinin gözünü kadrajda nereye ve hangi sırayla götüreceğinize karar vermektir. Kurallar birer araçtır; bilinçli olarak bozmak da bir karardır.',
    gorsel: { src: 'images/atolye/gunduz.webp', alt: 'Atölyedeki Alsancak sokağı fotoğrafı üzerinde üçler kuralı ızgarası ve öncü çizgiler', not: 'Atölyedeki fotoğraf üzerinde üçler kuralı ızgarası ve sokağın öncü çizgileri.', izgara: true },
    bolumler: [
      { b: 'Üçler kuralı ve denge', h: `<p>Kadrajı iki yatay ve iki dikey çizgiyle dokuz eşit parçaya bölün. Konuyu çizgilerin kesiştiği noktalardan birine, ufku ise yatay çizgilerden birine yerleştirmek çoğu zaman merkeze koymaktan daha hareketli bir denge kurar. Gökyüzü ilginçse ufuk alt çizgiye, ön plan ilginçse üst çizgiye iner.</p>
<p>Üçler kuralı, altın oranın sadeleştirilmiş bir biçimidir. Ancak simetrik bir mimariyi, bir yansımayı ya da doğrudan kameraya bakan bir portreyi merkeze koymak çok daha güçlü olabilir. Kural, ne zaman bozduğunuzu bilmeniz içindir.</p>` },
      { b: 'Gözü yönlendirmek', h: `<ul>
<li><b>Öncü çizgiler:</b> Yollar, raylar, kıyı çizgileri, gölgeler gözü konuya ya da kadrajın derinliğine taşır.</li>
<li><b>Çerçeve içinde çerçeve:</b> Kapılar, pencereler, kemerler, dallar konuyu çevreler ve derinlik katar.</li>
<li><b>Figür ve zemin:</b> Konu, arka planla ton ya da renk olarak ayrışmalıdır. Açık konuyu koyu zemine, koyu konuyu açık zemine yerleştirin.</li>
<li><b>Göz, en parlak ve en kontrastlı noktaya gider:</b> Kadrajın kenarındaki parlak bir alan, dikkati konudan çalar.</li>
<li><b>Bakış yönü:</b> Bir insanın ya da hareketin önünde boşluk bırakmak, kareyi nefes alır kılar.</li>
</ul>` },
      { b: 'Derinlik ve katmanlar', h: `<p>Fotoğraf iki boyutludur; derinlik hissini katmanlar yaratır. Ön plan, orta plan ve arka planda birer öge yerleştirin. Geniş açı ile ön plandaki bir nesneye yaklaşmak, derinliği abartır. Sis, pus ve havanın mavileştirdiği uzak dağlar (atmosferik perspektif) katmanları birbirinden ayırır.</p>` },
      { b: 'Sadelik ve negatif alan', h: `<p>Kadraja neyin girdiği kadar neyin girmediği de önemlidir. Konuya katkısı olmayan her öge onunla yarışır. Negatif alan, yani konunun etrafındaki boş alan, yalnızlık, sessizlik ya da ölçek duygusu yaratır. Çekmeden önce kadrajın dört kenarını dolaşın: Kenara takılan bir dal, yarım kalmış bir insan, ufukta eğik bir direk var mı?</p>
<p>Sokak fotoğrafında sık kullanılan bir yöntem, önce iyi bir “sahne” (ışık, arka plan, çizgiler) bulmak ve doğru insanın o sahneye girmesini beklemektir.</p>` }
    ],
    terimler: ['ucler-kurali', 'altin-oran', 'onculu-cizgi', 'cerceve-icinde-cerceve', 'figur-zemin', 'negatif-alan', 'simetri', 'atmosferik-perspektif']
  },
  {
    slug: 'hareket', kategori: 'anlatim', sure: 7, atolye: 'lab-kamera',
    baslik: 'Hareket: dondurmak ve kaydetmek',
    ozet: 'Enstantane, zamanın ne kadarını tek bir kareye sığdıracağınıza karar verir. Hareketi dondurma, izleme ve uzun pozlama tekniklerini öğrenin.',
    bolumler: [
      { b: 'Dondurmak', h: `<table class="rh-tablo"><thead><tr><th>Konu</th><th>Dondurmak için yaklaşık enstantane</th></tr></thead><tbody>
<tr><td>Yürüyen insan</td><td>1/250 sn</td></tr>
<tr><td>Koşan insan, bisiklet</td><td>1/500–1/1000 sn</td></tr>
<tr><td>Basketbol, futbol</td><td>1/1000 sn</td></tr>
<tr><td>Uçan kuş, su damlası</td><td>1/2000–1/4000 sn</td></tr>
</tbody></table>
<p>Kameraya doğru gelen hareket, kadrajı yatay kesen hareketten daha yavaş bir enstantaneyle donar. Konuya yaklaştıkça ya da odak uzaklığı arttıkça daha kısa süre gerekir.</p>` },
      { b: 'Kaydırma (panning)', h: `<p>Hareket eden konuyu makineyle birlikte izleyip görece uzun bir enstantaneyle (1/15–1/60 sn) çekmek, konuyu net, arka planı ise hız çizgilerine dönüşmüş olarak verir. Kalçadan dönün, deklanşöre bastıktan sonra da izlemeyi sürdürün. Sabitleme sisteminin “kaydırma modu” varsa açın. İlk denemelerde isabet oranı düşüktür; seri çekim kullanın.</p>` },
      { b: 'Uzun pozlama', h: `<p>Tripod üzerinde saniyelerce, hatta dakikalarca süren pozlamalar akan suyu sise, bulutları fırça darbelerine, trafiği ışık çizgilerine dönüştürür; kalabalık bir meydanı boşaltır. Gün ışığında bu kadar uzun pozlama için <b>ND (nötr yoğunluk) filtre</b> gerekir: ND8 üç, ND64 altı, ND1000 yaklaşık on durak ışık keser.</p>
<p>Titremeyi önlemek için uzaktan kumanda ya da 2 saniyelik zamanlayıcı kullanın, tripodda objektif sabitlemeyi kapatın. 30 saniyeden uzun pozlamalar için <b>B (bulb)</b> modu gerekir.</p>
<p><b>Yıldızlar:</b> Yıldızları nokta olarak çekmek için kabaca “500 kuralı” kullanılır: 500 ÷ (odak uzaklığı × kırpma çarpanı) saniyeyi aşmayın. Yüksek çözünürlüklü sensörlerde daha kısa süre gerekir. Daha uzun pozlamalar ya da çok sayıda karenin birleştirilmesi, Dünya'nın dönüşünü yıldız izleri olarak kaydeder.</p>` }
    ],
    terimler: ['panning', 'uzun-pozlama', 'nd-filtre', 'bulb', 'tripod', 'ibis', '500-kurali', 'seri-cekim']
  },
  // ── ANALOG VE KARANLIK ODA ─────────────────────────────────
  {
    slug: 'film', kategori: 'analog', sure: 9,
    baslik: 'Film: türler, formatlar ve duyarlılık',
    ozet: 'Analog fotoğrafın dili, filmin kendisiyle başlar. Negatif ve slayt filmi, formatları, ISO-ASA-DIN ilişkisini, itme ve çekmeyi öğrenin.',
    bolumler: [
      { b: 'Film nasıl çalışır?', h: `<p>Film, plastik bir taban üzerine sürülmüş ışığa duyarlı bir emülsiyondur. Emülsiyondaki gümüş halojenür kristalleri ışık aldığında görünmez bir <b>gizli görüntü</b> oluşur. Banyo, ışık almış kristalleri metalik gümüşe çevirerek bu görüntüyü görünür kılar. Kristaller ne kadar büyükse film o kadar duyarlıdır ve o kadar iri gren verir.</p>` },
      { b: 'Film türleri', h: `<ul>
<li><b>Siyah-beyaz negatif:</b> Ilford HP5 Plus, FP4 Plus, Kodak Tri-X gibi. Evde en kolay banyo edilen türdür; geniş pozlama hoşgörüsü vardır.</li>
<li><b>Renkli negatif:</b> Kodak Portra, Gold, Fujifilm gibi. <b>C-41</b> sürecinde banyo edilir; turuncu bir taban rengi taşır. Fazla pozlamaya karşı çok hoşgörülüdür.</li>
<li><b>Renkli slayt (diapozitif):</b> Kodak Ektachrome, Fujifilm Velvia, Provia gibi. <b>E-6</b> sürecinde doğrudan pozitif görüntü verir. Renkleri canlı, kontrastı yüksek, hoşgörüsü ise çok dardır; yarım durak hata görünür.</li>
<li><b>Kromojenik siyah-beyaz:</b> C-41 sürecinde banyo edilen siyah-beyaz film; renkli laboratuvarda işlenebilir.</li>
</ul>
<p><b>Çapraz işlem</b> (cross processing), slayt filmi C-41'de banyo etmektir: Doygun, kaymış renkler ve yüksek kontrast verir.</p>` },
      { b: 'Formatlar', h: `<ul>
<li><b>35 mm (135):</b> 36×24 mm'lik kareler, genellikle 24 ya da 36 pozluk. Dijital “tam kare” adını buradan alır.</li>
<li><b>Orta format (120):</b> Arka kâğıtlı rulo film. Makineye göre 6×4,5 cm'de 15–16, 6×6 cm'de 12, 6×7 cm'de 10 kare verir. Büyük negatif, ince ton geçişleri ve az gren demektir.</li>
<li><b>Büyük format (4×5 inç ve üstü):</b> Tek tek levha filmler. Körüklü makinelerle perspektif ve odak düzlemi üzerinde tam kontrol sağlar.</li>
<li><b>Yarım kare:</b> 35 mm filme iki kat kare (18×24 mm) sığdırır.</li>
</ul>` },
      { b: 'ISO, ASA ve DIN', h: `<p>Eski filmlerde ve ışık ölçerlerde iki ayrı ölçek görürsünüz. <b>ASA</b> aritmetiktir (100, 200, 400; iki kat değer bir durak demektir) ve bugünkü ISO sayısıyla aynıdır. <b>DIN</b> logaritmiktir; her 3 derece bir duraktır (21°, 24°, 27°). ISO bu yüzden bazen ikisi birlikte yazılır: <b>ISO 400/27°</b>.</p>
<p>Fotoğrafçılar bir filmi, kutusundaki değerden farklı bir <b>pozlama indeksiyle</b> (EI) de çekebilir.</p>` },
      { b: 'İtme ve çekme', h: `<p><b>İtme</b> (push): Filmi olduğundan daha duyarlıymış gibi pozlayıp (örneğin 400'lük filmi 1600'de) banyo süresini uzatarak telafi etmektir. Karanlıkta çekmeyi sağlar; kontrastı ve greni artırır, gölgelerde ayrıntı yine de kaybolur.</p>
<p><b>Çekme</b> (pull): Filmi daha az duyarlıymış gibi pozlayıp banyoyu kısaltmaktır. Kontrastı düşürür, çok sert ışıkta ayrıntıyı korur.</p>
<p>İtilen ya da çekilen bir rulonun bütün karelerinin aynı değerle çekilmesi gerekir, çünkü bütün rulo aynı sürede banyo edilir.</p>` }
    ],
    terimler: ['emulsiyon', 'gizli-goruntu', 'gren', 'c-41', 'e-6', 'slayt', 'capraz-islem', 'format-120', 'asa', 'din', 'pozlama-indeksi', 'itme', 'cekme']
  },
  {
    slug: 'film-banyosu', kategori: 'analog', sure: 3,
    baslik: 'Kendi filmini banyo etmek',
    ozet: 'Çektiğin rulonun karelerini ilk kez kendi ellerinle görmek. Sandığından çok daha kolay ve hiç unutmayacağın bir an.',
    bolumler: [
      { b: 'O an', h: `<p>Tankın kapağını açıp spirali sudan çıkardığın an, haftalar önce bastığın deklanşörün karşılığını ilk kez görürsün. Işığa tuttuğun şeritte kareler tek tek belirir. Telefon ekranında hiç yaşamadığın bir heyecandır bu.</p>
<p>Laboratuvara verdiğin film sana bir zarf içinde döner. Kendin banyo ettiğinde ise sürecin her anı senindir.</p>` },
      { b: 'Sanıldığı kadar zor değil', h: `<p>Siyah-beyaz film banyosu, bir mutfak tarifinden daha kısa. Karanlıkta yapman gereken tek şey filmi spirale sarmak; geri kalanı ışıkta, bir tank ve birkaç şişeyle yapılır. Kimya bilmene, pahalı bir düzene sahip olmana gerek yok.</p>
<p>İlk rulon herkes için biraz heyecanlıdır ama yalnız değilsin: EFOT'ta her banyo bir eğitmen eşliğinde yapılır.</p>` },
      { b: 'İlk rulonu birlikte banyo edelim', h: `<p>Elinde çekilmiş bir siyah-beyaz rulo varsa getir; yoksa bir sonraki çekim gezisinde birlikte doldururuz. Malzeme ve alan topluluğun, eğitmen her banyoda yanında. Sana kalan tek şey merak.</p>
<p>Banyo günlerini ve atölyeleri <a href="#/etkinlikler">Etkinlikler</a> sayfasından takip edebilir, sorularını <a href="#/iletisim">bize yazabilirsin</a>.</p>` }
    ],
    terimler: ['gelistirici', 'tespit-banyosu', 'spiral', 'karanlik-torba']
  },
  {
    slug: 'karanlik-oda', kategori: 'analog', sure: 3,
    baslik: 'Karanlık oda: fotoğrafın doğduğu yer',
    ozet: 'Kırmızı ışığın altında beyaz bir kâğıtta yavaş yavaş beliren bir fotoğraf. EFOT karanlık odasına davet.',
    gorsel: { src: 'images/rehber/karanlik-oda.webp', alt: 'Kırmızı güvenlik ışığı altında agrandizör, banyo küvetleri ve kurumaya asılmış baskılarla bir karanlık oda', not: 'Görsel Gemini (Nano Banana) ile üretildi.' },
    bolumler: [
      { b: 'Kırmızı ışığın altında', h: `<p>Kapıyı kapatırsın, oda kırmızı bir ışığa bürünür. Bembeyaz bir kâğıdı küvete bırakırsın ve birkaç saniye hiçbir şey olmaz. Sonra önce gölgeler, ardından yüzler, sokaklar, gökyüzü belirir. Fotoğrafın gözünün önünde doğduğu bu ana kimse alışamaz.</p>
<p>Elinde tuttuğun baskı bir dosya değildir: Gümüşten, kâğıttan, senin elinden çıkmış tek bir nesnedir.</p>` },
      { b: 'Ekrandan uzak bir saat', h: `<p>Karanlık odada bildirim yok, acele yok. Bir kareye bakar, ışığı ayarlar, bekler, yeniden denersin. Bir fotoğrafı burada basmak, ona dijitalde hiç bakmadığın kadar uzun ve dikkatle bakmak demektir. Fotoğrafı asıl burada anlamaya başlarsın.</p>` },
      { b: 'EFOT karanlık odası', h: `<p>Topluluğun kendi karanlık odasında bir Durst agrandizör, küvetler ve baskı kâğıdı seni bekliyor. Daha önce hiç girmemiş olman sorun değil; herkes bir gün ilk baskısını yaptı. Her baskı çalışmasında yanında bir eğitmen olur; baskıyı sen yaparsın, o yol gösterir.</p>
<p>Karanlık oda günlerini <a href="#/etkinlikler">Etkinlikler</a> sayfasından takip et ya da <a href="#/iletisim">bize yaz</a>. Bir negatifin varsa getir; yoksa ilk ruloyu birlikte çekelim.</p>` }
    ],
    terimler: ['karanlik-oda', 'guvenlik-isigi', 'agrandizor', 'gumus-jelatin']
  }
];

// ── Terimler sözlüğü ─────────────────────────────────────────
// { id, tr, en, tanim, konu? }
export const SOZLUK = [
  { id: 'acma-yakma', tr: 'Açma ve yakma', en: 'Dodging and burning', tanim: 'Karanlık odada baskının bir bölgesine daha az (açma) ya da daha fazla (yakma) ışık vererek o bölgeyi açmak ya da koyulaştırmak. Dijital düzenlemede aynı adla anılır.', konu: 'karanlik-oda' },
  { id: 'adobe-rgb', tr: 'Adobe RGB', en: 'Adobe RGB (1998)', tanim: 'Baskı için tasarlanmış, özellikle camgöbeği-yeşil tonlarda sRGB\'den geniş bir renk uzayı.', konu: 'renk-yonetimi' },
  { id: 'ae-l', tr: 'Pozlama kilidi', en: 'AE-L, auto exposure lock', tanim: 'Ölçülen pozlamayı sabitleyip kadrajı değiştirmenizi sağlayan düğme ya da işlev.', konu: 'isik-olcumu' },
  { id: 'af-c', tr: 'Sürekli otomatik odak', en: 'AF-C, AI Servo', tanim: 'Deklanşör basılı tutuldukça odağı sürekli güncelleyen mod; hareketli konular için.', konu: 'odaklama' },
  { id: 'af-s', tr: 'Tekli otomatik odak', en: 'AF-S, One Shot', tanim: 'Bir kez odaklanıp kilitlenen mod; duran konular için.', konu: 'odaklama' },
  { id: 'agrandizor', tr: 'Agrandizör', en: 'Enlarger', tanim: 'Negatifi baskı kâğıdına büyüterek yansıtan karanlık oda aygıtı.', konu: 'karanlik-oda' },
  { id: 'alan-derinligi', tr: 'Alan derinliği', en: 'Depth of field (DoF)', tanim: 'Fotoğrafta kabul edilebilir netlikte görünen, odak düzleminin önünde ve arkasında kalan bölge. Diyafram, uzaklık, odak uzaklığı ve sensör boyutu belirler.', konu: 'alan-derinligi' },
  { id: 'altin-oran', tr: 'Altın oran', en: 'Golden ratio', tanim: 'Yaklaşık 1:1,618 oranı. Kompozisyonda üçler kuralının daha karmaşık bir öncülü olarak kullanılır.', konu: 'kompozisyon' },
  { id: 'altin-saat', tr: 'Altın saat', en: 'Golden hour', tanim: 'Gün doğumundan sonraki ve gün batımından önceki, güneşin alçak olduğu, ışığın sıcak ve yumuşak olduğu yaklaşık bir saatlik süre.', konu: 'isik' },
  { id: 'aps-c', tr: 'APS-C', en: 'APS-C', tanim: 'Yaklaşık 23,5×15,6 mm boyutunda (Canon\'da 22,3×14,9 mm) sensör formatı; kırpma çarpanı 1,5 ya da 1,6.', konu: 'sensor' },
  { id: 'arka-dugme-odagi', tr: 'Arka düğme odağı', en: 'Back-button focus', tanim: 'Otomatik odağı deklanşörden ayırıp makinenin arkasındaki AF-ON düğmesine vermek.', konu: 'odaklama' },
  { id: 'asa', tr: 'ASA', en: 'ASA', tanim: 'Filmin duyarlılığını gösteren eski aritmetik ölçek; bugünkü ISO sayısıyla aynıdır.', konu: 'film' },
  { id: 'atmosferik-perspektif', tr: 'Atmosferik perspektif', en: 'Atmospheric perspective', tanim: 'Uzaktaki nesnelerin havadaki pus nedeniyle açık, mavimsi ve düşük kontrastlı görünmesi; derinlik duygusu yaratır.', konu: 'kompozisyon' },
  { id: 'awb', tr: 'Otomatik beyaz dengesi', en: 'AWB, auto white balance', tanim: 'Makinenin ışığın rengini kendiliğinden tahmin edip telafi etmesi.', konu: 'beyaz-dengesi' },
  { id: 'bantlasma', tr: 'Bantlaşma', en: 'Banding, posterization', tanim: 'Yumuşak bir renk ya da ton geçişinin, yetersiz bit derinliği nedeniyle görünür basamaklara bölünmesi.', konu: 'dosya-formatlari' },
  { id: 'baski-provasi', tr: 'Baskı provası', en: 'Soft proofing', tanim: 'Bir baskının belirli bir kâğıt ve yazıcıda nasıl görüneceğini ekranda ICC profiliyle taklit etmek.', konu: 'renk-yonetimi' },
  { id: 'beyaz-dengesi', tr: 'Beyaz dengesi', en: 'White balance (WB)', tanim: 'Işık kaynağının rengini telafi ederek beyazın beyaz görünmesini sağlayan ayar.', konu: 'beyaz-dengesi' },
  { id: 'bit-derinligi', tr: 'Bit derinliği', en: 'Bit depth', tanim: 'Her renk kanalında kaydedilebilen ton sayısı: 8 bit 256, 10 bit 1024, 14 bit 16 384 ton.', konu: 'dosya-formatlari' },
  { id: 'bokeh', tr: 'Bokeh', en: 'Bokeh', tanim: 'Fotoğrafın net olmayan bölgelerindeki bulanıklığın estetik niteliği. Japonca “bulanıklık” sözcüğünden.', konu: 'alan-derinligi' },
  { id: 'bolge-odaklama', tr: 'Bölge odaklaması', en: 'Zone focusing', tanim: 'Odağı önceden belirli bir uzaklığa ayarlayıp alan derinliğinin içinde kalan her şeyi beklemeden çekmek; sokak fotoğrafında yaygındır.', konu: 'alan-derinligi' },
  { id: 'bolge-sistemi', tr: 'Bölge sistemi', en: 'Zone System', tanim: 'Ansel Adams ve Fred Archer\'ın, pozlama ve banyo süresini birlikte kullanarak sahnedeki tonları baskıdaki on bir gri bölgeye yerleştirme yöntemi.', konu: 'film-banyosu' },
  { id: 'bolunmus-derece', tr: 'Bölünmüş derece baskı', en: 'Split-grade printing', tanim: 'Değişken kontrastlı kâğıdı önce yumuşak, sonra sert filtreyle ayrı ayrı pozlayarak açık tonlar ile gölgeleri bağımsız kontrol etmek.', konu: 'karanlik-oda' },
  { id: 'bracketing', tr: 'Basamaklı çekim', en: 'Bracketing', tanim: 'Aynı sahneyi farklı pozlamalarla (ör. −2, 0, +2 EV) arka arkaya çekmek.', konu: 'histogram' },
  { id: 'bulaniklik-dairesi', tr: 'Bulanıklık dairesi', en: 'Circle of confusion (CoC)', tanim: 'Net olmayan bir noktanın sensörde oluşturduğu dairenin, hâlâ nokta gibi algılanabilecek en büyük çapı; tam karede genellikle 0,03 mm.', konu: 'alan-derinligi' },
  { id: 'bulb', tr: 'B (bulb) modu', en: 'Bulb mode', tanim: 'Deklanşör basılı tutulduğu sürece perdenin açık kaldığı mod; 30 saniyeden uzun pozlamalar için.', konu: 'hareket' },
  { id: 'c-41', tr: 'C-41', en: 'C-41 process', tanim: 'Renkli negatif filmlerin 37,8 °C\'lik standart banyo süreci.', konu: 'film' },
  { id: 'canlilik', tr: 'Canlılık', en: 'Vibrance', tanim: 'Az doygun renkleri daha fazla, zaten doygun renkleri ve ten tonlarını daha az etkileyen doygunluk ayarı.', konu: 'duzenleme' },
  { id: 'capraz-islem', tr: 'Çapraz işlem', en: 'Cross processing', tanim: 'Bir filmi kendi süreci yerine başka bir süreçte banyo etmek; çoğunlukla slayt filmi C-41\'de.', konu: 'film' },
  { id: 'cekme', tr: 'Çekme', en: 'Pull processing', tanim: 'Filmi daha düşük bir duyarlılıkta pozlayıp banyo süresini kısaltmak; kontrastı düşürür.', konu: 'film' },
  { id: 'cerceve-icinde-cerceve', tr: 'Çerçeve içinde çerçeve', en: 'Frame within a frame', tanim: 'Kapı, pencere, kemer gibi ögelerle konuyu kadraj içinde ikinci kez çerçevelemek.', konu: 'kompozisyon' },
  { id: 'cto-ctb', tr: 'CTO / CTB jelatini', en: 'Color temperature orange / blue gel', tanim: 'Flaşın ya da lambanın rengini sıcağa (CTO) ya da soğuğa (CTB) çeviren renkli filtre.', konu: 'beyaz-dengesi' },
  { id: 'din', tr: 'DIN', en: 'DIN', tanim: 'Film duyarlılığının logaritmik Alman ölçeği; her 3 derece bir duraktır (ISO 100 = 21°).', konu: 'film' },
  { id: 'display-p3', tr: 'Display P3', en: 'Display P3', tanim: 'Apple cihazlarında ve birçok yeni ekranda kullanılan, sRGB\'den geniş renk uzayı.', konu: 'renk-yonetimi' },
  { id: 'distorsiyon', tr: 'Distorsiyon', en: 'Distortion', tanim: 'Düz çizgilerin objektif nedeniyle bükülmesi: fıçı ya da iğne yastığı biçiminde.', konu: 'lensler' },
  { id: 'diyafram', tr: 'Diyafram', en: 'Aperture', tanim: 'Objektifin içindeki ayarlanabilir açıklık; ışık miktarını ve alan derinliğini belirler.', konu: 'pozlama-ucgeni' },
  { id: 'dng', tr: 'DNG', en: 'Digital Negative', tanim: 'Adobe\'nin herkese açık, belgelenmiş RAW dosya biçimi.', konu: 'dosya-formatlari' },
  { id: 'dodge-burn', tr: 'Dodge & burn', en: 'Dodge and burn', tanim: 'Fotoğrafın belirli bölgelerini açma ve koyulaştırma; karanlık odadan dijitale geçmiş bir teknik.', konu: 'duzenleme' },
  { id: 'dolgu-flasi', tr: 'Dolgu flaşı', en: 'Fill flash', tanim: 'Gün ışığında gölgeleri hafifçe açmak için ortam ışığından düşük güçte patlatılan flaş.', konu: 'flas' },
  { id: 'durak', tr: 'Durak', en: 'Stop', tanim: 'Işığın iki katına çıkması ya da yarıya inmesi. Diyafram, enstantane ve ISO\'nun ortak birimi.', konu: 'pozlama-ucgeni' },
  { id: 'durdurma-banyosu', tr: 'Durdurma banyosu', en: 'Stop bath', tanim: 'Geliştiricinin etkisini hemen durduran, tespit banyosunun ömrünü uzatan asidik banyo.', konu: 'film-banyosu' },
  { id: 'e-6', tr: 'E-6', en: 'E-6 process', tanim: 'Renkli slayt (diapozitif) filmlerin standart banyo süreci; doğrudan pozitif görüntü verir.', konu: 'film' },
  { id: 'egriler', tr: 'Eğriler', en: 'Curves', tanim: 'Her tonun çıkış parlaklığını bir eğri üzerinde ayrı ayrı belirleyen düzenleme aracı.', konu: 'duzenleme' },
  { id: 'emulsiyon', tr: 'Emülsiyon', en: 'Emulsion', tanim: 'Film ya da kâğıt üzerindeki, gümüş halojenür kristalleri içeren ışığa duyarlı jelatin tabakası.', konu: 'film' },
  { id: 'enstantane', tr: 'Enstantane', en: 'Shutter speed', tanim: 'Sensörün ya da filmin ışığa açık kaldığı süre; hareketin nasıl kaydedileceğini belirler.', konu: 'pozlama-ucgeni' },
  { id: 'esdeger-odak', tr: 'Eşdeğer odak uzaklığı', en: 'Equivalent focal length', tanim: 'Bir objektifin küçük sensörde verdiği görüş açısının, tam karede hangi odak uzaklığına denk geldiği.', konu: 'sensor' },
  { id: 'ettr', tr: 'Sağa pozlama', en: 'ETTR, expose to the right', tanim: 'Histogramı patlatmadan olabildiğince sağa yaslayarak gölgelerdeki gürültüyü azaltma tekniği.', konu: 'histogram' },
  { id: 'f-sayisi', tr: 'f sayısı', en: 'f-number, f-stop', tanim: 'Odak uzaklığının diyafram açıklığının çapına oranı. Sayı küçüldükçe açıklık büyür.', konu: 'pozlama-ucgeni' },
  { id: 'fb-kagit', tr: 'FB (lifli) kâğıt', en: 'Fibre-based paper', tanim: 'Klasik, ağır, derin siyahlı baskı kâğıdı; uzun yıkama ister, arşiv ve sergi için tercih edilir.', konu: 'karanlik-oda' },
  { id: 'figur-zemin', tr: 'Figür ve zemin', en: 'Figure and ground', tanim: 'Konunun arka plandan ton ya da renk farkıyla ayrışması.', konu: 'kompozisyon' },
  { id: 'flare', tr: 'Parlama', en: 'Lens flare', tanim: 'Güçlü ışığın objektif içinde yansıyarak kontrastı düşürmesi ve hayalet lekeler oluşturması.', konu: 'isik' },
  { id: 'focus-peaking', tr: 'Odak tepe noktası', en: 'Focus peaking', tanim: 'Manuel odakta net kenarları ekranda renkli olarak işaretleyen yardımcı.', konu: 'odaklama' },
  { id: 'format-120', tr: '120 film', en: '120 film', tanim: 'Arka kâğıtlı orta format rulo film; 6×4,5, 6×6, 6×7 cm gibi karelerle çekilir.', konu: 'film' },
  { id: 'gamut', tr: 'Gamut', en: 'Gamut', tanim: 'Bir renk uzayının, ekranın ya da yazıcının gösterebildiği renklerin bütünü.', konu: 'renk-yonetimi' },
  { id: 'gelen-isik', tr: 'Gelen ışık ölçümü', en: 'Incident light metering', tanim: 'Konudan yansıyan değil, konuya düşen ışığı ölçmek; konunun renginden etkilenmez.', konu: 'isik-olcumu' },
  { id: 'gelistirici', tr: 'Geliştirici', en: 'Developer', tanim: 'Işık almış gümüş halojenür kristallerini metalik gümüşe çevirerek gizli görüntüyü görünür kılan kimyasal.', konu: 'film-banyosu' },
  { id: 'gizli-goruntu', tr: 'Gizli görüntü', en: 'Latent image', tanim: 'Pozlanmış ama henüz banyo edilmemiş filmdeki görünmez görüntü.', konu: 'film' },
  { id: 'gorus-acisi', tr: 'Görüş açısı', en: 'Angle of view', tanim: 'Objektifin kaydettiği sahnenin açısal genişliği; odak uzaklığı ve sensör boyutuna bağlıdır.', konu: 'lensler' },
  { id: 'goz-algilama', tr: 'Göz algılama', en: 'Eye detection AF', tanim: 'Makinenin insan ya da hayvan gözünü tanıyıp odağı otomatik olarak göze kurması.', konu: 'odaklama' },
  { id: 'gren', tr: 'Gren', en: 'Grain', tanim: 'Filmdeki gümüş kristallerinin görünür dokusu. Dijitaldeki karşılığı gürültüdür.', konu: 'film' },
  { id: 'gri-kart', tr: 'Gri kart', en: 'Grey card', tanim: 'Işığın %18\'ini yansıtan, ölçüm ve beyaz dengesi için kullanılan nötr gri kart.', konu: 'isik-olcumu' },
  { id: 'guvenlik-isigi', tr: 'Güvenlik ışığı', en: 'Safelight', tanim: 'Baskı kâğıdının duyarlı olmadığı kırmızı ya da amber karanlık oda ışığı. Film için güvenli değildir.', konu: 'karanlik-oda' },
  { id: 'gumus-jelatin', tr: 'Gümüş jelatin baskı', en: 'Silver gelatin print', tanim: 'Gümüş halojenür içeren jelatin emülsiyonlu kâğıda yapılan klasik siyah-beyaz baskı.', konu: 'karanlik-oda' },
  { id: 'gunesli-16', tr: 'Güneşli 16 kuralı', en: 'Sunny 16 rule', tanim: 'Güneşli havada f/16\'da enstantanenin ISO değerinin tersi olduğunu söyleyen ölçersiz pozlama kuralı.', konu: 'pozlama-ucgeni' },
  { id: 'hdr', tr: 'HDR', en: 'High dynamic range', tanim: 'Farklı pozlamalarla çekilmiş kareleri birleştirerek tek karenin sığdıramadığı ton aralığını göstermek.', konu: 'histogram' },
  { id: 'heif', tr: 'HEIF / HEIC', en: 'High Efficiency Image File Format', tanim: 'Genellikle 10 bitlik, JPEG\'den daha küçük ve düzenlemeye daha dayanıklı yeni nesil görüntü biçimi.', konu: 'dosya-formatlari' },
  { id: 'hiperfokal', tr: 'Hiperfokal mesafe', en: 'Hyperfocal distance', tanim: 'Odaklanıldığında net alanın sonsuza uzandığı en yakın uzaklık. H ≈ f² / (N × c).', konu: 'alan-derinligi' },
  { id: 'histogram', tr: 'Histogram', en: 'Histogram', tanim: 'Karedeki piksellerin parlaklığa göre dağılımını gösteren grafik.', konu: 'histogram' },
  { id: 'hsl', tr: 'HSL', en: 'Hue, Saturation, Luminance', tanim: 'Tek tek renklerin tonunu, doygunluğunu ve parlaklığını ayarlayan düzenleme paneli.', konu: 'duzenleme' },
  { id: 'hss', tr: 'Yüksek hızlı senkron', en: 'HSS, high-speed sync', tanim: 'Flaşı darbeler dizisine çevirerek senkron hızının üstündeki enstantanelerde kullanmayı sağlayan mod.', konu: 'flas' },
  { id: 'ibis', tr: 'Gövde içi sabitleme', en: 'IBIS, in-body image stabilization', tanim: 'Sensörü hareket ettirerek el titremesini dengeleyen sistem; objektif içindekine OIS denir.', konu: 'hareket' },
  { id: 'icc-profili', tr: 'ICC profili', en: 'ICC profile', tanim: 'Bir ekranın, yazıcının ya da kâğıdın renkleri nasıl gösterdiğini tanımlayan dosya.', konu: 'renk-yonetimi' },
  { id: 'ikinci-perde', tr: 'İkinci perde senkronu', en: 'Rear-curtain sync', tanim: 'Flaşın pozlamanın sonunda patlaması; hareket izi konunun arkasında kalır.', konu: 'flas' },
  { id: 'iso', tr: 'ISO', en: 'ISO', tanim: 'Sensör sinyalinin yükseltilme miktarı ya da filmin duyarlılığı. Yükseldikçe gürültü ve gren artar.', konu: 'pozlama-ucgeni' },
  { id: 'islatma-maddesi', tr: 'Islatma maddesi', en: 'Wetting agent', tanim: 'Son yıkama suyuna eklenen, filmin lekesiz ve eşit kurumasını sağlayan madde.', konu: 'film-banyosu' },
  { id: 'itme', tr: 'İtme', en: 'Push processing', tanim: 'Filmi daha yüksek bir duyarlılıkta pozlayıp banyo süresini uzatmak; kontrastı ve greni artırır.', konu: 'film' },
  { id: 'jpeg', tr: 'JPEG', en: 'JPEG', tanim: 'Makinede işlenmiş, 8 bitlik, kayıplı sıkıştırılmış evrensel görüntü biçimi.', konu: 'dosya-formatlari' },
  { id: 'kalibrasyon', tr: 'Ekran kalibrasyonu', en: 'Monitor calibration', tanim: 'Bir kolorimetreyle ekranın beyaz noktasını, parlaklığını ve renklerini ölçüp profil oluşturmak.', konu: 'renk-yonetimi' },
  { id: 'karanlik-oda', tr: 'Karanlık oda', en: 'Darkroom', tanim: 'Film ve baskının ışıktan korunarak işlendiği oda.', konu: 'karanlik-oda' },
  { id: 'karanlik-torba', tr: 'Karanlık torba', en: 'Changing bag', tanim: 'Filmi aydınlık bir yerde spirale sarmak için kullanılan, ışık geçirmez kollu torba.', konu: 'film-banyosu' },
  { id: 'karisik-isik', tr: 'Karışık ışık', en: 'Mixed lighting', tanim: 'Farklı renk sıcaklığındaki ışık kaynaklarının aynı sahneyi aydınlatması.', konu: 'beyaz-dengesi' },
  { id: 'kelvin', tr: 'Kelvin (K)', en: 'Kelvin', tanim: 'Işığın renk sıcaklığının birimi. Düşük değer sıcak (turuncu), yüksek değer soğuk (mavi) ışıktır.', konu: 'beyaz-dengesi' },
  { id: 'keskinlestirme', tr: 'Keskinleştirme', en: 'Sharpening', tanim: 'Kenarlardaki kontrastı artırarak görüntünün daha net algılanmasını sağlayan işlem; çıktı boyutuna göre en son yapılır.', konu: 'duzenleme' },
  { id: 'kilavuz-sayi', tr: 'Kılavuz sayı', en: 'Guide number (GN)', tanim: 'Flaşın gücü: uzaklık × f sayısı, genellikle ISO 100\'de.', konu: 'flas' },
  { id: 'kirinim', tr: 'Kırınım', en: 'Diffraction', tanim: 'Çok dar diyaframlarda ışığın açıklığın kenarında saparak bütün kareyi hafifçe yumuşatması.', konu: 'pozlama-ucgeni' },
  { id: 'kirpma-carpani', tr: 'Kırpma çarpanı', en: 'Crop factor', tanim: 'Tam karenin köşegeninin sensörün köşegenine oranı; APS-C\'de 1,5–1,6, Mikro Dört Üçte\'de 2.', konu: 'sensor' },
  { id: 'kontak-baski', tr: 'Kontak baskı', en: 'Contact sheet', tanim: 'Negatif şeritlerinin kâğıda doğrudan bastırılarak birebir boyutta basılması.', konu: 'karanlik-oda' },
  { id: 'kontr-jur', tr: 'Kontr-jur', en: 'Backlight, contre-jour', tanim: 'Işık kaynağının konunun arkasında olduğu, silüet ve kontur ışığı üreten aydınlatma.', konu: 'isik' },
  { id: 'kontrast', tr: 'Kontrast', en: 'Contrast', tanim: 'Açık ve koyu tonlar arasındaki farkın büyüklüğü.', konu: 'histogram' },
  { id: 'kromatik-sapma', tr: 'Kromatik sapma', en: 'Chromatic aberration', tanim: 'Farklı renklerin aynı noktaya odaklanamaması nedeniyle kontrastlı kenarlarda oluşan renk saçağı.', konu: 'lensler' },
  { id: 'makro', tr: 'Makro', en: 'Macro', tanim: 'Konuyu sensörde gerçek boyutunda ya da daha büyük (1:1 ve üstü) kaydeden yakın çekim.', konu: 'lensler' },
  { id: 'manuel-odak', tr: 'Manuel odak', en: 'Manual focus (MF)', tanim: 'Odak halkasını elle çevirerek odaklanmak.', konu: 'odaklama' },
  { id: 'maske', tr: 'Maske', en: 'Mask', tanim: 'Bir düzenlemenin fotoğrafın yalnızca belirli bölgesine uygulanmasını sağlayan seçim.', konu: 'duzenleme' },
  { id: 'matris-olcum', tr: 'Değerlendirmeli ölçüm', en: 'Matrix / evaluative metering', tanim: 'Kareyi çok sayıda bölgeye ayırıp birlikte değerlendiren ölçüm modu.', konu: 'isik-olcumu' },
  { id: 'mavi-saat', tr: 'Mavi saat', en: 'Blue hour', tanim: 'Güneş ufkun hemen altındayken gökyüzünün derin maviye döndüğü kısa süre.', konu: 'isik' },
  { id: 'merkez-agirlikli', tr: 'Merkez ağırlıklı ölçüm', en: 'Centre-weighted metering', tanim: 'Bütün kareyi ölçüp merkeze daha fazla ağırlık veren ölçüm modu.', konu: 'isik-olcumu' },
  { id: 'mft', tr: 'Mikro Dört Üçte', en: 'Micro Four Thirds (MFT)', tanim: '17,3×13 mm\'lik sensör formatı; kırpma çarpanı 2.', konu: 'sensor' },
  { id: 'multigrade', tr: 'Değişken kontrastlı kâğıt', en: 'Variable contrast / multigrade paper', tanim: 'Filtre rengine göre 00\'dan 5\'e kadar farklı kontrast derecesi veren baskı kâğıdı.', konu: 'karanlik-oda' },
  { id: 'nd-filtre', tr: 'ND filtre', en: 'Neutral density filter', tanim: 'Rengi değiştirmeden ışığı azaltan filtre; uzun pozlama ve gün ışığında geniş diyafram için.', konu: 'hareket' },
  { id: 'negatif-alan', tr: 'Negatif alan', en: 'Negative space', tanim: 'Kadrajda konunun çevresinde bırakılan boş alan.', konu: 'kompozisyon' },
  { id: 'netlik', tr: 'Netlik (clarity)', en: 'Clarity', tanim: 'Orta ton kontrastını artıran düzenleme ayarı.', konu: 'duzenleme' },
  { id: 'nokta-olcum', tr: 'Nokta ölçüm', en: 'Spot metering', tanim: 'Karenin yalnızca %1–5\'lik küçük bir bölümünü ölçen mod.', konu: 'isik-olcumu' },
  { id: 'odak-istifleme', tr: 'Odak istifleme', en: 'Focus stacking', tanim: 'Farklı uzaklıklara odaklanmış kareleri birleştirerek alan derinliğini artırma.', konu: 'odaklama' },
  { id: 'odak-uzakligi', tr: 'Odak uzaklığı', en: 'Focal length', tanim: 'Objektif sonsuza odaklıyken optik merkezinden sensöre olan uzaklık (mm); görüş açısını belirler.', konu: 'lensler' },
  { id: 'onculu-cizgi', tr: 'Öncü çizgiler', en: 'Leading lines', tanim: 'Gözü konuya ya da kadrajın derinliğine taşıyan çizgisel ögeler.', konu: 'kompozisyon' },
  { id: 'orta-format', tr: 'Orta format', en: 'Medium format', tanim: 'Tam kareden büyük film ya da sensör formatı.', konu: 'sensor' },
  { id: 'orta-gri', tr: 'Orta gri', en: 'Middle grey (18%)', tanim: 'Işığın yaklaşık %18\'ini yansıtan ton; ışık ölçerlerin her şeyi göstermeye çalıştığı referans.', konu: 'isik-olcumu' },
  { id: 'panning', tr: 'Kaydırma', en: 'Panning', tanim: 'Hareketli konuyu makineyle izleyerek görece uzun enstantaneyle çekmek; konu net, arka plan akar.', konu: 'hareket' },
  { id: 'parasoley', tr: 'Parasoley', en: 'Lens hood', tanim: 'Objektifin önüne takılan, yan ışığı keserek parlamayı azaltan siper.', konu: 'lensler' },
  { id: 'patlama', tr: 'Patlama', en: 'Clipping, blown highlights', tanim: 'Tonların saf beyaza (ya da saf siyaha) dayanıp ayrıntının kaybolması.', konu: 'histogram' },
  { id: 'perspektif', tr: 'Perspektif', en: 'Perspective', tanim: 'Nesnelerin uzaklığa göre görünen boyut ilişkisi; yalnızca kameranın konuma uzaklığı belirler.', konu: 'lensler' },
  { id: 'piksel', tr: 'Piksel', en: 'Pixel', tanim: 'Dijital görüntünün en küçük ögesi. Sensördeki karşılığı fotosittir.', konu: 'sensor' },
  { id: 'png', tr: 'PNG', en: 'PNG', tanim: 'Kayıpsız, saydamlık destekli görüntü biçimi; grafikler için.', konu: 'dosya-formatlari' },
  { id: 'pozlama-degeri', tr: 'Pozlama değeri', en: 'Exposure value (EV)', tanim: 'Diyafram ve enstantane birleşimini tek sayıyla ifade eden ölçü; her EV bir duraktır.', konu: 'pozlama-ucgeni' },
  { id: 'pozlama-indeksi', tr: 'Pozlama indeksi', en: 'Exposure index (EI)', tanim: 'Bir filmin, kutusundaki ISO\'dan farklı olarak çekildiği duyarlılık değeri.', konu: 'film' },
  { id: 'pozlama-telafisi', tr: 'Pozlama telafisi', en: 'Exposure compensation', tanim: 'Otomatik modlarda makinenin ölçtüğü pozlamayı ±EV ile kaydırmak.', konu: 'pozlama-ucgeni' },
  { id: 'raw', tr: 'RAW', en: 'Raw file', tanim: 'Sensör verisini işlenmemiş olarak, genellikle 12–14 bit saklayan dosya; “dijital negatif”.', konu: 'dosya-formatlari' },
  { id: 'rc-kagit', tr: 'RC (reçine kaplı) kâğıt', en: 'Resin-coated paper', tanim: 'Kimyasalı emmeyen, hızlı işlenen ve düz kuruyan baskı kâğıdı.', konu: 'karanlik-oda' },
  { id: 'reflektor', tr: 'Reflektör', en: 'Reflector', tanim: 'Işığı gölgelere geri yansıtan beyaz, gümüş ya da altın yüzey.', konu: 'isik' },
  { id: 'rembrandt-isigi', tr: 'Rembrandt ışığı', en: 'Rembrandt lighting', tanim: 'Gölge tarafındaki yanakta küçük bir ışık üçgeni bırakan klasik portre ışığı.', konu: 'isik' },
  { id: 'renk-tonu', tr: 'Renk tonu (tint)', en: 'Tint', tanim: 'Beyaz dengesinin yeşil-macenta ekseni.', konu: 'beyaz-dengesi' },
  { id: 'renk-uzayi', tr: 'Renk uzayı', en: 'Colour space', tanim: 'Dosyadaki sayıların hangi gerçek renklere karşılık geldiğini tanımlayan sistem.', konu: 'renk-yonetimi' },
  { id: 'seri-cekim', tr: 'Seri çekim', en: 'Burst mode', tanim: 'Deklanşör basılı tutuldukça saniyede birçok kare çeken mod.', konu: 'hareket' },
  { id: 'sabit-objektif', tr: 'Sabit odaklı objektif', en: 'Prime lens', tanim: 'Tek bir odak uzaklığına sahip objektif.', konu: 'lensler' },
  { id: 'sektirme', tr: 'Sektirme', en: 'Bounce flash', tanim: 'Flaşı tavana ya da duvara yöneltip yansıyan ışıkla yumuşak aydınlatma elde etmek.', konu: 'flas' },
  { id: 'senkron-hizi', tr: 'Senkron hızı', en: 'Flash sync speed', tanim: 'Deklanşör perdelerinin aynı anda tamamen açık olduğu en kısa enstantane; çoğu makinede 1/160–1/250 sn.', konu: 'flas' },
  { id: 'sert-isik', tr: 'Sert ışık', en: 'Hard light', tanim: 'Konuya göre küçük bir kaynaktan gelen, keskin gölgeli, yüksek kontrastlı ışık.', konu: 'isik' },
  { id: 'sikistirma', tr: 'Sıkıştırma', en: 'Compression', tanim: 'Dosya boyutunu küçültme. Kayıplı sıkıştırma bilgi atar, kayıpsız sıkıştırma atmaz.', konu: 'dosya-formatlari' },
  { id: 'simetri', tr: 'Simetri', en: 'Symmetry', tanim: 'Kadrajın iki yarısının birbirini yansıtması; merkezî kompozisyonla güçlü bir düzen duygusu verir.', konu: 'kompozisyon' },
  { id: 'slayt', tr: 'Slayt (diapozitif) film', en: 'Slide / reversal film', tanim: 'Banyodan sonra doğrudan pozitif görüntü veren film; dar pozlama hoşgörüsü vardır.', konu: 'film' },
  { id: 'softbox', tr: 'Softbox', en: 'Softbox', tanim: 'Işık kaynağını büyütüp yumuşatan, önü difüzörlü kutu biçimli biçimlendirici.', konu: 'flas' },
  { id: 'spiral', tr: 'Spiral', en: 'Developing reel', tanim: 'Filmin banyo tankında sarıldığı, kimyasalın her yere eşit ulaşmasını sağlayan makara.', konu: 'film-banyosu' },
  { id: 'srgb', tr: 'sRGB', en: 'sRGB', tanim: 'Web, telefon ve çoğu ekranın standart renk uzayı.', konu: 'renk-yonetimi' },
  { id: 'tam-kare', tr: 'Tam kare', en: 'Full frame', tanim: '36×24 mm\'lik, 35 mm film karesiyle aynı boyuttaki sensör formatı.', konu: 'sensor' },
  { id: 'ters-kare', tr: 'Ters kare kanunu', en: 'Inverse square law', tanim: 'Işığın kaynağa uzaklığın karesiyle azalması: iki kat uzaklık, dörtte bir ışık.', konu: 'isik' },
  { id: 'tespit-banyosu', tr: 'Tespit banyosu', en: 'Fixer', tanim: 'Işık almamış gümüş halojenürü çözerek film ya da kâğıdı ışığa duyarsız hale getiren banyo.', konu: 'film-banyosu' },
  { id: 'test-seridi', tr: 'Test şeridi', en: 'Test strip', tanim: 'Baskı süresini bulmak için kâğıt şeridini adım adım farklı sürelerle pozlamak.', konu: 'karanlik-oda' },
  { id: 'tiff', tr: 'TIFF', en: 'TIFF', tanim: 'Kayıpsız, 8 ya da 16 bitlik, baskı ve arşiv için kullanılan büyük görüntü biçimi.', konu: 'dosya-formatlari' },
  { id: 'tonlama', tr: 'Tonlama', en: 'Toning', tanim: 'Selenyum, sepya gibi kimyasallarla baskının rengini değiştirmek ve dayanıklılığını artırmak.', konu: 'karanlik-oda' },
  { id: 'tripod', tr: 'Tripod', en: 'Tripod', tanim: 'Makineyi uzun pozlamalarda sabit tutan üç ayaklı sehpa.', konu: 'hareket' },
  { id: 'ttl', tr: 'TTL', en: 'Through the lens', tanim: 'Işığın objektiften geçerek ölçülmesi; flaşta ön flaşla otomatik güç ayarı.', konu: 'flas' },
  { id: 'ucler-kurali', tr: 'Üçler kuralı', en: 'Rule of thirds', tanim: 'Kadrajı 3×3 ızgaraya bölüp konuyu kesişim noktalarına yerleştirme ilkesi.', konu: 'kompozisyon' },
  { id: 'uzun-pozlama', tr: 'Uzun pozlama', en: 'Long exposure', tanim: 'Saniyeler ya da dakikalar süren, hareketi iz olarak kaydeden pozlama.', konu: 'hareket' },
  { id: 'vinyet', tr: 'Vinyet', en: 'Vignetting', tanim: 'Görüntünün köşelerinin merkezden karanlık olması.', konu: 'lensler' },
  { id: 'vurgu-uyarisi', tr: 'Vurgu uyarısı', en: 'Highlight alert', tanim: 'Patlayan alanları önizlemede yanıp sönerek gösteren uyarı.', konu: 'histogram' },
  { id: 'webp', tr: 'WebP', en: 'WebP', tanim: 'Web için geliştirilmiş, JPEG\'den küçük, kayıplı ya da kayıpsız olabilen biçim.', konu: 'dosya-formatlari' },
  { id: 'yavas-senkron', tr: 'Yavaş senkron', en: 'Slow sync', tanim: 'Flaşla birlikte uzun enstantane kullanarak hem konuyu hem ortam ışığını kaydetmek.', konu: 'flas' },
  { id: 'yikici-olmayan', tr: 'Yıkıcı olmayan düzenleme', en: 'Non-destructive editing', tanim: 'Orijinal piksellere dokunmadan, geri alınabilir talimatlar ve katmanlarla düzenlemek.', konu: 'duzenleme' },
  { id: 'yogunluk', tr: 'Yoğunluk', en: 'Density', tanim: 'Negatifin ya da baskının bir bölgesinin ışığı ne kadar geçirmediği.', konu: 'film-banyosu' },
  { id: 'yumusak-isik', tr: 'Yumuşak ışık', en: 'Soft light', tanim: 'Konuya göre büyük bir kaynaktan gelen, yumuşak gölgeli, düşük kontrastlı ışık.', konu: 'isik' },
  { id: '500-kurali', tr: '500 kuralı', en: '500 rule', tanim: 'Yıldızları nokta olarak çekmek için en uzun enstantaneyi 500 ÷ (odak uzaklığı × kırpma çarpanı) saniye olarak veren pratik kural.', konu: 'hareket' },
  { id: 'zum', tr: 'Zum objektif', en: 'Zoom lens', tanim: 'Bir odak uzaklığı aralığını kapsayan objektif.', konu: 'lensler' },
  { id: 'dinamik-aralik', tr: 'Dinamik aralık', en: 'Dynamic range', tanim: 'Bir sensörün ya da filmin aynı karede ayrıntıyla kaydedebildiği en karanlık ve en aydınlık tonlar arasındaki fark; durakla ölçülür.', konu: 'histogram' },
  { id: 'seviyeler', tr: 'Seviyeler', en: 'Levels', tanim: 'Siyah noktası, beyaz noktası ve orta ton ayarıyla tonları yeniden dağıtan düzenleme aracı.', konu: 'duzenleme' },
  // ek terimler
  { id: 'deklansor', tr: 'Deklanşör', en: 'Shutter', tanim: 'Sensöre ya da filme ışığın ne kadar süre ulaşacağını belirleyen perde ya da elektronik düzenek; ayrıca çekim düğmesinin adı.', konu: 'pozlama-ucgeni' },
  { id: 'elektronik-deklansor', tr: 'Elektronik deklanşör', en: 'Electronic shutter', tanim: 'Sensörü satır satır okuyarak pozlamayı sessizce yapan deklanşör; hızlı harekette yamulma (rolling shutter) yapabilir.', konu: 'hareket' },
  { id: 'gurultu', tr: 'Gürültü', en: 'Noise', tanim: 'Sensör sinyalindeki rastgele parlaklık ve renk sapmaları; yüksek ISO ve az pozlamada artar.', konu: 'pozlama-ucgeni' },
  { id: 'vizor', tr: 'Vizör', en: 'Viewfinder', tanim: 'Kadrajı görmek için bakılan optik ya da elektronik pencere (OVF, EVF).', konu: 'odaklama' },
  { id: 'aynasiz', tr: 'Aynasız makine', en: 'Mirrorless camera', tanim: 'Refleks aynası olmayan, kadrajı sensörden alıp elektronik vizörde gösteren fotoğraf makinesi.', konu: 'sensor' },
  { id: 'dslr', tr: 'DSLR', en: 'Digital single-lens reflex', tanim: 'Objektiften gelen görüntüyü aynayla optik vizöre yansıtan dijital refleks makine.', konu: 'sensor' },
  { id: 'telemetre', tr: 'Telemetre (rangefinder)', en: 'Rangefinder', tanim: 'Odağı iki görüntüyü çakıştırarak ayarlayan, objektiften bağımsız vizörlü makine; Leica M bu türdendir.', konu: 'odaklama' },
  { id: 'polarize', tr: 'Polarize filtre', en: 'Circular polarizer (CPL)', tanim: 'Yansımaları azaltan, gökyüzünü koyulaştıran, renkleri doyuran döner filtre.', konu: 'isik' },
  { id: 'kademeli-nd', tr: 'Kademeli ND filtre', en: 'Graduated ND filter', tanim: 'Yarısı koyu, yarısı saydam filtre; parlak gökyüzünü karanlık ön planla dengeler.', konu: 'histogram' },
  { id: 'silüet', tr: 'Silüet', en: 'Silhouette', tanim: 'Parlak bir arka plana karşı konunun yalnızca karanlık dış hattıyla görüntülenmesi.', konu: 'isik' },
  { id: 'oran', tr: 'En-boy oranı', en: 'Aspect ratio', tanim: 'Kadrajın genişliğinin yüksekliğine oranı: 3:2, 4:3, 1:1, 16:9.', konu: 'kompozisyon' },
  { id: 'cozunurluk', tr: 'Çözünürlük', en: 'Resolution', tanim: 'Görüntüdeki piksel sayısı (megapiksel) ya da baskıda inç başına nokta sayısı (dpi/ppi).', konu: 'dosya-formatlari' },
  { id: 'dpi', tr: 'DPI / PPI', en: 'Dots / pixels per inch', tanim: 'Baskıda inç başına düşen nokta ya da piksel sayısı; kaliteli baskı için genellikle 300.', konu: 'renk-yonetimi' },
  { id: 'meta-veri', tr: 'Meta veri (EXIF)', en: 'Metadata, EXIF', tanim: 'Dosyaya kaydedilen çekim bilgileri: makine, objektif, diyafram, enstantane, ISO, tarih, konum.', konu: 'duzenleme' },
  { id: 'ufuk', tr: 'Ufuk çizgisi', en: 'Horizon line', tanim: 'Gökyüzü ile yerin birleştiği çizgi; eğik ufuk en sık fark edilen kompozisyon hatasıdır.', konu: 'kompozisyon' },
  { id: 'kontur-isik', tr: 'Kontur ışığı', en: 'Rim light', tanim: 'Konunun arkasından gelip kenarlarını parlak bir çizgiyle ayıran ışık.', konu: 'isik' },
  { id: 'ana-isik', tr: 'Ana ışık', en: 'Key light', tanim: 'Bir ışık düzenindeki baskın, yönü belirleyen kaynak. Gölgeleri açan ikinci ışığa dolgu ışığı denir.', konu: 'isik' },
  { id: 'negatif', tr: 'Negatif', en: 'Negative', tanim: 'Tonların ters kaydedildiği banyo edilmiş film; açık yerler koyu, koyu yerler açıktır.', konu: 'film' },
  { id: 'kontrast-filtresi', tr: 'Renk filtresi (siyah-beyaz için)', en: 'Contrast filter', tanim: 'Siyah-beyaz çekimde sarı, turuncu, kırmızı filtrelerle gökyüzünü koyulaştırıp tonları ayırmak.', konu: 'film' },
  { id: 'agirlik', tr: 'Görsel ağırlık', en: 'Visual weight', tanim: 'Bir ögenin büyüklüğü, parlaklığı, rengi ve konumu nedeniyle dikkati ne kadar çektiği.', konu: 'kompozisyon' }
].sort((a, b) => a.tr.localeCompare(b.tr, 'tr'));
