import { ArrowLeft, ArrowRight, FileText, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { COMPANY_INFO } from '../data/tallsoftData';

export type PolicyPageType =
  | 'kvkk'
  | 'gizlilik'
  | 'iade'
  | 'kargo'
  | 'entegre-yonetim'
  | 'veri-imha'
  | 'cerez'
  | 'firsat-esitligi';

interface PolicyPageProps {
  policyType: PolicyPageType;
  onBackHome: () => void;
  onSelectPolicy: (policy: PolicyPageType) => void;
  onNavigateContact: () => void;
}

interface PolicySection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
  afterBullets?: string[];
}

interface PolicyDocument {
  id: PolicyPageType;
  navLabel: string;
  kicker: string;
  title: string;
  subtitle: string;
  updatedLabel: string;
  sections: PolicySection[];
}

const POLICY_DOCUMENTS: Record<PolicyPageType, PolicyDocument> = {
  kvkk: {
    id: 'kvkk',
    navLabel: 'KVKK',
    kicker: 'Müşteri İlişkileri · 6698 Sayılı Kanun',
    title: 'Kişisel Verilerin Korunmasına İlişkin Bilgilendirme',
    subtitle:
      'ABDURRAHMAN ŞİMŞEK olarak kişisel verilerinizin 6698 sayılı Kişisel Verilerin Korunması Kanunu’na (“Kanun”) uygun olarak işlenerek, muhafaza edilmesine büyük önem veriyoruz.',
    updatedLabel: 'Veri Sorumlusu: ABDURRAHMAN ŞİMŞEK',
    sections: [
      {
        title: 'Kişisel Verilerin Korunmasına İlişkin Bilgilendirme;',
        paragraphs: [
          'ABDURRAHMAN ŞİMŞEK olarak kişisel verilerinizin 6698 sayılı Kişisel Verilerin Korunması Kanunu’na (“Kanun”) uygun olarak işlenerek, muhafaza edilmesine büyük önem veriyoruz. Müşterilerimizi kişisel verileri toplama, işleme, aktarma amacımız ve yöntemlerimiz ve buna bağlı olarak sizlerin Kanun’dan kaynaklanan haklarınızla ilgili bilgilendirmek isteriz.',
        ],
      },
      {
        title: '1. Kişisel verilerin toplanmasına ilişkin yöntemler',
        paragraphs: [
          'ABDURRAHMAN ŞİMŞEK olarak, veri sorumlusu sıfatıyla, mevzuattan kaynaklanan yasal yükümlülüklerimiz çerçevesinde; markalarımızın hizmetlerinden faydalanabilmeniz, onayınız halinde kampanyalarımız hakkında sizleri bilgilendirmek, öneri ve şikayetlerinizi kayıt altına alabilmek, sizlere daha iyi hizmet standartları oluşturabilmek, ABDURRAHMAN ŞİMŞEK ticari ve iş stratejilerinin belirlenmesi ve uygulanması gibi amaçlarla kişisel verilerinizi sözlü, internet sitesi, sosyal medya mecraları, mobil uygulamalar ve benzeri vasıtalarla sözlü, yazılı ya da elektronik yöntemlerle toplamaktayız.',
        ],
      },
      {
        title: '2. Kişisel verilerin işlenmesi ve işleme amaçları',
        paragraphs: [
          'ABDURRAHMAN ŞİMŞEK olarak, veri sorumlusu sıfatı ile çağrı merkezlerimiz, yazılı iletişim kanallarımız, sosyal medya sayfalarımız, mobil iletişim kanalları, mağaza içi iletişim kanalları ve/veya bunlarla sınırlı olmamak üzere her türlü kanallar aracılığı ile; onayınız dahilinde elde ettiğimiz kişisel ve/veya özel nitelikli kişisel verileriniz tamamen veya kısmen elde edilebilir, kaydedilebilir, saklanabilir, depolanabilir, değiştirilebilir, güncellenebilir, periyodik olarak kontrol edilebilir, yeniden düzenlenebilir, sınıflandırılabilir, işlendikleri amaç için gerekli olan ya da ilgili kanunda öngörülen süre kadar muhafaza edilebilir, kanuni ya da hizmete bağlı fiili gereklilikler halinde ABDURRAHMAN ŞİMŞEK’nın birlikte çalıştığı özel-tüzel kişilerle ya da kanunen yükümlü olduğu kamu kurum ve kuruluşlarıyla ve/veya Türkiye’de veya yurt dışında mukim olan ilgili 3. kişi gerçek kişi/tüzel kişilerle paylaşılabilir/devredilebilir, kanuni ya da hizmete bağlı fiili gereklilikler halinde yurtdışına aktarılabilir.',
          'ABDURRAHMAN ŞİMŞEK müşterilerinin markalarımızın hizmetlerinden faydalanabilmesi, onayınız halinde kampanyalarımız hakkında sizleri bilgilendirmek, öneri ve şikayetlerinizi kayıt altına alabilmek, sizlere daha iyi hizmet standartları oluşturabilmek, ABDURRAHMAN ŞİMŞEK ticari ve iş stratejilerinin belirlenmesi ve uygulanması gibi amaçlarla ve her halükarda 6698 sayılı Kişisel Verilerin Korunması Kanunu ve ilgili mevzuata uygun olarak kişisel verilerinizi işleyebileceğimizi bilginize sunarız.',
        ],
      },
      {
        title: '3. Kişisel Verilerin Aktarılması',
        paragraphs: [
          'ABDURRAHMAN ŞİMŞEK, söz konusu kişisel verilerinizi sadece; açık rızanıza istinaden veya Kanun’da belirtilen güvenlik ve gizlilik esasları çerçevesinde yeterli önlemler alınmak kaydıyla yurt içinde ve gerekli güvenlik önlemlerinin alınması kaydıyla yurt dışında, Şirket faaliyetlerinin yürütülmesi, veri sahipleri ile müşterilerimiz arasındaki iş ilişkisinin sağlanması ve/veya bu amaçla görüşmeler yapılması, hizmetler, fırsat ve olanaklar sunulması ve hizmet kalitesinin artırılması amacıyla; grup şirketlerimiz, iş ortaklarımız, faaliyetlerimizin gereği anlaşmalı olduğumuz ve hizmet sunduğumuz müşteriler, tedarikçiler, denetim şirketleri veya yasal bir zorunluluk gereği bu verileri talep etmeye yetkili olan kamu kurum veya kuruluşları, bunlarla sınırlı olmamak üzere ilgili diğer otoriteler ile paylaşabilecektir.',
        ],
      },
      {
        title: '4. Kişisel Veri Sahibinin KVK Kanunu’nun (“Kanun”) 11. maddesinde Sayılan Hakları',
        paragraphs: [
          'ABDURRAHMAN ŞİMŞEK ilgili kişilerin aşağıdaki taleplerine karşılık verecektir:',
        ],
        bullets: [
          'a) ABDURRAHMAN ŞİMŞEK’nın kendilerine ilişkin kişisel verileri işleyip işlemediğini ve hangi kişisel verileri işlediğini öğrenme,',
          'b) İşleme faaliyetinin amaçlarına ilişkin bilgi alma,',
          'c) ABDURRAHMAN ŞİMŞEK’nın yurt içinde veya yurt dışında kişisel verileri aktardığı üçüncü kişileri bilme,',
          'd) Kişisel verilerin eksik veya yanlış işlenmiş olması hâlinde bunların düzeltilmesini isteme,',
          'e) Kanun’a uygun olarak kişisel verilerin silinmesini veya yok edilmesini isteme,',
          'f) Kişisel verilerin düzeltilmesi, silinmesi ya da yok edilmesi talebi halinde; yapılan işlemlerin, kişisel verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme,',
          'g) İşlenen verilerin münhasıran otomatik sistemler vasıtasıyla analiz edilmesi suretiyle kişinin kendisi aleyhine bir sonucun ortaya çıkmasına itiraz etme ve',
          'h) Kişisel verilerinin birer kopyasını alma.',
        ],
      },
      {
        title: 'Görüş ve sorularınızla ilgili bizimle iletişime geçebilirsiniz.',
        paragraphs: [],
        bullets: [
          'Ünvanı : ABDURRAHMAN ŞİMŞEK',
          'Telefonu: +905327391237',
          'Mersis No:',
          'Vergi Dairesi: Selçuk',
          'Vergi Numarası: 37756832708',
          'Adresi: KEÇECİLER CADDESİ HACI HASAN MAHALLESİ NO:50/C KARATAY / KONYA',
          'Şube Adresi: NİŞANTAŞI MAHALLESİ HULUSİ BAYBAL CADDESİ HAZIM ULUŞAHIN İŞ MERKEZİ A BLOK No:3/E SELÇUKLU KONYA',
          'Mail: destek@tallsoft.com.tr',
        ],
      },
      {
        title: 'Gizlilik ve Güvenlik',
        paragraphs: [
          'ABDURRAHMAN ŞİMŞEK Online Shop, müşterilerine daha iyi hizmet verebilmek amacıyla bazı kişisel bilgilerinizi (isim, yaş, ilgi alanlarınız, e-posta vb.) sizlerden talep etmektedir. ABDURRAHMAN ŞİMŞEK Online Shop sunucularında toplanan bu bilgiler, dönemsel kampanya çalışmaları, müşteri profillerine yönelik özel promosyon faaliyetlerinin kurgulanması ve istenmeyen e-postaların iletilmemesine yönelik müşteri “sınıflandırma” çalışmalarında sadece ABDURRAHMAN ŞİMŞEK Online Shop bünyesinde kullanılmaktadır. ABDURRAHMAN ŞİMŞEK Online Shop, üyelik formlarından topladığı bilgileri söz konusu üyenin haberi ya da aksi bir talimatı olmaksızın, üçüncü şahıslarla kesinlikle paylaşmamakta, faaliyet dışı hiçbir nedenle ticari amaçla kullanmamakta ve de satmamaktadır.',
          'Müşteri bilgileri, ancak resmi makamlarca bu bilgilerin talep edilmesi halinde ve yürürlükteki emredici mevzuat hükümleri gereğince resmi makamlara açıklama yapmak zorunda olduğu durumlarda resmi makamlara açıklanabilecektir.',
          'Müşterinin sisteme girdiği tüm bilgilere sadece müşteri ulaşabilmekte ve bu bilgileri sadece müşteri değiştirebilmektedir. Bir başkasının bu bilgilere ulaşması ve bunları değiştirmesi mümkün değildir. Ödeme sayfasında istenen kredi kartı bilgileriniz, siteden alışveriş yapan siz değerli müşterilerimizin güvenliğini en üst seviyede tutmak amacıyla hiçbir şekilde ABDURRAHMAN ŞİMŞEK Online Shop veya ona hizmet veren şirketlerin sunucularında tutulmamaktadır. Bu şekilde ödemeye yönelik tüm işlemlerin ABDURRAHMAN ŞİMŞEK Online Shop arayüzü üzerinden banka ve bilgisayarınız arasında gerçekleşmesi sağlanmaktadır.',
        ],
      },
      {
        title: 'Çerez Kullanımı',
        paragraphs: [
          'Çerezler, sitemizi ziyaret ettiğinizde bilgisayarınız ya da mobil cihazınıza (akıllı telefon veya tablet gibi) kaydedilen küçük metin dosyaları ya da bilgilerdir.',
          'Çerezleri, Sitelerimizin daha kolay kullanılması ve sizin ilgi ve ihtiyaçlarınıza göre ayarlanması için kullanıyoruz. İnternet siteleri bu çerez dosyaları okuyup yazabiliyorlar ve bu sayede tanınmanız ve size daha uygun bir internet sitesi sunulması amacıyla sizinle ilgili önemli bilgilerin hatırlanması sağlanıyor (tercih ayarlarınızın hatırlanması gibi).',
          'Çerezler ayrıca, Sitelerimiz üzerinde gelecekteki hareketlerinizin hızlanmasına da yardımcı olur. Bunlara ek olarak, ziyaretçilerin Sitelerimizi nasıl kullandığını anlamak ve Sitelerimizin tasarımını ve kullanışlılığını geliştirmek amacıyla çerezleri Sitelerimizin kullanımı hakkında istatistiksel bilgiler toplamak için de kullanabiliriz.',
        ],
        bullets: [
          'ABDURRAHMAN ŞİMŞEK',
          'Adresi: KEÇECİLER CADDESİ HACI HASAN MAHALLESİ NO:50/C KARATAY / KONYA',
          'Telefonu: +905327391237',
          'Şube Adresi: NİŞANTAŞI MAHALLESİ HULUSİ BAYBAL CADDESİ HAZIM ULUŞAHIN İŞ MERKEZİ A BLOK No:3/E SELÇUKLU KONYA',
        ],
      },
    ],
  },
  gizlilik: {
    id: 'gizlilik',
    navLabel: 'Gizlilik Sözleşmesi',
    kicker: 'Müşteri İlişkileri · E-Ticaret Gizlilik Sözleşmesi',
    title: 'Gizlilik Sözleşmesi',
    subtitle:
      'Bu Gizlilik Sözleşmesi, ABDURRAHMAN ŞİMŞEK (www.tallsoft.com.tr bundan sonra “Site Sahibi” olarak anılacaktır) tarafından işletilen www.tallsoft.com.tr üzerinden sunulan hizmetlerden yararlanan kullanıcıların kişisel verilerinin korunmasına ilişkin esasları açıklamaktadır.',
    updatedLabel: 'Son Güncelleme Tarihi: 21.01.2026',
    sections: [
      {
        title: 'E-Ticaret Gizlilik Sözleşmesi',
        paragraphs: [
          'Bu Gizlilik Sözleşmesi, ABDURRAHMAN ŞİMŞEK (www.tallsoft.com.tr bundan sonra “Site Sahibi” olarak anılacaktır) tarafından işletilen www.tallsoft.com.tr üzerinden sunulan hizmetlerden yararlanan kullanıcıların kişisel verilerinin korunmasına ilişkin esasları açıklamaktadır.',
        ],
      },
      {
        title: '1. Kapsam ve Amaç',
        paragraphs: [
          'Bu sözleşme, kullanıcıların web sitesi üzerinden paylaştıkları kişisel verilerin;',
        ],
        bullets: [
          'Hangi amaçlarla toplandığını,',
          'Nasıl işlendiğini,',
          'Nasıl korunduğunu,',
          'Hangi durumlarda üçüncü kişilerle paylaşılabileceğini',
        ],
        afterBullets: ['belirlemek amacıyla hazırlanmıştır.'],
      },
      {
        title: '2. Toplanan Kişisel Veriler',
        paragraphs: ['E-ticaret faaliyetleri kapsamında aşağıdaki kişisel veriler toplanabilir:'],
        bullets: [
          'Kimlik bilgileri (ad, soyad)',
          'İletişim bilgileri (e-posta adresi, telefon numarası, adres)',
          'Kullanıcı işlem bilgileri (sipariş bilgileri, fatura bilgileri)',
          'Ödeme bilgileri (kredi kartı bilgileri saklanmaz, yalnızca ödeme sağlayıcıları aracılığıyla işlenir)',
          'IP adresi ve site kullanım bilgileri',
        ],
      },
      {
        title: '3. Kişisel Verilerin İşlenme Amaçları',
        paragraphs: ['Toplanan kişisel veriler aşağıdaki amaçlarla işlenmektedir:'],
        bullets: [
          'Sipariş süreçlerinin yürütülmesi',
          'Ödeme ve faturalandırma işlemlerinin gerçekleştirilmesi',
          'Müşteri destek hizmetlerinin sunulması',
          'Yasal yükümlülüklerin yerine getirilmesi',
          'Hizmet kalitesinin artırılması ve kullanıcı deneyiminin iyileştirilmesi',
          'Kullanıcının açık rızası bulunması halinde kampanya ve bilgilendirme mesajlarının gönderilmesi',
        ],
      },
      {
        title: '4. Kişisel Verilerin Aktarılması',
        paragraphs: ['Kişisel veriler, aşağıdaki durumlarda üçüncü kişilerle paylaşılabilir:'],
        bullets: [
          'Ödeme kuruluşları ve bankalar ile (ödeme işlemleri için)',
          'Kargo ve lojistik firmaları ile (teslimat için)',
          'Yasal zorunluluklar kapsamında yetkili kamu kurum ve kuruluşları ile',
        ],
        afterBullets: ['Bu paylaşımlar, KVKK ve ilgili mevzuata uygun olarak yapılır.'],
      },
      {
        title: '5. Kişisel Verilerin Saklanma Süresi',
        paragraphs: [
          'Kişisel veriler, ilgili mevzuatta öngörülen süreler boyunca veya işleme amacının gerektirdiği süre kadar saklanır. Sürenin sona ermesi halinde veriler silinir, yok edilir veya anonim hale getirilir.',
        ],
      },
      {
        title: '6. Veri Güvenliği',
        paragraphs: [
          'Şirket, kişisel verilerin gizliliğini ve güvenliğini sağlamak amacıyla gerekli teknik ve idari tedbirleri almaktadır. Yetkisiz erişim, veri kaybı ve hukuka aykırı işleme faaliyetlerine karşı koruma sağlanır.',
        ],
      },
      {
        title: '7. Kullanıcının Hakları (KVKK Madde 11)',
        paragraphs: ['Kullanıcılar;'],
        bullets: [
          'Kişisel verilerinin işlenip işlenmediğini öğrenme,',
          'İşlenmişse buna ilişkin bilgi talep etme,',
          'Amacına uygun kullanılıp kullanılmadığını öğrenme,',
          'Eksik veya yanlış işlenmişse düzeltilmesini isteme,',
          'Silinmesini veya yok edilmesini talep etme,',
          'Kanuna aykırı işleme nedeniyle zarara uğraması halinde zararın giderilmesini talep etme',
        ],
        afterBullets: [
          'haklarına sahiptir.',
          'Bu haklara ilişkin talepler destek@tallsoft.com.tr üzerinden Şirket’e iletilebilir.',
        ],
      },
      {
        title: '8. Çerezler (Cookies)',
        paragraphs: [
          'Web sitemizde kullanıcı deneyimini geliştirmek amacıyla çerezler kullanılmaktadır. Kullanıcılar tarayıcı ayarları üzerinden çerezleri kontrol edebilir veya devre dışı bırakabilir.',
        ],
      },
      {
        title: '9. Değişiklikler',
        paragraphs: [
          'Şirket, işbu Gizlilik Sözleşmesi’nde gerekli gördüğü zaman değişiklik yapma hakkını saklı tutar. Güncellenen sözleşme web sitesinde yayımlandığı tarihte yürürlüğe girer.',
        ],
      },
      {
        title: '10. Yürürlük',
        paragraphs: [
          'Bu Gizlilik Sözleşmesi, web sitesini kullanan her kullanıcı tarafından okunmuş ve kabul edilmiş sayılır.',
          'Son Güncelleme Tarihi: 21.01.2026',
        ],
        bullets: [
          'Site Sahibi: ABDURRAHMAN ŞİMŞEK',
          'Web Sitesi: www.tallsoft.com.tr',
          'Adres: KEÇECİLER CADDESİ HACI HASAN MAHALLESİ NO:50/C KARATAY / KONYA',
          'Şube Adresi: NİŞANTAŞI MAHALLESİ HULUSİ BAYBAL CADDESİ HAZIM ULUŞAHIN İŞ MERKEZİ A BLOK No:3/E SELÇUKLU KONYA',
          'E-posta: destek@tallsoft.com.tr',
          'Telefon: 0532 7391237',
        ],
      },
    ],
  },
  iade: {
    id: 'iade',
    navLabel: 'Geri İade Politikası',
    kicker: 'Müşteri İlişkileri · İptal ve İade Koşulları',
    title: 'Geri İade Politikası',
    subtitle:
      'TALLSOFT üzerinden verilen e-İmza, akıllı kart okuyucu ve dijital dönüşüm siparişlerine ilişkin iptal, cayma, değişim ve ücret iadesi koşullarını açıklar.',
    updatedLabel: 'Son Güncelleme: 2026',
    sections: [
      {
        title: '1. Sipariş İptali ve Üretilmemiş Sertifikalarda Tam İade',
        paragraphs: [
          'Online siparişinizi verdikten sonra, e-Devlet kimlik doğrulaması tamamlanıp adınıza nitelikli elektronik sertifika üretilmeden önce siparişinizi hiçbir kesinti olmaksızın iptal edebilir ve ödediğiniz tutarın tamamını geri alabilirsiniz.',
          'İptal talebinizi aynı gün içerisinde telefon veya e-posta yoluyla ekibimize iletmeniz yeterlidir.',
        ],
      },
      {
        title: '2. Kişiye Özel Üretilen e-İmza Sertifikalarında Cayma İstisnası',
        paragraphs: [
          '6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği’nin 15. maddesi uyarınca; tüketicinin istekleri veya kişisel ihtiyaçları doğrultusunda kişiye özel olarak üretilen ve elektronik ortamda anında ifa edilen nitelikli elektronik imza sertifikaları ile aktivasyonu yapılmış dijital hizmetlerde cayma hakkı kullanılamaz.',
          '5070 sayılı Elektronik İmza Kanunu gereği elektronik imza sertifikaları yalnızca başvuru sahibinin T.C. kimlik bilgilerine özel kriptografik anahtarlarla üretildiği için başka bir kişiye devredilemez veya yeniden satışa sunulamaz.',
        ],
      },
      {
        title: '3. Mühürlü Paket, Donanım ve Kargo Hasarı Değişim Garantisi',
        paragraphs: [
          'Tüm e-İmza paketlerimiz kargoya verilmeden önce ofisimizde 6 haneli numaralı VOID güvenlik bandı ve hologram etiketiyle mühürlenir.',
        ],
        bullets: [
          'Teslimat sırasında VOID güvenlik bandı açılmış, yırtılmış veya pakette fiziksel hasar oluşmuşsa paketi açmadan kargo görevlisine tutanak tutturarak derhal bizi arayın; ürün ücretsiz olarak yenilenir.',
          'Akıllı kart okuyucu / USB token donanımında üretim kaynaklı teknik arıza tespit edilmesi durumunda donanım ücretsiz olarak değiştirilir.',
          'Henüz sertifika yüklenmemiş ve ambalajı/güvenlik mührü açılmamış standart donanım ürünleri teslim tarihinden itibaren 14 gün içinde iade edilebilir.',
        ],
      },
      {
        title: '4. Kurulum ve Teknik Destek Güvencesi',
        paragraphs: [
          'İlk kullanımda karşılaşılabilecek sürücü kurulumu, PIN belirleme veya UYAP / EKAP / GİB / e-Devlet uyum sorunları için iade sürecine gerek kalmadan uzman ekibimizle ücretsiz uzaktan kurulum desteği sunuyoruz. Sorununuz çözülene kadar destek sürecini birlikte takip ediyoruz.',
        ],
      },
      {
        title: '5. İade Başvurusu ve Geri Ödeme Süresi',
        paragraphs: [
          `İptal, değişim veya iade talepleriniz için sipariş numaranızla birlikte ${COMPANY_INFO.email} adresine yazabilir ya da ${COMPANY_INFO.phoneDisplay} numaralı hattımızdan bize ulaşabilirsiniz.`,
          'Onaylanan iptal ve iade işlemlerinde ücret iadesi, ödemeyi gerçekleştirdiğiniz yöntemle (kredi kartı veya havale/EFT) en geç 3–10 iş günü içerisinde hesabınıza aktarılır.',
        ],
      },
    ],
  },
  kargo: {
    id: 'kargo',
    navLabel: 'Kargo ve Teslimat',
    kicker: 'Müşteri İlişkileri · Gönderim ve Teslimat Koşulları',
    title: 'Kargo ve Teslimat',
    subtitle:
      'TALLSOFT üzerinden verilen e-İmza, akıllı kart okuyucu ve kurumsal donanım siparişlerinin hazırlanması, mühürlü kargo gönderimi ve Konya ofisten elden teslimat esaslarını açıklar.',
    updatedLabel: 'Son Güncelleme: 2026',
    sections: [
      {
        title: '1. Aynı Gün Kargo ve Sipariş Hazırlık Süresi',
        paragraphs: [
          'Hafta içi mesai saatleri içinde e-Devlet kimlik doğrulaması ve ödeme onayı tamamlanan e-İmza siparişleriniz aynı iş günü içerisinde hazırlanarak anlaşmalı kargo firmasına teslim edilir.',
          'Resmi tatil günlerinde veya mesai saatleri dışında tamamlanan başvurular takip eden ilk iş gününde öncelikli olarak kargoya verilir.',
        ],
      },
      {
        title: '2. Numaralı VOID Güvenlik Mührü ve Paket Kontrolü',
        paragraphs: [
          'Tüm e-İmza USB akıllı kart okuyucuları gönderim öncesinde ofisimizde 6 haneli seri numaralı, açıldığında üzerinde kalıcı “VOID” izi bırakan yüksek güvenlikli mühür bantlarıyla paketlenir.',
        ],
        bullets: [
          'Kargonuzu teslim alırken dış ambalajın ve güvenlik mührünün açılmamış, yırtılmamış ve deforme olmamış olduğunu mutlaka kontrol ediniz.',
          'Paket üzerinde hasar veya güvenlik bandında açılma tespit ederseniz ürünü teslim almadan kargo görevlisine hasar tespit tutanağı tutturup bize hemen bildiriniz.',
          'Tutanak ile belgelenen kargo hasarlarında yeni gönderiminiz ek ücret alınmaksızın derhal hazırlanır.',
        ],
      },
      {
        title: '3. Türkiye Geneli Teslimat Süreleri ve Takip',
        paragraphs: [
          'Türkiye’nin 81 iline sigortalı kargo gönderimi yapılmaktadır. Teslimat süresi gönderim bölgesine göre genellikle 1–3 iş günü arasında tamamlanır.',
          'Siparişiniz kargoya teslim edildiğinde kargo takip numaranız SMS, WhatsApp veya e-posta yoluyla tarafınıza iletilir.',
        ],
      },
      {
        title: '4. Konya Merkez Ofisten 15 Dakikada Elden Teslimat',
        paragraphs: [
          `Konya’da bulunan bireysel ve kurumsal müşterilerimiz kargo beklemeden ${COMPANY_INFO.addressLine1} ${COMPANY_INFO.addressLine2}, ${COMPANY_INFO.districtCity} adresindeki merkez ofisimize kimlikleriyle gelerek başvurularını yaklaşık 15 dakika içinde tamamlayıp e-İmza cihazlarını kurulumu yapılmış şekilde elden teslim alabilirler.`,
        ],
      },
      {
        title: '5. Teslimat Sonrası Ücretsiz Uzaktan Kurulum ve İletişim',
        paragraphs: [
          'Kargonuz elinize ulaştığında Windows ve macOS sürücü yükleme, Akis/Java ayarları ile UYAP, MERSİS, EKAP, GİB ve PDF imzalama kurulumları teknik ekibimiz tarafından uzaktan bağlantı ile ücretsiz tamamlanır.',
          `Teslimat ve kargo durumunuzla ilgili tüm sorularınız için ${COMPANY_INFO.phoneDisplay} numaralı hattımızdan veya ${COMPANY_INFO.email} adresinden bize ulaşabilirsiniz.`,
        ],
      },
    ],
  },
  'entegre-yonetim': {
    id: 'entegre-yonetim',
    navLabel: 'Entegre Yönetim Sistemi',
    kicker: 'Müşteri İlişkileri · Kalite, Güvenlik ve Sürdürülebilirlik',
    title: 'Entegre Yönetim Sistemi Politikası',
    subtitle:
      'TALLSOFT olarak uluslararası yönetim standartlarını temel alan; kalite, bilgi güvenliği, iş sürekliliği, çevre duyarlılığı ve insan odaklı iş sağlığını tek çatı altında birleştiren bütüncül yaklaşımımızı açıklar.',
    updatedLabel: 'Son Güncelleme: 2026',
    sections: [
      {
        title: '1. Amaç ve Kapsam',
        paragraphs: [
          'Entegre Yönetim Sistemi Politikamız; elektronik imza, e-Belge, Mali Mühür, KEP, yazılım destek ve danışmanlık süreçlerimizin tamamında tutarlı, şeffaf, ölçülebilir ve uluslararası standartlarla uyumlu bir hizmet yapısı kurmayı hedefler.',
          'Bu politika tüm çalışanlarımızı, teknik destek ekiplerimizi, iş ortaklarımızı ve hizmet sunulan tüm müşteri etkileşim noktalarını kapsar.',
        ],
      },
      {
        title: '2. Temel Yönetim İlkelerimiz',
        paragraphs: [
          'Kurumsal faaliyetlerimizi evrensel kabul görmüş yönetim sistemleri prensipleri doğrultusunda yürütürüz:',
        ],
        bullets: [
          'Kalite ve Müşteri Odaklılık (ISO 9001 yaklaşımı): Müşteri ihtiyaçlarını doğru analiz etmek, ilk seferde doğru ve zamanında hizmet sunmak, geri bildirimleri sürekli iyileştirmeye dönüştürmek.',
          'Bilgi Güvenliği ve Gizlilik (ISO/IEC 27001 yaklaşımı): Müşteri verilerini, kimlik doğrulama süreçlerini ve dijital varlıkları gizlilik, bütünlük ve erişilebilirlik ilkeleri çerçevesinde korumak.',
          'İş Sürekliliği (ISO 22301 yaklaşımı): Kritik destek ve aktivasyon hizmetlerinde kesinti risklerini önceden belirleyerek sürdürülebilir hizmet akışı ve yedeklilik sağlamak.',
          'Çevre Duyarlılığı ve Dijital Dönüşüm (ISO 14001 yaklaşımı): Kağıtsız ofis, elektronik belge kullanımı, enerji verimliliği ve atık azaltımını teşvik ederek karbon ayak izini küçültmek.',
          'İş Sağlığı ve Güvenliği (ISO 45001 yaklaşımı): Tüm çalışanlarımız ve ziyaretçilerimiz için güvenli, sağlıklı, ergonomik ve riskten arındırılmış bir çalışma ortamı oluşturmak.',
        ],
      },
      {
        title: '3. Yasal Uyum, Etik ve Risk Yönetimi',
        paragraphs: [
          'Ulusal ve uluslararası mevzuata, sektör düzenlemelerine ve sözleşmesel yükümlülüklere eksiksiz uymak temel taahhüdümüzdür. Süreçlerimizde risk ve fırsat temelli düşünme yaklaşımını benimser, olası uygunsuzlukları proaktif olarak yönetiriz.',
        ],
      },
      {
        title: '4. Sürekli İyileştirme ve Katılımcılık',
        paragraphs: [
          'Yönetim sistemimizin etkinliği düzenli iç değerlendirmeler, ölçülebilir performans göstergeleri ve eğitim faaliyetleri ile gözden geçirilir. Çalışanlarımızın, müşterilerimizin ve paydaşlarımızın önerileri sürekli gelişim kültürümüzün ayrılmaz bir parçasıdır.',
          `Entegre Yönetim Sistemi uygulamalarımıza ilişkin görüş ve önerilerinizi ${COMPANY_INFO.email} adresinden bize iletebilirsiniz.`,
        ],
      },
    ],
  },
  'veri-imha': {
    id: 'veri-imha',
    navLabel: 'Veri İmha Politikası',
    kicker: 'Müşteri İlişkileri · Veri Saklama ve İmha Esasları',
    title: 'Kişisel Veri Saklama ve İmha Politikası',
    subtitle:
      'Kişisel verilerin işlenme amaçları ortadan kalktığında veya yasal saklama süreleri sona erdiğinde evrensel veri koruma ilkeleri ve 6698 sayılı Kanun kapsamında nasıl silindiğini, yok edildiğini veya anonim hale getirildiğini açıklar.',
    updatedLabel: 'Son Güncelleme: 2026',
    sections: [
      {
        title: '1. Amaç ve Evrensel İlkeler',
        paragraphs: [
          'Bu politika; 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK), Kişisel Verilerin Silinmesi, Yok Edilmesi veya Anonim Hale Getirilmesi Hakkında Yönetmelik ve uluslararası veri koruma ilkeleri (veri minimizasyonu, amaçla sınırlılık ve saklama süresi sınırlaması) doğrultusunda hazırlanmıştır.',
          'Amacımız, hiçbir kişisel verinin gereğinden uzun süre saklanmamasını ve süresi dolduğunda geri döndürülemez, güvenli ve denetlenebilir yöntemlerle imha edilmesini güvence altına almaktır.',
        ],
      },
      {
        title: '2. Saklama Sürelerinin Belirlenmesi',
        paragraphs: [
          'Veri kategorileri ilgili mevzuattaki zamanaşımı ve muhafaza süreleri dikkate alınarak saklanır:',
        ],
        bullets: [
          'Fatura, muhasebe ve ticari defter kayıtları: Vergi Usul Kanunu ve Türk Ticaret Kanunu uyarınca ilgili yasal süre boyunca (genellikle 5–10 yıl).',
          'Müşteri sipariş, teslimat ve destek kayıtları: Sözleşmesel ilişki ve zamanaşımı yükümlülükleri süresince.',
          'İletişim ve açık rızaya dayalı bildirim izinleri: İzin geri çekilinceye veya işleme amacı sona erinceye kadar.',
          'Ödeme kartı verileri (kart numarası ve CVV): Sunucularımızda hiçbir şekilde saklanmaz; yalnızca maskelenmiş doğrulama referansı tutulur.',
        ],
      },
      {
        title: '3. Veri İmha Yöntemleri',
        paragraphs: [
          'Saklama süresi dolan veya ilgili kişinin haklı talebi üzerine imhası gereken veriler ortam türüne göre aşağıdaki tekniklerle işlenir:',
        ],
        bullets: [
          'Silme: İlgili kullanıcıların erişemeyeceği ve tekrar kullanamayacağı şekilde mantıksal erişim yetkilerinin kalıcı olarak kaldırılması.',
          'Yok Etme: Elektronik ortamda güvenli üzerine yazma ve kriptografik silme; basılı evraklarda ise çapraz kesimli evrak imha cihazlarıyla geri getirilemez hale getirme.',
          'Anonim Hale Getirme: Verilerin hiçbir kişiyle ilişkilendirilemeyecek şekilde istatistiksel ve toplu forma dönüştürülmesi.',
        ],
      },
      {
        title: '4. Periyodik İmha ve Kayıt Altına Alma',
        paragraphs: [
          'Saklama süresi dolan kişisel veriler, yasal zorunluluklar saklı kalmak üzere en geç 6 aylık periyodik imha döngülerinde gözden geçirilir ve güvenli biçimde imha edilir. Yapılan tüm silme, yok etme ve anonimleştirme işlemleri denetim amacıyla mevzuatta öngörülen süre boyunca kayıt altında tutulur.',
        ],
      },
      {
        title: '5. İlgili Kişi Talepleri ve Başvuru',
        paragraphs: [
          `Kişisel verilerinizin silinmesi, yok edilmesi veya anonimleştirilmesine ilişkin taleplerinizi kimlik doğrulaması ile birlikte ${COMPANY_INFO.email} adresine veya merkez ofisimize yazılı olarak iletebilirsiniz. Başvurularınız yasal süreler içinde en geç 30 gün içerisinde ücretsiz olarak sonuçlandırılır.`,
        ],
      },
    ],
  },
  cerez: {
    id: 'cerez',
    navLabel: 'Çerez Politikası',
    kicker: 'Müşteri İlişkileri · Çerez ve Tercih Yönetimi',
    title: 'Çerez (Cookie) Politikası',
    subtitle:
      'Web sitemizde güvenli, hızlı ve kullanıcı dostu bir deneyim sunmak amacıyla kullanılan çerez türlerini, kullanım amaçlarını ve tarayıcı üzerinden tercih yönetimi adımlarını şeffaf biçimde açıklar.',
    updatedLabel: 'Son Güncelleme: 2026',
    sections: [
      {
        title: '1. Çerez Nedir?',
        paragraphs: [
          'Çerezler; bir web sitesini ziyaret ettiğinizde bilgisayarınız, tabletiniz veya mobil cihazınızda tarayıcınız aracılığıyla saklanan küçük metin dosyalarıdır. Çerezler virüs içermez, cihazınızdaki dosyalara erişmez ve kişisel kimliğinizi doğrudan ortaya çıkarmaz.',
        ],
      },
      {
        title: '2. Kullanılan Çerez Kategorileri',
        paragraphs: [
          'Web sitemizde uluslararası şeffaflık standartlarına uygun olarak çerezler amaçlarına göre sınıflandırılır:',
        ],
        bullets: [
          'Zorunlu (Kesinlikle Gerekli) Çerezler: Sepet işlemleri, oturum güvenliği, sayfa gezinmesi ve ödeme adımlarının teknik olarak çalışabilmesi için gereklidir; devre dışı bırakılamazlar.',
          'İşlevsellik Çerezleri: Dil, adres ön seçimi ve görüntüleme tercihlerinizin hatırlanmasını sağlayarak daha akıcı bir deneyim sunar.',
          'Performans ve Analitik Çerezler: Hangi sayfaların daha sık ziyaret edildiğini ve olası teknik hataları anonim ve toplulaştırılmış biçimde anlamamıza yardımcı olur.',
          'Pazarlama ve İletişim Çerezleri: Yalnızca açık rızanız bulunması halinde ilgi alanlarınıza uygun bilgilendirme ve içerik sunmak için kullanılabilir.',
        ],
      },
      {
        title: '3. Saklama Sürelerine Göre Çerezler',
        paragraphs: ['Web sitemizde iki temel süre yapısına sahip çerezler kullanılabilir:'],
        bullets: [
          'Oturum Çerezleri: Tarayıcınızı kapattığınızda cihazınızdan otomatik olarak silinen geçici çerezlerdir.',
          'Kalıcı Çerezler: Siz silinceye veya belirlenen geçerlilik süresi doluncaya kadar tercihlerinizi hatırlamak amacıyla cihazınızda kalan çerezlerdir.',
        ],
      },
      {
        title: '4. Çerez Tercihlerini Yönetme ve Engelleme',
        paragraphs: [
          'Çoğu modern tarayıcı çerezleri varsayılan olarak kabul eder; ancak tarayıcı ayarlarınızdan çerezleri dilediğiniz zaman görüntüleyebilir, kısıtlayabilir veya tamamen silebilirsiniz. Zorunlu çerezlerin devre dışı bırakılması durumunda sepet ve form gibi temel site işlevleri beklenildiği şekilde çalışmayabilir.',
        ],
        bullets: [
          'Google Chrome: Ayarlar → Gizlilik ve güvenlik → Çerezler ve diğer site verileri',
          'Mozilla Firefox: Ayarlar → Gizlilik ve Güvenlik → Çerezler ve Site Verileri',
          'Safari: Ayarlar / Tercihler → Gizlilik → Web sitesi verilerini yönet',
          'Microsoft Edge: Ayarlar → Çerezler ve site izinleri → Çerezleri ve site verilerini yönet ve sil',
        ],
      },
      {
        title: '5. Güncellemeler ve İletişim',
        paragraphs: [
          `Çerez politikamız yasal düzenlemeler ve teknik gelişmeler doğrultusunda güncellenebilir. Sorularınız için ${COMPANY_INFO.email} adresinden veya ${COMPANY_INFO.phoneDisplay} numaralı destek hattımızdan bize ulaşabilirsiniz.`,
        ],
      },
    ],
  },
  'firsat-esitligi': {
    id: 'firsat-esitligi',
    navLabel: 'Toplumsal Fırsat Eşitliği',
    kicker: 'Müşteri İlişkileri · Çeşitlilik, Eşitlik ve Kapsayıcılık',
    title: 'Toplumsal Fırsat Eşitliği Politikası',
    subtitle:
      'İnsan hakları ve evrensel eşitlik ilkeleri temelinde; çalışanlarımız, iş ortaklarımız, adaylarımız ve tüm müşterilerimiz için adil, kapsayıcı, erişilebilir ve ayrımcılıktan uzak bir ortam sunma taahhüdümüzü açıklar.',
    updatedLabel: 'Son Güncelleme: 2026',
    sections: [
      {
        title: '1. Temel Taahhüdümüz ve Ayrımcılık Yasağı',
        paragraphs: [
          'TALLSOFT olarak Birleşmiş Milletler İnsan Hakları Evrensel Beyannamesi ve çağdaş çalışma ilkeleri doğrultusunda; cinsiyet, cinsiyet kimliği, yaş, engellilik durumu, etnik köken, milliyet, dil, din, inanç, medeni hal, siyasi görüş veya sosyoekonomik statü temelinde hiçbir ayrımcılığa izin vermeyiz.',
          'Farklı bakış açılarının ve deneyimlerin yenilikçiliği, hizmet kalitesini ve toplumsal faydayı güçlendirdiğine inanırız.',
        ],
      },
      {
        title: '2. Çalışma Hayatında Eşit Fırsatlar',
        paragraphs: ['Tüm insan kaynakları ve iş süreçlerimizde liyakat ve şeffaflık esas alınır:'],
        bullets: [
          'İşe Alım ve Kariyer Gelişimi: Açık pozisyonlar, eğitimler, görevlendirmeler ve terfiler yalnızca yetkinlik, deneyim ve performans ölçütlerine göre değerlendirilir.',
          'Eşit İşe Eşit Ücret: Aynı sorumluluk ve yetkinlik düzeyindeki çalışanlar arasında cinsiyet veya kişisel özelliklerden bağımsız olarak adil ücretlendirme uygulanır.',
          'İş-Yaşam Dengesi: Ebeveynlik, bakım sorumlulukları ve kişisel yaşam ihtiyaçlarını gözeten destekleyici ve saygılı bir çalışma kültürü gözetilir.',
        ],
      },
      {
        title: '3. Erişilebilir ve Kapsayıcı Hizmet Anlayışı',
        paragraphs: [
          'Dijital dönüşüm hizmetlerimizin toplumun her kesimi için ulaşılabilir olması önceliğimizdir. Web sitemizde anlaşılır dil, mobil uyumluluk, klavye ile erişim ve yüksek okunabilirlik standartlarını gözetiriz.',
          'Büyükşehir merkezleri kadar tüm ilçelerdeki ve kırsal bölgelerdeki bireyler, esnaflar, kadın girişimciler ve engelli bireyler için uzaktan kurulum ve destek süreçlerimizi eşit kalitede sunarız.',
        ],
      },
      {
        title: '4. Taciz, Şiddet ve Yıldırmaya Sıfır Tolerans',
        paragraphs: [
          'İş ortamında, uzaktan destek görüşmelerinde ve tüm dijital iletişim kanallarında fiziksel, sözlü veya psikolojik tacize, zorbalığa, mobbinge ve saygısız davranışlara sıfır tolerans gösterilir. Tüm tarafların onuruna ve güvenliğine saygı esastır.',
        ],
      },
      {
        title: '5. Bildirim Kanalları ve İzleme',
        paragraphs: [
          `Fırsat eşitliği ilkelerine aykırı olduğunu düşündüğünüz her türlü durumu gizlilik ilkesi güvencesiyle ${COMPANY_INFO.email} adresine veya ${COMPANY_INFO.phoneDisplay} numaralı hattımıza iletebilirsiniz. Tüm bildirimler tarafsızlık, misilleme yasağı ve insan odaklı yaklaşım çerçevesinde ivedilikle değerlendirilir.`,
        ],
      },
    ],
  },
};

