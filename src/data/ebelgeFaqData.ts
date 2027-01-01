export type EbelgeFaqCategoryId = 'e-fatura' | 'e-irsaliye' | 'e-smm' | 'e-mustahsil';

export interface RichFaqItem {
  id: string;
  category: EbelgeFaqCategoryId;
  categoryLabel: string;
  question: string;
  answer: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export const EBELGE_FAQ_ITEMS: RichFaqItem[] = [
  // ─── e-FATURA & e-ARŞİV ─────────────────────────────────────────────
  {
    id: 'faq-efatura-nasil-alinir',
    category: 'e-fatura',
    categoryLabel: 'e-Fatura ve e-Arşiv',
    question: 'e-Fatura Nasıl Alınır? Adım Adım e-Fatura Başvuru Rehberi Nedir?',
    answer:
      'Elektronik fatura uygulamasına geçmek için 3 temel adım izlenir: (1) Limited ve anonim şirketler Kamu SM üzerinden Mali Mühür, şahıs firmaları ise geçerli bir e-İmza temin eder. (2) Mali mühür veya e-imza bilgisayara takılıyken GİB e-Belge Portal Başvuru sayfasından e-Fatura Elektronik Başvuru Formu doldurulup imzalanır. (3) GİB Portal, Özel Entegratör veya Doğrudan Entegrasyon yöntemlerinden işletmeye en uygun model seçilir.',
    paragraphs: [
      'Dijital dönüşümün en önemli parçalarından biri olan e-Fatura sistemi, işletmelerin faturalama süreçlerini hızlandırırken maliyetleri minimuma indirir. Başvuru sürecinde şu 3 temel adım tamamlanır:',
    ],
    bullets: [
      '1. Dijital Kimlik Doğrulama: Limited ve anonim şirketler (tüzel kişiler) TÜBİTAK Kamu SM üzerinden Mali Mühür almak zorundadır. Şahıs firmaları (gerçek kişiler) geçerli bir e-İmza ile sisteme giriş yapabilir.',
      '2. GİB e-Belge Başvurusu: Mali mühür veya e-imza sürücüleri kurulu durumdayken GİB e-Belge Portal Başvuru sayfasına girilerek VKN/TCKN, adres ve yetkili bilgileri doldurulup dijital imza ile onaylanır.',
      '3. En Uygun Yöntemi Seçin: Aşağıdaki tabloda GİB Portal, Özel Entegratör ve Doğrudan Entegrasyon modellerini karşılaştırabilirsiniz.',
    ],
    table: {
      headers: ['e-Fatura Kullanım Yöntemi', 'Kimler İçin İdeal?', 'Öne Çıkan Özellikleri'],
      rows: [
        [
          'GİB Portal',
          'Ayda yalnızca birkaç adet fatura kesen, bütçesi kısıtlı küçük işletmeler.',
          'Tamamen ücretsizdir ancak faturaları 10 yıl saklama yükümlülüğü size aittir; sistem geriye dönük arşivleme yapmaz.',
        ],
        [
          'Özel Entegratör',
          'Fatura trafiği yoğun olan, e-ticaret yapan ve muhasebe entegrasyonu isteyenler.',
          'Ücretlidir (Kontör usulü). Faturalarınızı bulutta 10 yıl güvenle saklar, otomatik şablonlar ve kolay arayüz sunar.',
        ],
        [
          'Doğrudan Entegrasyon',
          'Kendi bilgi işlem (IT) altyapısına ve çok yüksek fatura hacmine sahip dev şirketler.',
          'Firmanın kendi ERP sistemini doğrudan GİB sunucularına bağlamasını gerektirir, kurulum maliyeti yüksektir.',
        ],
      ],
    },
  },
  {
    id: 'faq-efatura-2027-zorunluluk',
    category: 'e-fatura',
    categoryLabel: 'e-Fatura ve e-Arşiv',
    question: "e-Fatura Kimler İçin Zorunlu? 2027'de e-Fatura ve e-Arşiv Fatura Zorunluluğu Nedir?",
    answer:
      '2026 yılı brüt satış hasılatı 3 milyon TL ve üzeri olan firmalar ile internet üzerinden satış, ilan, reklam, gayrimenkul ve motorlu taşıt alım-satım/kiralama faaliyetlerinde 500 bin TL ve üzeri hasılata ulaşan mükellefler 1 Temmuz 2027 tarihi itibarıyla e-Fatura ve e-Arşiv Faturaya geçiş yapmak zorundadır.',
    paragraphs: [
      '2027 yılında e-Fatura ve e-Arşiv Fatura uygulamasına geçiş kuralları mükelleflerin faaliyet alanına ve brüt satış hasılatına göre belirleniyor. 2025 ve müteakip hesap dönemlerinde brüt satış hasılatı 3 milyon TL ve üzerinde olan mükelleflerin e-Fatura uygulamasına geçmesi gerekiyor.',
      '2026 yılı brüt satış hasılatı 3 milyon TL ve üzeri olan firmalar ile aşağıdaki özel sektör gruplarında 500 bin TL ve üzeri hasılata ulaşan işletmeler 1 Temmuz 2027 itibarıyla e-Fatura ve e-Arşiv Faturaya geçmek zorundadır:',
    ],
    bullets: [
      'İnternet üzerinden mal veya hizmet satışı yapan mükellefler (500 bin TL sınırı)',
      'İnternet ortamında ilan yayınlayanlar ve reklam hizmeti verenler (500 bin TL sınırı)',
      'Gayrimenkul alım, satım ve kiralama faaliyetinde bulunanlar (500 bin TL sınırı)',
      'Motorlu taşıt alım, satım ve kiralama faaliyetinde bulunanlar (500 bin TL sınırı)',
    ],
  },
  {
    id: 'faq-efatura-3000-earsiv-fark',
    category: 'e-fatura',
    categoryLabel: 'e-Fatura ve e-Arşiv',
    question:
      "2027'de 3.000 TL e-Arşiv Sınırı Kalkıyor mu? e-Fatura ile e-Arşiv Fatura Arasındaki Fark Nedir?",
    answer:
      'Evet. 589 Sıra No.lu VUK Genel Tebliği uyarınca basit usul ve işletme hesabı esasına göre defter tutan mükellefler için 2026 sonuna kadar geçerli olan 3.000 TL sınırı 1 Ocak 2027 itibarıyla kalkmakta ve tutara bakılmaksızın e-Arşiv Fatura düzenlenmesi gerekmektedir. e-Fatura kayıtlı e-Fatura mükellefleri arasında, e-Arşiv Fatura ise e-Fatura kullanıcısı olmayan alıcılara düzenlenir.',
    paragraphs: [
      'Basit usul ve işletme hesabı esasına göre defter tutan mükellefler için 2026 boyunca belirli şartlarda 3.000 TL’ye kadar kağıt fatura düzenlenebilmesine imkan tanınırken, 589 Sıra No.lu Vergi Usul Kanunu Genel Tebliği ile 1 Ocak 2027 itibarıyla bu sınır sona eriyor ve fatura tutarına bakılmaksızın e-Arşiv Fatura düzenlenmesi gerekiyor.',
      '“2027’de bütün faturalar e-Arşiv olacak” ifadesi doğru değildir. e-Fatura kullanıcısı olan bir mükellef, e-Fatura kullanıcısı olan alıcıya e-Fatura; e-Fatura kullanıcısı olmayan kişi veya işletmelere ise e-Arşiv Fatura düzenler.',
    ],
    bullets: [
      'Brüt satış hasılatınızı ve faaliyet alanınızın 500 bin TL özel sınır kapsamında olup olmadığını kontrol edin.',
      'e-Fatura zorunluluğu geçiş tarihinizi ve e-Arşiv Fatura yükümlülüğünüzü ayrı değerlendirin.',
      '1 Ocak 2027’de sona eren 3.000 TL kağıt fatura sınırına hazırlıklı olun.',
      'TALLSOFT e-Fatura ve e-Arşiv Fatura çözümleri ile tüm süreçlerinizi tek platformdan mevzuata uygun yönetin.',
    ],
  },
  {
    id: 'faq-efatura-nasil-gecilir',
    category: 'e-fatura',
    categoryLabel: 'e-Fatura ve e-Arşiv',
    question: "e-Faturaya Nasıl Geçilir ve e-Fatura'ya Geçmek Zorunlu mu?",
    answer:
      'e-Fatura zorunluluğu mükellefin faaliyet alanı, cirosu ve mevzuat kriterlerine göre belirlenir; zorunluluk kapsamında olmayan işletmeler de isteğe bağlı geçebilir. TALLSOFT ile 3 adımda (başvuru oluşturma, firma/kullanıcı tanımlamalarının yapılması ve aktivasyon sonrası e-Fatura kullanımına başlama) hızlıca geçiş yapabilirsiniz.',
    paragraphs: [
      'e-Fatura başvurusu, GİB tarafından belirlenen başvuru ve aktivasyon süreçlerinin tamamlanmasıyla gerçekleştirilir. Zorunluluk kapsamında olmayan işletmeler de isteğe bağlı olarak e-Fatura sistemine geçebilir.',
      'TALLSOFT, işletmelerin e-Fatura geçiş sürecinde ihtiyaç duyduğu yazılım altyapısını sunarak süreci 3 kolay adımda tamamlamanızı sağlar:',
    ],
    bullets: [
      '1. Başvurunuzu oluşturun: TALLSOFT e-Fatura başvurunuzu hızlıca başlatın.',
      '2. Gerekli tanımlamalarınızı tamamlayın: İşletmenize ait gerekli bilgiler ve kullanıcı tanımlamaları gerçekleştirilir.',
      '3. e-Fatura kullanımına başlayın: Başvuru ve aktivasyon işlemlerinin tamamlanmasının ardından faturalarınızı elektronik ortamda oluşturmaya ve göndermeye başlayabilirsiniz.',
    ],
  },
  {
    id: 'faq-efatura-entegrator-degisikligi',
    category: 'e-fatura',
    categoryLabel: 'e-Fatura ve e-Arşiv',
    question:
      'e-Fatura Entegratör Değişikliği Nasıl Yapılır, Nelere Dikkat Edilmeli ve Eski Faturalar Ne Olur?',
    answer:
      'İşletmeler mevcut özel entegratörlerini değiştirebilir. Geçişte süreçlerin kesintiye uğramaması, ERP/muhasebe uyumluluğu ve mevcut e-Fatura/e-Arşiv arşivine erişim önceden kontrol edilmelidir. Yasal saklama yükümlülüğü kapsamında eski entegratördeki geçmiş kayıtların erişilebilirliği mutlaka teyit edilmelidir.',
    paragraphs: [
      'e-Fatura entegratör değişikliği, e-Fatura ve e-Arşiv süreçlerinin mevcut özel entegratörden farklı bir özel entegratör üzerinden yürütülmeye başlanmasıdır. Geçiş öncesinde mevcut entegratördeki geçmiş fatura ve kayıtların nasıl saklanacağı ve erişileceği mutlaka kontrol edilmelidir.',
    ],
    bullets: [
      'Mevcut muhasebe veya ERP sistemiyle entegrasyon uyumluluğu',
      'e-Fatura ve e-Arşiv süreçlerinin kesintisiz devam etmesi',
      'Geçmiş e-Belge kayıtlarına kesintisiz erişim ve yasal arşiv muhafazası',
      'Kontör ve kullanım ücretleri, kullanıcı ve yetkilendirme seçenekleri',
      'Teknik destek, müşteri hizmetleri ve API/entegrasyon ihtiyaçları',
    ],
  },
  {
    id: 'faq-efatura-ozel-entegrator-fiyat',
    category: 'e-fatura',
    categoryLabel: 'e-Fatura ve e-Arşiv',
    question: 'e-Fatura Özel Entegratörü Nedir ve Özel Entegratör Fiyatları Neye Göre Değişir?',
    answer:
      'Özel entegratör, işletmelerin elektronik belge süreçlerini GİB sistemleriyle entegre çalışan altyapılar üzerinden yönetmesini sağlayan yetkili hizmet sağlayıcısıdır. Fiyatlar kontör paketleri, gönderim ve saklama hizmetleri, kullanıcı sayısı ve ek entegrasyon özelliklerine göre belirlenir.',
    paragraphs: [
      'Bir e-Fatura özel entegratörü seçerken yalnızca fiyatı değil; sistemin güvenilirliği, entegrasyon imkanları, 7/24 teknik destek hizmetleri, belge kapasitesi, kullanım kolaylığı ve mevcut muhasebe veya ERP altyapısıyla uyumluluğu da değerlendirilmelidir.',
      'TALLSOFT e-Fatura çözümü; kurulum, güncelleme, entegrasyon ve eğitim gibi ek maliyetlere katlanmadan taahhütsüz kullanım ve kesintisiz destek avantajı sunar.',
    ],
  },

  // ─── e-İRSALİYE ─────────────────────────────────────────────────────
  {
    id: 'faq-eirsaliye-nedir-avantajlar',
    category: 'e-irsaliye',
    categoryLabel: 'e-İrsaliye',
    question: 'e-İrsaliye Nedir? Hukuki Geçerliliği ve İşletmelere Sağladığı Avantajlar Nelerdir?',
    answer:
      'e-İrsaliye, kâğıt sevk irsaliyesi ile aynı hukuki geçerliliğe sahip, GİB standartlarına uygun elektronik sevkiyat belgesidir. Taşıma sırasında araçta kâğıt çıktı bulundurma zorunluluğu yoktur; denetimlerde mobil ekran veya karekod üzerinden gösterilmesi yeterlidir.',
    paragraphs: [
      'TALLSOFT e-İrsaliye, sevk irsaliyelerinizi tamamen elektronik ortamda oluşturmanıza, yönetmenize ve alıcıya saniyeler içinde iletmenize olanak tanır. Kâğıt irsaliye ile aralarında hukuki açıdan hiçbir fark yoktur.',
      'Sevkiyat sırasında araçta e-İrsaliyenin kâğıt çıktısının bulunması zorunlu değildir; maliye denetimlerinde tablet, telefon veya karekod üzerinden gösterilmesi yeterlidir (isteğe bağlı olarak kâğıt çıktı da taşınabilir).',
    ],
    bullets: [
      'Hızlı ve Kolay Gönderim & Anlık Mutabakat: Hatalı ürün, ret, kabul veya iade durumlarında alıcıyla saniyeler içinde mutabakat sağlanır.',
      'Kayıp ve Yeniden Gönderim Maliyetlerini Ortadan Kaldırır: Kâğıt, baskı, kargo, saklama ve iş gücü maliyetlerinden önemli ölçüde tasarruf edilir.',
      'Kolay Bilgi Erişimi & ERP Entegrasyonu: Araç plakası, sürücü kimliği, alıcı firma ve ürün detaylarına tek ekrandan ulaşılır; ERP ve muhasebe sistemleriyle entegre çalışır.',
      'TALLSOFT Ayrıcalıkları: Excel toplu yükleme ve yazdırma, mobil kullanım, çoklu kullanıcı yetkilendirme, WhatsApp/e-posta ile gönderim ve 7/24 ücretsiz destek.',
    ],
  },
  {
    id: 'faq-eirsaliye-2026-2027-zorunluluk',
    category: 'e-irsaliye',
    categoryLabel: 'e-İrsaliye',
    question:
      '2026 ve 2027 Yıllarında e-İrsaliye Kimler İçin Zorunlu? Ciro Sınırları ve Zorunlu Sektörler Nelerdir?',
    answer:
      'e-Fatura kayıtlı olup 2025 yılı cirosu 10 milyon TL ve üzeri olan mükellefler 1 Temmuz 2026’da; 2026 yılı brüt satış hasılatı 10 milyon TL ve üzeri olan mükellefler ise 1 Temmuz 2027’de e-İrsaliyeye geçmek zorundadır. İDİS kapsamında 1 milyon TL sınırı ile demir-çelik, EPDK, ÖTV, maden, şeker, GTS ve HKS sektörlerinde özel zorunluluklar bulunur.',
    paragraphs: [
      'e-İrsaliye zorunluluğu brüt satış hasılatı, e-Fatura mükellefiyeti ve özel sektör kriterlerine göre belirlenir. 2025 cirosu 10 milyon TL ve üzeri olan e-Fatura mükellefleri 1 Temmuz 2026’da; 2026 hesap dönemi brüt satış hasılatı 10 milyon TL ve üzeri olan e-Fatura mükellefleri ise en geç 1 Temmuz 2027 tarihine kadar e-İrsaliye uygulamasına geçmek zorundadır.',
      'Ayrıca İDİS kapsamına giren ve brüt satış hasılatı 1 milyon TL ve üzeri olan mükellefler ile ciro şartı aranmaksızın aşağıdaki sektörlerde faaliyet gösteren işletmeler e-İrsaliye kullanmak zorundadır:',
    ],
    bullets: [
      'Demir ve Çelik Sektörü (GTİP 72 ve 73 imalat, ithalat veya ihracatı — e-Fatura kayıtlı olmasalar bile, basit usul hariç)',
      'EPDK Lisans Sahipleri (Petrol, LPG ve Doğal Gaz Piyasası Kanunu kapsamındaki lisans sahipleri)',
      'ÖTV Kanunu (I) sayılı (akaryakıt, madeni yağlar) ve (III) sayılı (alkol, tütün) liste kapsamındaki firmalar',
      'Madencilik faaliyetleri (ruhsat sahipleri ve üreticiler) ve Şeker Kanunu kapsamındaki şeker üreticileri',
      'Gübre Takip Sistemi (GTS) ve Hal Kayıt Sistemi (HKS) kapsamındaki tüccar, komisyoncu ve aracılar',
    ],
  },
  {
    id: 'faq-eirsaliye-idis',
    category: 'e-irsaliye',
    categoryLabel: 'e-İrsaliye',
    question: 'İDİS (İnşaat Demiri İzleme Sistemi) Kapsamında e-İrsaliye Düzenlerken Nelere Dikkat Edilmelidir?',
    answer:
      '509 Sıra No.lu VUK Genel Tebliği uyarınca İDİS kapsamına giren ve 2024 ve müteakip dönemlerde brüt satış hasılatı 1 milyon TL ve üzeri olan mükellefler e-İrsaliyeye geçmek zorundadır. İDİS irsaliyelerinde "e-İrsaliye İDİS" senaryosu seçilmeli, SE- ile başlayan 10 karakterli Sevkiyat Numarası ve her kalem için Etiket Numarası eksiksiz girilmelidir.',
    paragraphs: [
      'Darphane ve Damga Matbaası Genel Müdürlüğü tarafından hayata geçirilen İDİS kapsamında yapılacak inşaat demiri teslimlerinde şu üç teknik kural zorunludur:',
    ],
    bullets: [
      'Özel Belge Senaryosu: Standart taslaklar yerine doğrudan "e-İrsaliye İDİS" senaryosu seçilmelidir.',
      'Sevkiyat Numarası (Zorunlu): Darphane bildirimiyle üretilen SE- kodlu 10 karakterli benzersiz Sevkiyat Numarası genel bilgi alanına hatasız işlenmelidir.',
      'Etiket Numarası: Sevk edilen inşaat demiri bağlarındaki Etiket Numarası bilgileri ürün satırlarına tek tek eklenmelidir; bu veriler girilmeden GİB onayı mümkün değildir.',
    ],
  },
  {
    id: 'faq-eirsaliye-efatura-birlikte-ceza',
    category: 'e-irsaliye',
    categoryLabel: 'e-İrsaliye',
    question:
      'e-İrsaliye Almak İçin e-Fatura Zorunlu mu? İsteğe Bağlı Geçiş ve Uymamanın Cezası Nedir?',
    answer:
      'Evet, GİB mevzuatına göre e-İrsaliye sistemine geçebilmek için öncelikle e-Fatura kullanıcısı olmak zorunludur. Cirosu 10 milyon TL altında kalan e-Fatura kullanıcıları gönüllü olarak e-İrsaliyeye geçebilir. Zorunlu olduğu halde geçmeyen veya kağıt irsaliye düzenleyen firmalara VUK uyarınca her belge başına özel usulsüzlük cezası uygulanır.',
    paragraphs: [
      'Halihazırda e-Fatura kullanıcısıysanız e-İrsaliye modülünü sonradan ekleyebilirsiniz; yeni geçiş yapacaksanız e-Fatura ve e-İrsaliyeyi birlikte almak kurulum kolaylığı ve maliyet avantajı sağlar.',
    ],
    bullets: [
      'Tek Tıkla Dönüştürme: Kestiğiniz e-Faturayı saniyeler içinde e-İrsaliyeye veya irsaliye verilerini otomatik faturaya dönüştürebilirsiniz.',
      'Hata Payının Azalması: Ürün miktarları, alıcı ve vergi bilgileri iki belgede otomatik eşleşir.',
      'İsteğe Bağlı Geçiş: e-Fatura kullanan ancak cirosu 10 milyon TL altında kalan işletmeler diledikleri an gönüllü olarak e-İrsaliyeye geçebilir.',
      'Cezai Yaptırım: Zorunlu geçiş tarihine uymayan veya kâğıt sevk irsaliyesi kesen işletmelere VUK kapsamında her belge için özel usulsüzlük cezası kesilir.',
    ],
  },

  // ─── e-SMM ──────────────────────────────────────────────────────────
  {
    id: 'faq-esmm-nedir-nasil-calisir',
    category: 'e-smm',
    categoryLabel: 'e-SMM',
    question: 'e-SMM (Elektronik Serbest Meslek Makbuzu) Nedir, Nasıl Çalışır ve Nasıl Kullanılır?',
    answer:
      'e-SMM, serbest meslek erbaplarının mesleki tahsilatları için düzenledikleri serbest meslek makbuzunun GİB standartlarındaki dijital halidir ve VUK’a göre fatura hükmündedir. Sisteme giriş yapılıp müşteri, hizmet ve brüt tutar girildiğinde stopaj (%20) ve KDV (%20) otomatik hesaplanır; e-İmza veya Mali Mühür ile imzalanarak GİB’e raporlanır ve müşteriye e-posta/SMS ile iletilir.',
    paragraphs: [
      'TALLSOFT e-Serbest Meslek Makbuzu, mesleki faaliyetlerinize ait makbuzları bilgisayar, tablet veya cep telefonundan dakikalar içinde düzenlemenizi, güvenli bulut altyapısında arşivlemenizi ve GİB’e otomatik raporlamanızı sağlar.',
    ],
    bullets: [
      '1. Sisteme Giriş: TALLSOFT e-SMM veya GİB paneline kullanıcı bilgilerinizle giriş yapılır.',
      '2. Makbuz Bilgileri Doldurulur: Müşteri bilgileri (unvan/ad-soyad, vergi dairesi, VKN/TCKN, adres), hizmet detayı ve brüt ücret girilir; sistem Stopaj (%20) ve KDV (%20) tutarlarını otomatik hesaplar.',
      '3. Dijital İmzalama: Bilgisayara takılı e-İmza (şahıslar) veya Mali Mühür (şirketler) ile makbuz onaylanır.',
      '4. GİB Raporlama ve Numaralandırma: Belge arka planda GİB’e raporlanır; değiştirilemez karekod, barkod ve benzersiz e-SMM numarası üretilir.',
      '5. Müşteriye Anında Gönderim & Dijital Arşivleme: Müşterinin e-Fatura/e-SMM mükellefi olması gerekmeden makbuz e-posta veya SMS ile iletilir ve yasal süre boyunca güvenle saklanır.',
    ],
  },
  {
    id: 'faq-esmm-kagit-fark',
    category: 'e-smm',
    categoryLabel: 'e-SMM',
    question: 'Kağıt Serbest Meslek Makbuzu ile e-SMM Arasındaki Farklar Nelerdir?',
    answer:
      'e-SMM ile kağıt serbest meslek makbuzu arasında hukuki ve mali açıdan hiçbir fark yoktur; her iki belge de aynı yasal geçerliliğe sahiptir. Fark yalnızca düzenleme, hesaplama, gönderim, arşivleme ve imza yöntemindedir.',
    paragraphs: [
      'e-SMM; matbaa baskı, koçan, dosyalama ve kargo masraflarını ortadan kaldırır, stopaj ve KDV hesaplamalarını hatasız yapar ve belgeleri dijital bulut sisteminde güvenle saklar.',
    ],
    table: {
      headers: ['Özellik', 'Kağıt Serbest Meslek Makbuzu', 'e-SMM (Elektronik Makbuz)'],
      rows: [
        [
          'Format',
          'Matbaadan basılan koçan üzerine elle yazılır.',
          'Bilgisayar veya telefondan dijital olarak doldurulur.',
        ],
        [
          'Hesaplama',
          'KDV ve stopaj tutarları elle hesaplanır (hata riski yüksektir).',
          'Sistem tarafından otomatik hesaplanır (hata riski yoktur).',
        ],
        [
          'Gönderim',
          'Müşteriye elden verilir ya da kargo/kurye ile gönderilir.',
          'Müşteriye e-posta veya SMS ile anında iletilir.',
        ],
        [
          'Arşivleme',
          'Klasörlerde, fiziki depolarda 5 yıl saklanmak zorundadır.',
          'Dijital bulut sistemlerinde güvenle arşivlenir.',
        ],
        ['İmza Tipi', 'Islak imza kullanılır.', 'e-İmza veya Mali Mühür kullanılır.'],
      ],
    },
  },
  {
    id: 'faq-esmm-zorunlu-mu-kimler',
    category: 'e-smm',
    categoryLabel: 'e-SMM',
    question: 'e-SMM Zorunlu mu? Kimler Kullanmak Zorunda ve Yeni İşe Başlayanlar Ne Zaman Geçmeli?',
    answer:
      'Evet, vergiden muaf olmayan tüm serbest meslek erbapları için kazanç veya ciroya bakılmaksızın e-SMM kullanmak yasal zorunluluktur (1 Haziran 2020’den itibaren). Yeni işe başlayan serbest meslek erbapları ise işe başladıkları ayı izleyen üçüncü ayın sonuna kadar e-SMM uygulamasına dahil olmak zorundadır (örneğin 15 Nisan’da başlayan bir avukat Temmuz sonuna kadar geçmelidir).',
    paragraphs: [
      '509 Sıra No.lu VUK Genel Tebliği uyarınca mevcut faaliyetine devam eden tüm serbest meslek erbapları için 1 Haziran 2020’den bu yana eski tip kağıt koçan kullanımı geçersizdir. 1 Şubat 2020’den itibaren yeni faaliyete başlayanlar, işe başladıkları ayı izleyen üçüncü ayın sonuna kadar e-SMM sistemine geçmek zorundadır.',
    ],
    bullets: [
      'Avukatlar, Noterler ve Arabulucular',
      'Serbest Muhasebeci Mali Müşavirler (SMMM) ve YMM’ler',
      'Doktorlar, Diş Hekimleri, Veteriner Hekimler ve Klinikler',
      'Mimar, Mühendis ve Teknik Danışmanlar',
      'Sanatçılar, Yazarlar, Yönetmenler, Bağımsız Rehberler ve Yazılımcılar',
    ],
  },
  {
    id: 'faq-esmm-cezalari',
    category: 'e-smm',
    categoryLabel: 'e-SMM',
    question: 'e-SMM Cezaları Nelerdir? e-SMM Düzenlememenin Cezası Var mı?',
    answer:
      'e-SMM yükümlülüklerine uyulmaması, belgenin elektronik ortamda veya süresinde düzenlenmemesi, eksik/hatalı bilgi içermesi ya da gerçek işlemi yansıtmaması durumlarında Vergi Usul Kanunu (VUK) kapsamında özel usulsüzlük ve diğer vergi cezaları uygulanır.',
    paragraphs: [
      'Ceza tutarları kanuni düzenlemeler doğrultusunda dönemsel olarak güncellendiğinden güncel tutarın ilgili yıl mevzuatına göre kontrol edilmesi gerekir. Cezaya neden olabilecek başlıca durumlar şunlardır:',
    ],
    bullets: [
      'e-SMM düzenleme zorunluluğuna uyulmaması',
      'Düzenlenmesi gereken e-SMM’nin elektronik ortamda düzenlenmemesi',
      'e-SMM’nin süresinde düzenlenmemesi',
      'Düzenlenen belgede mevzuata aykırı veya eksik bilgi bulunması',
      'Belgenin gerçek işlemi yansıtmaması ya da belge düzeni yükümlülüklerine aykırı hareket edilmesi',
    ],
  },

  // ─── e-MÜSTAHSİL ────────────────────────────────────────────────────
  {
    id: 'faq-emustahsil-nedir-zorunluluk',
    category: 'e-mustahsil',
    categoryLabel: 'e-Müstahsil',
    question:
      'e-Müstahsil Makbuzu (e-MM) Nedir? Kimler İçin Zorunludur ve Kimlere Kesilir?',
    answer:
      'e-Müstahsil Makbuzu (e-MM), defter tutan tüccar ve işletmelerin vergi mükellefi olmayan çiftçilerden satın aldıkları tarımsal veya hayvansal ürünler karşılığında elektronik ortamda düzenledikleri ve kâğıt müstahsil makbuzuyla aynı hukuki geçerliliğe sahip belgedir. e-Fatura kullanıp çiftçiden alım yapan tüm işletmeler ile Hal Kayıt Sistemine (HKS) bildirim yapan komisyoncu ve tüccarlar için zorunludur.',
    paragraphs: [
      '509 Sıra No.lu VUK Genel Tebliği uyarınca HKS’ye tabi komisyoncu ve tüccarlar için 1 Ocak 2020’de, e-Fatura mükellefi olup vergisiz çiftçiden ürün alan diğer işletmeler için 1 Temmuz 2020’de e-MM zorunluluğu başlamıştır.',
    ],
    bullets: [
      'Kimlere Kesilir? Defter tutmayan, esnaf muaflığından yararlanan ve tarımsal/hayvansal ürünleri bizzat üreten çiftçilere kesilir. (Gerçek usulde vergi mükellefi çiftçiye e-MM kesilemez; çiftçi fatura/e-Fatura keser.)',
      'Kim Keser? Vergisiz çiftçiden alım yapan 1. ve 2. sınıf tüccarlar, fabrikalar, HKS komisyoncu/tüccarları, gıda toptancıları, kooperatifler ve defter tutan tarım işletmeleri.',
      'Başvuru Yöntemleri: Tüzel kişiler Mali Mühür, şahıs şirketleri e-İmza ile GİB Portal, Özel Entegratör (önerilen en pratik yol — TALLSOFT ile uzaktan dakikalar içinde) veya Doğrudan Entegrasyon üzerinden geçiş yapabilir.',
    ],
  },
  {
    id: 'faq-emustahsil-fark-ceza',
    category: 'e-mustahsil',
    categoryLabel: 'e-Müstahsil',
    question:
      'Müstahsil Makbuzu ile e-Müstahsil Makbuzu Arasındaki Farklar ve Kesmemenin Cezası Nedir?',
    answer:
      'İki belge hukuken aynı geçerliliğe sahiptir; ancak e-MM kesintileri otomatik hesaplar, gün içinde GİB’e raporlar, 10 yıl bulutta saklar ve SMS onay koduyla dijital doğrulama imkanı sunar. Zorunlu olduğu halde e-MM kesmemek veya kâğıt koçan kesmek VUK 353 ve 588 Sıra No.lu Tebliğ uyarınca belge hiç düzenlenmemiş sayılarak özel usulsüzlük cezasına tabidir.',
    paragraphs: [
      '213 sayılı VUK 353. maddesi ve 2026 yılı VUK 588 Sıra No.lu Genel Tebliği uyarınca e-MM uygulamasına geçmek zorunda olduğu halde teknik aksaklık gerekçesiyle kâğıt koçan üzerinden müstahsil makbuzu düzenleyen işletmelerin belgeleri hiç düzenlenmemiş sayılır ve özel usulsüzlük cezası uygulanır.',
    ],
    table: {
      headers: [
        'Özellik / Kriter',
        'Geleneksel Müstahsil Makbuzu',
        'e-Müstahsil Makbuzu (e-MM)',
      ],
      rows: [
        [
          'Düzenlenme Ortamı',
          'Matbaadan veya noterden alınan kâğıt koçan üzerine elle yazılır.',
          'Bilgisayar, tablet veya cep telefonundan saniyeler içinde dijital oluşturulur.',
        ],
        [
          'GİB’e Raporlama',
          'Anlık raporlama yoktur, bilgiler beyanname dönemlerinde toplu iletilir.',
          'Düzenlenen belgeler gün içerisinde otomatik olarak GİB’e raporlanır.',
        ],
        [
          'Hata Riski',
          'Stopaj, fon ve Bağ-Kur kesintileri elle hesaplandığı için hata riski yüksektir.',
          'Tüm kesintiler, vergiler ve net tutar sistem tarafından otomatik hesaplanır.',
        ],
        [
          'Arşivleme ve Saklama',
          'Fiziksel klasörlerde kaybolma, yırtılma ve yangın riskine açık saklanır.',
          'Güvenli bulut sunucularında 10 yıl boyunca dijital olarak arşivlenir.',
        ],
        [
          'Doğrulama ve İmza',
          'Her iki tarafın da kâğıt nüsha üzerine ıslak imza atması zorunludur.',
          'Islak imza yerine çiftçinin cep telefonuna gönderilen SMS onay kodu ile de doğrulanabilir.',
        ],
      ],
    },
  },
];
