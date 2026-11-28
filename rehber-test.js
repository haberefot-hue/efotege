// Rehber konularının sonundaki mini testler: her konu için üç soru.
// s: soru, c: seçenekler, d: doğru seçeneğin sırası (0'dan), a: doğru cevaptan sonra gösterilen kısa açıklama
// Film banyosu ve karanlık oda konularında test yok; o konular okuru karanlık odaya davet eder.
export const TESTLER = {
  'pozlama-ucgeni': [
    { s: 'f/4\'ten f/5,6\'ya geçtiniz. Sensöre ulaşan ışık ne olur?', c: ['İki katına çıkar', 'Yarıya iner', 'Değişmez'], d: 1, a: 'f sayısı büyüdükçe açıklık küçülür. f/4 ile f/5,6 arası tam bir duraktır; ışık yarıya iner.' },
    { s: '1/250 sn, f/8, ISO 100 doğru pozlamayı veriyor. Diyaframı f/5,6\'ya açtınız; aynı pozlama için enstantane ne olmalı?', c: ['1/125 sn', '1/500 sn', '1/250 sn'], d: 1, a: 'Diyafram bir durak açılınca bir durak fazla ışık girer; dengelemek için enstantaneyi bir durak kısaltırsınız.' },
    { s: 'ISO\'yu 100\'den 400\'e çıkarmak kaç durak demektir?', c: ['Bir durak', 'İki durak', 'Dört durak'], d: 1, a: 'Her iki katı bir duraktır: 100 → 200 → 400, yani iki durak.' }
  ],
  'isik-olcumu': [
    { s: 'Karlı bir manzarayı makinenin ölçtüğü gibi çekerseniz kar nasıl çıkar?', c: ['Bembeyaz', 'Grimsi, koyu', 'Mavi'], d: 1, a: 'Işık ölçer sahneyi orta gri sanar. Beyaz karı griye çeker; bu yüzden karda +1 ya da +2 durak pozlama telafisi gerekir.' },
    { s: 'Arkası parlak bir pencere olan bir yüzü doğru pozlamak için en uygun ölçüm modu hangisi?', c: ['Matris (değerlendirmeli)', 'Spot', 'Ortalama'], d: 1, a: 'Spot ölçüm yalnızca küçük bir alana bakar; yüzü ölçüp parlak arka planı hesaba katmaz.' },
    { s: '“Güneşli 16” kuralına göre açık güneşte ISO 100 film ile f/16\'da enstantane kaç olur?', c: ['1/60 sn', '1/125 sn', '1/1000 sn'], d: 1, a: 'Kural: f/16\'da enstantane, ISO değerinin tersine en yakın değerdir. ISO 100 için 1/125 sn.' }
  ],
  'histogram': [
    { s: 'Histogramın sağ kenarına yığılmış, kenara çarpmış bir tepe ne anlatır?', c: ['Gölgeler kapanmış', 'Açık tonlar patlamış', 'Renkler doymuş'], d: 1, a: 'Sağ kenar saf beyazdır. Oraya dayanan veriler ayrıntısız beyaz alanlardır.' },
    { s: 'Siyah bir kedinin siyah bir zemindeki doğru pozlanmış fotoğrafının histogramı nasıl görünür?', c: ['Ortada toplanır', 'Sola yaslanır', 'Sağa yaslanır'], d: 1, a: 'Doğru histogram sahneye göre değişir. Koyu bir sahnenin histogramı doğal olarak solda toplanır.' },
    { s: 'Sağa pozlama (ETTR) hangi durumda işe yarar?', c: ['JPEG çekerken', 'RAW çekip gürültüyü azaltmak isterken', 'Flaşla çekerken'], d: 1, a: 'RAW\'da açık tonlar daha çok veri taşır. Patlatmadan sağa pozlayıp sonra koyulaştırmak gölgelerdeki gürültüyü azaltır.' }
  ],
  'beyaz-dengesi': [
    { s: 'Akkor lamba ışığı yaklaşık kaç Kelvin\'dir?', c: ['2700–3200 K', '5500 K', '7500 K'], d: 0, a: 'Akkor lamba sıcak, turuncu bir ışıktır; 3000 K civarında. Öğle güneşi 5500 K kadardır.' },
    { s: 'Gölgede çektiğiniz fotoğraf mavimsi çıktı. Beyaz dengesi ayarını hangi yöne çevirirsiniz?', c: ['Daha düşük Kelvin', 'Daha yüksek Kelvin', 'Değiştirmem gerekmez'], d: 1, a: 'Gölge mavi gökyüzüyle aydınlanır. Makineye daha yüksek bir Kelvin söylemek görüntüyü ısıtır.' },
    { s: 'Beyaz dengesini sonradan kayıpsız değiştirebilmek için hangi formatta çekmek gerekir?', c: ['JPEG', 'RAW', 'İkisi de aynı'], d: 1, a: 'RAW\'da beyaz dengesi yalnızca bir etikettir; dosyayı bozmadan değiştirilir. JPEG\'de renkler işlenmiş olarak kaydedilir.' }
  ],
  'isik': [
    { s: 'Işığı yumuşatmanın en etkili yolu hangisi?', c: ['Işığı konudan uzaklaştırmak', 'Işık kaynağını konuya göre büyütmek', 'Işığı güçlendirmek'], d: 1, a: 'Işığın sertliğini kaynağın konuya göre büyüklüğü belirler. Büyük ve yakın bir kaynak yumuşak ışık verir.' },
    { s: 'Bir ışığı konudan iki kat uzaklaştırırsanız konuya düşen ışık ne olur?', c: ['Yarıya iner', 'Dörtte bire iner', 'Değişmez'], d: 1, a: 'Ters kare kanunu: uzaklık iki katına çıkınca ışık dörtte bire, yani iki durak düşer.' },
    { s: 'Dokuyu (taş, kumaş, ten) en çok ortaya çıkaran ışık yönü hangisi?', c: ['Önden', 'Yandan', 'Tam arkadan'], d: 1, a: 'Yan ışık her çıkıntının bir yanını aydınlatır, öbür yanında gölge bırakır; doku böyle belirginleşir.' }
  ],
  'flas': [
    { s: 'Flaşlı bir çekimde enstantane neyi kontrol eder?', c: ['Flaşın aydınlattığı konuyu', 'Ortam ışığından gelen arka planı', 'Flaşın gücünü'], d: 1, a: 'Flaş patlaması çok kısadır. Enstantane yalnızca ortam ışığının ne kadar gireceğini belirler.' },
    { s: 'Senkron hızından daha kısa bir enstantanede normal flaş kullanırsanız ne olur?', c: ['Kare daha net olur', 'Karenin bir kısmında siyah bir şerit görünür', 'Flaş patlamaz'], d: 1, a: 'Perde o hızda tamamen açık olmaz; flaş patladığında karenin bir kısmı perdenin arkasında kalır.' },
    { s: 'Kılavuz sayısı 40 olan bir flaşla ISO 100\'de f/8 kullanıyorsanız konu kaç metrede olmalı?', c: ['5 m', '8 m', '40 m'], d: 0, a: 'Uzaklık = kılavuz sayı ÷ f sayısı. 40 ÷ 8 = 5 metre.' }
  ],
  'alan-derinligi': [
    { s: 'Hangisi alan derinliğini daraltır?', c: ['Diyaframı kısmak', 'Konuya yaklaşmak', 'Daha geniş açı bir lens'], d: 1, a: 'Konuya yaklaştıkça net alan daralır. Diyaframı kısmak ve geniş açı ise alanı genişletir.' },
    { s: 'Hiperfokal mesafeye odaklandığınızda ne net olur?', c: ['Yalnızca odaklanan nokta', 'O mesafenin yarısından sonsuza kadar her şey', 'Yalnızca sonsuz'], d: 1, a: 'Hiperfokale odaklanınca net alan o mesafenin yarısından başlar ve sonsuza uzanır.' },
    { s: 'Bokeh neyi anlatır?', c: ['Netlik alanının genişliğini', 'Odak dışı alanların görünüşünü', 'Objektifin keskinliğini'], d: 1, a: 'Bokeh, flu alanların ve ışık lekelerinin nasıl göründüğüdür: yumuşak mı, halkalı mı, sert mi.' }
  ],
  'lensler': [
    { s: 'Bir portrede yüzün burnu büyük, kulakları küçük çıktı. Bunun asıl nedeni nedir?', c: ['Geniş açı lens', 'Konuya çok yakın durmak', 'Geniş diyafram'], d: 1, a: 'Perspektifi lens değil uzaklık belirler. Çok yakından çekince yakın olan burun orantısız büyür.' },
    { s: 'Tam kare bir makinede “normal” lens hangi odak uzaklığıdır?', c: ['24 mm', '50 mm', '200 mm'], d: 1, a: 'Tam karede 50 mm civarı, insan gözünün gördüğüne yakın bir açı ve perspektif verir.' },
    { s: 'Kontrastlı kenarlarda renkli saçaklar görüyorsunuz. Bu hangi kusurdur?', c: ['Vinyet', 'Renk sapması (kromatik aberasyon)', 'Distorsiyon'], d: 1, a: 'Farklı renkler farklı noktalarda odaklanınca kenarlarda mor ya da yeşil saçaklar oluşur.' }
  ],
  'odaklama': [
    { s: 'Size doğru koşan bir sporcu için hangi odak modu uygundur?', c: ['Tek seferlik (AF-S)', 'Sürekli (AF-C)', 'Manuel'], d: 1, a: 'Sürekli odak, deklanşör yarım basılıyken konuyu takip eder ve odağı günceller.' },
    { s: 'Arka düğmeyle odaklamanın (back button focus) en büyük faydası nedir?', c: ['Pili korur', 'Odak ile deklanşörü ayırır', 'Daha hızlı netler'], d: 1, a: 'Odak bir düğmeye, çekim deklanşöre bağlanır; odağı kilitleyip kadrajı rahatça değiştirebilirsiniz.' },
    { s: 'Bir portrede en çok neye odaklanılır?', c: ['Buruna', 'Makineye yakın göze', 'Kulağa'], d: 1, a: 'İzleyici önce gözlere bakar. Dar alan derinliğinde yakın göz net olmalıdır.' }
  ],
  'sensor': [
    { s: '1,5 kırpma çarpanlı bir APS-C makinede 35 mm lens hangi görüş açısını verir?', c: ['Tam karede 35 mm', 'Tam karede yaklaşık 50 mm', 'Tam karede 24 mm'], d: 1, a: '35 × 1,5 ≈ 52 mm. Kırpma çarpanı lensin değil görüş açısının değiştiğini anlatır.' },
    { s: 'Kırpılmış bir sensör lensin odak uzaklığını değiştirir mi?', c: ['Evet, uzatır', 'Hayır, yalnızca görüntünün bir kısmını alır', 'Evet, kısaltır'], d: 1, a: 'Lens aynı lenstir; küçük sensör görüntü dairesinin yalnızca ortasını kaydeder.' },
    { s: 'Aynı kadraj ve aynı diyaframda hangisi daha sığ alan derinliği verir?', c: ['Küçük sensör', 'Büyük sensör', 'İkisi aynı'], d: 1, a: 'Aynı kadraj için büyük sensörde daha uzun lens ya da daha yakın mesafe gerekir; alan derinliği daralır.' }
  ],
  'dosya-formatlari': [
    { s: 'RAW dosyası neden “dijital negatif” diye anılır?', c: ['Renkleri ters kaydettiği için', 'Sensörün ham verisini işlenmeden sakladığı için', 'Siyah-beyaz olduğu için'], d: 1, a: 'RAW, sensörün kaydettiğini olduğu gibi saklar; film negatifi gibi sonradan defalarca “basılabilir”.' },
    { s: 'JPEG\'i her kaydettiğinizde ne olur?', c: ['Hiçbir şey', 'Biraz daha kalite kaybeder', 'Dosya büyür'], d: 1, a: 'JPEG kayıplı sıkıştırır. Her yeniden kaydetmede kayıp birikir.' },
    { s: '8 bit bir kanal kaç ton ayırt edebilir?', c: ['256', '1024', '16.384'], d: 0, a: '2⁸ = 256 ton. 14 bitlik bir RAW ise kanal başına 16.384 ton saklar.' }
  ],
  'renk-yonetimi': [
    { s: 'İnternette paylaşılacak bir fotoğraf hangi renk uzayında kaydedilmeli?', c: ['sRGB', 'Adobe RGB', 'ProPhoto RGB'], d: 0, a: 'Ekranların ve tarayıcıların çoğu sRGB\'yi varsayar. Geniş uzaylar web\'de soluk görünebilir.' },
    { s: 'Ekranınızın renklerinin doğru olduğundan emin olmanın yolu nedir?', c: ['Parlaklığı sonuna kadar açmak', 'Bir kalibrasyon cihazıyla kalibre etmek', 'Gece modunu açmak'], d: 1, a: 'Kalibrasyon cihazı ekranın gerçek renklerini ölçüp bir profil oluşturur.' },
    { s: 'Baskıda ekrandakinden daha karanlık çıkan fotoğrafların en yaygın nedeni nedir?', c: ['Ekranın fazla parlak olması', 'Kâğıdın kalitesi', 'Dosyanın JPEG olması'], d: 0, a: 'Ekranlar genellikle baskıya göre çok parlaktır. Düzenleme yaparken ekran parlaklığını düşürmek gerekir.' }
  ],
  'duzenleme': [
    { s: 'Düzenlemede genellikle ilk ne yapılır?', c: ['Keskinleştirme', 'Beyaz dengesi ve pozlama', 'Gren eklemek'], d: 1, a: 'Önce temel düzeltmeler: kırpma, beyaz dengesi ve pozlama. İnce işler en sona kalır.' },
    { s: 'Tahribatsız düzenleme ne demektir?', c: ['Fotoğrafı küçültmeden kaydetmek', 'Asıl dosyayı değiştirmeden ayarları ayrı saklamak', 'Filtre kullanmamak'], d: 1, a: 'Lightroom gibi programlar ayarları ayrı saklar; her zaman asıl dosyaya geri dönebilirsiniz.' },
    { s: 'Yalnızca gökyüzünü koyulaştırmak için hangi araç kullanılır?', c: ['Genel pozlama', 'Yerel ayar (maske, degrade)', 'Doygunluk'], d: 1, a: 'Maske ya da degrade filtre, ayarı yalnızca seçilen bölgeye uygular.' }
  ],
  'kompozisyon': [
    { s: 'Üçler kuralında önemli öğeler nereye yerleştirilir?', c: ['Tam ortaya', 'Kareyi üçe bölen çizgilere ve kesişim noktalarına', 'Köşelere'], d: 1, a: 'Kareyi yatay ve dikey üçe bölen çizgiler ile kesişim noktaları, dengeli ama hareketli bir yerleşim verir.' },
    { s: 'Negatif alan ne işe yarar?', c: ['Kareyi boş göstermeye', 'Konuya nefes aldırıp onu öne çıkarmaya', 'Pozlamayı düzeltmeye'], d: 1, a: 'Konunun çevresindeki sade boşluk, gözü doğrudan konuya yönlendirir.' },
    { s: 'Bir fotoğrafa derinlik katmanın yolu hangisi?', c: ['Ön plan, orta plan ve arka planı katmanlamak', 'Her şeyi aynı uzaklıktan çekmek', 'Flaş kullanmak'], d: 0, a: 'Önde, ortada ve arkada öğeler olunca iki boyutlu kare üç boyutlu algılanır.' }
  ],
  'hareket': [
    { s: 'Koşan birini dondurmak için hangi enstantane daha uygun?', c: ['1/30 sn', '1/1000 sn', '1 sn'], d: 1, a: 'Hızlı hareketi dondurmak için kısa enstantane gerekir; 1/500 sn ve üstü güvenli bir başlangıçtır.' },
    { s: 'Kaydırma (panning) çekiminde amaç nedir?', c: ['Her şeyi net çekmek', 'Konuyu net, arka planı hareketli göstermek', 'Arka planı net, konuyu bulanık göstermek'], d: 1, a: 'Makineyi konuyla birlikte çevirirsiniz; konu nispeten net kalır, arka plan hız çizgilerine dönüşür.' },
    { s: 'Gündüz şelalede ipeksi su için 2 sn pozlamaya ihtiyacınız var ama kare patlıyor. Ne kullanırsınız?', c: ['Daha yüksek ISO', 'ND filtre', 'Flaş'], d: 1, a: 'ND filtre ışığı keser; renkleri değiştirmeden uzun pozlama yapmanıza izin verir.' }
  ],
  'film': [
    { s: 'C-41 banyosu hangi film türü içindir?', c: ['Renkli negatif', 'Renkli slayt (dia)', 'Siyah-beyaz'], d: 0, a: 'Renkli negatifler C-41, renkli slaytlar E-6 sürecinde banyo edilir.' },
    { s: '120 film bir rulodan 6×6 formatında kaç kare verir?', c: ['12', '24', '36'], d: 0, a: '6×6 formatta 12, 6×4,5\'te 15–16, 6×7\'de 10 kare çıkar.' },
    { s: 'ISO 400 filmi 1600\'de çekip banyoyu uzatmaya ne denir?', c: ['Çekme', 'İtme', 'Çapraz işlem'], d: 1, a: 'Filmi olduğundan duyarlıymış gibi pozlayıp banyoyu uzatmaya itme denir; kontrast ve gren artar.' }
  ]
};