const POLICY_ORDER: PolicyPageType[] = [
  'kvkk',
  'gizlilik',
  'iade',
  'kargo',
  'entegre-yonetim',
  'veri-imha',
  'cerez',
  'firsat-esitligi',
];

export function PolicyPage({
  policyType,
  onBackHome,
  onSelectPolicy,
  onNavigateContact,
}: PolicyPageProps) {
  const doc = POLICY_DOCUMENTS[policyType];

  return (
    <div className="bg-white">
      {/* Page Header */}
      <section className="border-b border-[#e2e0ff] bg-gradient-to-b from-[#f0efff]/75 via-[#f0efff]/35 to-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 pb-10 sm:pt-8 sm:pb-12">
          <nav
            aria-label="Sayfa konumu"
            className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500"
          >
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 font-medium text-[#161433] hover:text-[#564fcc] transition-colors py-1"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Ana Sayfa</span>
            </button>
            <span aria-hidden="true">/</span>
            <span>Müşteri İlişkileri</span>
            <span aria-hidden="true">/</span>
            <span className="text-slate-700 font-medium">{doc.navLabel}</span>
          </nav>

          <div className="mt-5 max-w-3xl">
            <p className="text-xs sm:text-sm font-semibold text-[#564fcc]">{doc.kicker}</p>
            <h1 className="mt-2 font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-bold leading-[1.14] tracking-[-0.025em] text-[#161433]">
              {doc.title}
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
              {doc.subtitle}
            </p>
            <p className="mt-3 text-xs font-mono text-slate-500">{doc.updatedLabel}</p>
          </div>
        </div>
      </section>

      {/* Main Content & Sidebar */}
      <section className="py-10 sm:py-14 lg:py-16 bg-[#f8f7ff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
          {/* Document Body */}
          <article className="lg:col-span-8 bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8">
            {doc.sections.map((section) => (
              <div
                key={section.title}
                className="space-y-3 pb-7 border-b border-[#e2e0ff] last:pb-0 last:border-b-0"
              >
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
                  {section.title}
                </h2>
                {section.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-sm sm:text-[15px] leading-[1.75] text-slate-700"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="pt-1 space-y-2.5">
                    {section.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#564fcc] mt-2 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {section.afterBullets?.map((paragraph, idx) => (
                  <p
                    key={`after-${idx}`}
                    className="text-sm sm:text-[15px] leading-[1.75] text-slate-700"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            ))}
          </article>

          {/* Right Sidebar: Customer Relations Switcher & Direct Contact */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-white border border-[#d3d0ff] rounded-2xl p-5 sm:p-6">
              <div className="flex items-center gap-2 pb-3.5 border-b border-[#e2e0ff]">
                <FileText className="w-4 h-4 text-[#564fcc]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-[#161433]">
                  Müşteri İlişkileri
                </h3>
              </div>

              <div className="mt-3.5 flex flex-col gap-1.5">
                {POLICY_ORDER.map((id) => {
                  const item = POLICY_DOCUMENTS[id];
                  const isActive = id === policyType;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectPolicy(id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[42px] rounded-xl text-left text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#564fcc] text-white'
                          : 'bg-[#f8f7ff] text-[#161433] border border-[#e2e0ff] hover:bg-[#f0efff] hover:text-[#564fcc]'
                      }`}
                    >
                      <span>{item.navLabel}</span>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#c4c1ff]' : 'text-[#564fcc]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-[#d3d0ff] rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#f0efff] text-[#564fcc] shrink-0">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                    Destek ve Başvuru Hattı
                  </h3>
                  <p className="text-xs text-slate-500">Sorularınız için bize doğrudan ulaşın</p>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 pt-2 border-t border-[#e2e0ff]">
                <li className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <a
                    href={COMPANY_INFO.phoneHref}
                    className="font-mono tabular-nums font-semibold text-[#161433] hover:text-[#564fcc]"
                  >
                    {COMPANY_INFO.phoneDisplay}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    className="hover:text-[#564fcc] break-all"
                  >
                    {COMPANY_INFO.email}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    {COMPANY_INFO.addressLine1} {COMPANY_INFO.addressLine2},{' '}
                    {COMPANY_INFO.districtCity}
                  </span>
                </li>
              </ul>

              <button
                type="button"
                onClick={onNavigateContact}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] text-white text-sm font-semibold transition-colors"
              >
                <span>İletişim Sayfasına Git</span>
                <ArrowRight className="w-4 h-4 text-[#c4c1ff]" aria-hidden="true" />
              </button>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
