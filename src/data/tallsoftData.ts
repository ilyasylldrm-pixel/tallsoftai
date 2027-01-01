export interface ServiceItem {
  id: string;
  number: string;
  kicker: string;
  title: string;
  summary: string;
  detailDescription: string;
  highlights: string[];
  requirements: string[];
  deliveryNote: string;
  slaLabel: string;
  image?: string;
  imageAlt?: string;
  imageFit?: 'cover' | 'contain';
  defaultPackageName: string;
}

export type PackageCategory = 'eimza' | 'efatura' | 'kurumsal';
export type EImzaDuration = 1 | 2 | 3;

export interface PackagePlan {
  id: string;
  category: PackageCategory;
  name: string;
  subtitle: string;
  durationYears?: EImzaDuration;
  priceLabel: string;
  priceNote: string;
  recommended?: boolean;
  features: string[];
  actionLabel: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  duration: string;
  description: string;
}

export interface ClientOutcome {
  id: string;
  quote: string;
  metric: string;
  metricContext: string;
  personName: string;
  role: string;
  company: string;
  city: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface HeroSlide {
  id: string;
  indexLabel: string;
  tabLabel: string;
  kickerPrimary: string;
  kickerSecondary: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  primaryCtaLabel: string;
  primaryAction: 'apply-eimza' | 'open-portal' | 'apply-kep' | 'open-services';
  secondaryCtaLabel: string;
  secondaryAction:
    | 'open-eimza-service'
    | 'open-efatura-service'
    | 'open-kep-service'
    | 'apply-kurumsal'
    | 'open-services';
}

export interface EImzaGalleryItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string;
  surface: 'light' | 'dark';
  fit: 'contain' | 'cover';
  paddingClass?: string;
}

export const TALLSOFT_ASSETS = {
  heroWorkspace: '/src/assets/images/service_efatura_workspace_1796915899950.jpg',
  eimzaToken: '/assets/aistudio/ArkImza_5-2_af94994b.png',
  efaturaBelge: '/assets/aistudio/e-FATURA_e-AR__V_FATURA_e-_RSAL_YE_e-SMM_e-M_STAHS_L__6__8d15b262.png',
  maliMuhurToken: '/assets/mali-muhur-labeled.png',
  kepLogo: '/assets/aistudio/e-FATURA_e-AR__V_FATURA_e-_RSAL_YE_e-SMM_e-M_STAHS_L__7__a826a5be.png',
  aboutOffice: '/src/assets/images/about_tallsoft_office_1796915903922.jpg',
  sliderEimza: '/src/assets/images/slider_eimza_banner_1796987443034.jpg',
  sliderEfatura: '/src/assets/images/slider_efatura_portal_1796987443939.jpg',
  sliderKep: '/src/assets/images/slider_kep_iletisim_1796991190471.jpg',
  sliderKurumsal: '/src/assets/images/slider_kurumsal_destek_1796987445581.jpg',
} as const;

export const EIMZA_GALLERY: EImzaGalleryItem[] = [
  {
    id: 'arkimza-token-lineup',
    src: '/assets/aistudio/65c22d3f827b0dc73f617a43_Mask_Group_29_1ba2b948.png',
    alt: 'Farklı renk seçenekleriyle beş adet ARKSIGNER USB e-İmza cihazı',
    title: 'ARKSIGNER Token Serisi',
    caption: 'Kompakt, dayanıklı ve taşınabilir USB token donanımı kutu içeriğine dahil',
    surface: 'light',
    fit: 'contain',
    paddingClass: 'p-4 sm:p-6',
  },
  {
    id: 'arkimza-sertifika-yenileme',
    src: '/assets/aistudio/1_ef404491.png',
    alt: 'Elinde beyaz ARKSIGNER USB e-İmza cihazı ve ARK İMZA sertifika yenileme ekranı açık dizüstü bilgisayar tutan uzman',
    title: 'Kolay Sertifika Yükleme ve Yenileme',
    caption: 'ARK İMZA paneli üzerinden yeni sertifika yükleme, PIN yönetimi ve kesintisiz süre uzatma',
    surface: 'light',
    fit: 'contain',
    paddingClass: 'pt-3 px-4',
  },
  {
    id: 'arkimza-uzman-teslim',
    src: '/assets/aistudio/ArkImza_5-2_af94994b.png',
    alt: 'Elinde mini ARKSIGNER USB e-İmza cihazı tutan danışman ve arka planda mor ARKSIGNER token görselleri',
    title: '15 Dakikada Aktivasyon ve Kurulum',
    caption: 'Konya ofisimizden elden teslim veya 81 ile aynı gün kargo ve uzaktan kurulum',
    surface: 'light',
    fit: 'contain',
    paddingClass: 'pt-3 px-4',
  },
  {
    id: 'arkimza-guvenlik-24saat',
    src: '/assets/aistudio/2_8ba905e2.png',
    alt: 'Yüksek güvenlik ve 24 saat kesintisiz kullanım ikonlarıyla iki adet metalik ARKSIGNER USB e-İmza cihazı',
    title: 'Yüksek Güvenlikli Akıllı Kart Altyapısı',
    caption: '5070 sayılı kanuna tam uyumlu, doğrulanabilir ve 7/24 kullanıma hazır donanım',
    surface: 'light',
    fit: 'contain',
    paddingClass: 'p-4 sm:p-5',
  },
  {
    id: 'arkimza-mobil-pdf-imza',
    src: '/assets/aistudio/3_cb29f466.png',
    alt: 'Akıllı telefonda PAdES PDF belge imzalama ekranı ve ARKSIGNER USB e-İmza cihazı',
    title: 'Hızlı PDF ve Belge İmzalama (PAdES)',
    caption: 'Resmi formlar, sözleşmeler ve PDF belgelerinizi saniyeler içinde güvenle imzalayın',
    surface: 'light',
    fit: 'contain',
    paddingClass: 'p-3 sm:p-4',
  },
  {
    id: 'arkimza-tek-muhatap',
    src: '/assets/aistudio/V6-ArkImza-Gorsel-06_ca116aea.png',
    alt: 'ARK İMZA mobil ekranında cihaz, altyapı ve yazılımda tek muhatap ve teknik yardım vurgusu',
    title: 'Cihaz, Altyapı ve Yazılımda Tek Muhatap',
    caption: 'Sertifika aktivasyonu ve uçtan uca teknik destek tek merkezden sağlanır',
    surface: 'dark',
    fit: 'contain',
    paddingClass: 'p-3 sm:p-4',
  },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-eimza',
    indexLabel: '01',
    tabLabel: 'e-İmza Çözümleri',
    kickerPrimary: 'BTK Onaylı ESHS · Arkİmza Yetkili Satıcısı',
    kickerSecondary: '15 Dakikada Aktivasyon',
    title: '5070 sayılı kanuna tam uyumlu e-İmza ile resmi işlemlerinizi hızlandırın.',
    description:
      'UYAP, MERSİS, EKAP ve e-Devlet süreçleriniz için USB akıllı kart okuyucu dahil e-İmza paketleri. Konya ofisten elden teslim veya 81 ile aynı gün kargo ve ücretsiz uzaktan kurulum.',
    image: TALLSOFT_ASSETS.sliderEimza,
    imageAlt: 'TALLSOFT e-İmza USB akıllı kart okuyucu ve modern kurumsal çalışma masası',
    primaryCtaLabel: 'e-İmza Başvurusu Yap',
    primaryAction: 'apply-eimza',
    secondaryCtaLabel: 'e-İmza Detaylarını Gör',
    secondaryAction: 'open-eimza-service',
  },
  {
    id: 'slide-efatura',
    indexLabel: '02',
    tabLabel: 'e-Fatura Portalı',
    kickerPrimary: 'GİB Uyumlu Bulut Altyapı',
    kickerSecondary: '10 Yıl Güvenli Arşiv',
    title: 'e-Fatura, e-Arşiv ve e-İrsaliye süreçlerinizi tek portaldan yönetin.',
    description:
      'Kağıt ve arşiv maliyetlerini ortadan kaldıran esnek kontör paketleri, cari takip ve muhasebe entegrasyonları ile aynı iş günü içinde e-Dönüşüm sistemine geçiş yapın.',
    image: TALLSOFT_ASSETS.sliderEfatura,
    imageAlt: 'TALLSOFT e-Fatura ve kurumsal ön muhasebe çalışma ortamı',
    primaryCtaLabel: 'e-Fatura Portalına Giriş',
    primaryAction: 'open-portal',
    secondaryCtaLabel: 'e-Fatura Detaylarını Gör',
    secondaryAction: 'open-efatura-service',
  },
  {
    id: 'slide-kep',
    indexLabel: '03',
    tabLabel: 'KEP (Kayıtlı E-Posta)',
    kickerPrimary: 'BTK Yetkili Altyapı · Resmi İletişim',
    kickerSecondary: 'Yasal Delil Niteliğinde',
    title: 'Kayıtlı Elektronik Posta (KEP) ile resmi yazışmalarınızı güvence altına alın.',
    description:
      'Kamu kurumları, ticari iş ortakları ve resmi tebligat süreçlerinizde gönderim ve teslimat zamanı yasal olarak kanıtlanan KEP hesabı başvurusu, kurulum ve yönlendirme desteği sunuyoruz.',
    image: TALLSOFT_ASSETS.sliderKep,
    imageAlt: 'TALLSOFT KEP Kayıtlı Elektronik Posta güvenli resmi iletişim çalışma masası',
    primaryCtaLabel: 'KEP Başvurusu İçin Ulaşın',
    primaryAction: 'apply-kep',
    secondaryCtaLabel: 'KEP Detaylarını Gör',
    secondaryAction: 'open-kep-service',
  },
  {
    id: 'slide-kurumsal',
    indexLabel: '04',
    tabLabel: 'Mali Mühür & Destek',
    kickerPrimary: '2017’den Beri Konya Merkezli Uzmanlık',
    kickerSecondary: 'Doğrudan Mühendis Desteği',
    title: 'Mali Mühür, KEP ve kurumsal yazılım desteğinde uçtan uca çözüm ortağınız.',
    description:
      'Çok şubeli işletmeler ve şirketler için toplu e-İmza yönetimi, Mali Mühür kurulum danışmanlığı ve satış sonrası kesintisiz uzaktan teknik destek hizmeti sunuyoruz.',
    image: TALLSOFT_ASSETS.sliderKurumsal,
    imageAlt: 'TALLSOFT kurumsal yazılım ve teknik danışmanlık toplantı ortamı',
    primaryCtaLabel: 'Tüm Ürünleri İncele',
    primaryAction: 'open-services',
    secondaryCtaLabel: 'Kurumsal Teklif Al',
    secondaryAction: 'apply-kurumsal',
  },
];

export const COMPANY_INFO = {
  brandName: 'TALLSOFT',
  domain: 'www.tallsoft.com.tr',
  foundedYear: '2017',
  phoneDisplay: '0538 929 12 37',
  phoneHref: 'tel:+905389291237',
  whatsappHref: 'https://wa.me/905389291237',
  email: 'destek@tallsoft.com.tr',
  addressLine1: 'Nişantaş Mh. Dr. M. Hulusi Baybal Cd.',
  addressLine2: 'Hazım Uluşahin İş Merkezi A Blok No: 3E',
  districtCity: 'Selçuklu / Konya',
  workingHours: 'Pazartesi – Cumartesi · 09:00 – 18:30',
} as const;

export const BANK_TRANSFER_INFO = {
  accountHolder: 'ABDURRAHMAN ŞİMŞEK',
  ibanRaw: 'TR210020500009089791700001',
  ibanFormatted: 'TR21 0020 5000 0908 9791 7000 01',
} as const;

export const HERO_METRICS = [
  {
    value: '2017',
    label: 'Kuruluş Yılı · Konya Merkez',
    detail: 'Kesintisiz e-dönüşüm ve yazılım uzmanlığı',
  },
  {
    value: '15 Dk',
    label: 'Ortalama Kurulum Süresi',
    detail: 'Uzaktan bağlantı ile sürücü ve PDF imzalama hazır',
  },
  {
    value: '5070',
    label: 'Sayılı Kanun · BTK Onaylı',
    detail: 'Arkİmza yetkili satıcısı ile yasal geçerlilik',
  },
  {
    value: '81 İl',
    label: 'Aynı Gün Kargo ve Destek',
    detail: 'Konya ofisten elden teslim veya Türkiye geneli gönderim',
  },
] as const;

export const SERVICES: ServiceItem[] = [
  {
    id: 'e-imza',
    number: '01.',
    kicker: 'BTK Onaylı ESHS · Arkİmza Yetkili Satıcısı',
    title: 'Nitelikli Elektronik İmza (e-İmza)',
    summary:
      '5070 sayılı Elektronik İmza Kanunu kapsamında ıslak imza ile eşdeğer hukuki geçerliliğe sahip e-İmza sertifikalarını, USB akıllı kart okuyucu ve ücretsiz kurulum desteğiyle teslim ediyoruz.',
    detailDescription:
      'UYAP, MERSİS, EKAP, e-Devlet, GİB ve kurumsal belge yönetim sistemleriyle tam uyumlu nitelikli elektronik sertifika sağlıyoruz. Başvurunuzu e-Devlet üzerinden dakikalar içinde onaylayabilir; Konya ofisimizden aynı gün elden teslim alabilir veya Türkiye geneline aynı gün kargo talep edebilirsiniz.',
    highlights: [
      '1, 2 ve 3 yıllık yeni başvuru ve mevcut sertifika yenileme',
      'Kutu içeriğinde yüksek güvenlikli USB akıllı kart okuyucu',
      'Windows ve macOS cihazlarda ücretsiz uzaktan kurulum ve sürücü yükleme',
      'UYAP, MERSİS, EKAP, e-Reçete ve PDF imzalama sistemleriyle tam uyum',
    ],
    requirements: [
      'T.C. Kimlik Kartı veya geçerli kimlik belgesi',
      'e-Devlet şifresi (hızlı online kimlik doğrulama için)',
      'Aktif cep telefonu ve e-posta adresi',
    ],
    deliveryNote: 'Konya Selçuklu ofisimizden 15 dakikada elden teslim veya 81 ile aynı gün kargo.',
    slaLabel: '15 Dk Aktivasyon · 5070 Sayılı Kanun',
    image: TALLSOFT_ASSETS.eimzaToken,
    imageAlt: 'ARKSIGNER USB e-İmza cihazı ve TALLSOFT e-İmza kurulum desteği',
    defaultPackageName: 'e-İmza 1 Yıllık Standart Paket',
  },
  {
    id: 'e-fatura',
    number: '02.',
    kicker: 'GİB Uyumlu · Ön Muhasebe ve Kontör',
    title: 'e-Fatura, e-Arşiv ve e-İrsaliye Çözümleri',
    summary:
      'Gelir İdaresi Başkanlığı mevzuatına tam uyumlu bulut ön muhasebe, e-Fatura, e-Arşiv ve e-SMM altyapısı ile fatura kesme, saklama ve muhasebe entegrasyonlarınızı tek merkezden yönetin.',
    detailDescription:
      'Kağıt, baskı ve kargo maliyetlerini ortadan kaldıran e-Dönüşüm platformumuz; cari hesap takibi, stok yönetimi, otomatik GİB gönderimi ve 10 yıl güvenli dijital arşivleme sunar.',
    highlights: [
      'e-Fatura / e-Arşiv, e-İrsaliye, e-SMM ve e-Müstahsil paketlerinde 2 yıl kullanım süresi',
      'e-Fatura / e-Arşiv ve e-İrsaliye kombinasyonu şeklinde tek kontör paketiyle birlikte kullanım',
      'İhtiyaca göre 100’den 50.000’e kadar esnek kontör paketleri ve sürpriz ücret yok',
      'Mobil ve web üzerinden her yerden fatura ve makbuz düzenleme',
      '10 yıl yasal dijital arşivleme ve muhasebeci aktarım desteği',
    ],
    requirements: [
      'Şahıs firmaları için aktif e-İmza, şirketler için Mali Mühür',
      'Vergi levhası bilgileri',
      'Yetkili kişi iletişim bilgileri',
    ],
    deliveryNote: 'Aktivasyon ve firma tanımlamaları aynı iş günü içinde teknik ekibimizce tamamlanır.',
    slaLabel: '2 Yıl Kullanım · 10 Yıl Arşiv',
    image: TALLSOFT_ASSETS.efaturaBelge,
    imageAlt: 'TALLSOFT e-BELGE e-Fatura, e-Arşiv ve e-İrsaliye çözümleri',
    imageFit: 'contain',
    defaultPackageName: 'e-Fatura Kurumsal 2.500 Kontör',
  },
  {
    id: 'mali-muhur',
    number: '03.',
    kicker: 'Tüzel Kişiler · Kurumsal Dijital Kaşe',
    title: 'Mali Mühür Başvurusu ve Kurulumu',
    summary:
      'Limited ve anonim şirketlerin e-Fatura, e-Arşiv ve e-Defter geçişlerinde zorunlu olan Mali Mühür başvuru, PIN oluşturma ve sürücü kurulum süreçlerini eksiksiz yönlendiriyoruz.',
    detailDescription:
      'Tüzel kişilerin resmi dijital kaşesi niteliğindeki Mali Mühür başvuru takibi, Kamu SM adımları, sertifika kurulumu, PIN belirleme ve GİB portalı başlangıç ayarları aşamalarında hata payını sıfıra indirerek geçiş sürecinizi hızlandırıyoruz.',
    highlights: [
      'Tüzel kişi Mali Mühür başvuru ve ödeme adım danışmanlığı',
      'Cihaz teslimi sonrası PIN oluşturma ve sürücü kurulumu',
      'e-Defter ve GİB portalı başlangıç ayarlarının yapılması',
      'Mali müşavirinizle koordineli e-Dönüşüm geçiş planlaması',
    ],
    requirements: [
      'Şirket vergi kimlik numarası ve ticaret sicil bilgileri',
      'İmza sirküleri ve yetkili kimlik bilgileri',
    ],
    deliveryNote: 'Başvuru süreci aynı gün başlatılır, cihaz tesliminde uzaktan kurulum sağlanır.',
    slaLabel: 'Uçtan Uca Takip · GİB Uyumlu',
    image: TALLSOFT_ASSETS.maliMuhurToken,
    imageAlt: 'Kamu SM TÜBİTAK BİLGEM Mali Mühür USB cihazı',
    imageFit: 'contain',
    defaultPackageName: 'Mali Mühür Başvuru ve Kurulum Desteği',
  },
  {
    id: 'kep',
    number: '04.',
    kicker: 'BTK Yetkili Altyapı · Resmi İletişim',
    title: 'Kayıtlı Elektronik Posta (KEP)',
    summary:
      'Kamu kurumları, ticari iş ortakları ve resmi tebligat süreçlerinizde gönderim ve teslimat zamanı yasal delil niteliği taşıyan KEP hesabı başvuru, aktivasyon ve kurulum desteği sunuyoruz.',
    detailDescription:
      'Resmi yazışmalar, sözleşme bildirimleri, ihtarname ve kurumsal tebligat süreçlerinde 7201 sayılı Tebligat Kanunu ve BTK düzenlemelerine tam uyumlu KEP adresi temin ediyor; e-İmza eşleştirmesi ve kullanım eğitimini aynı gün tamamlıyoruz.',
    highlights: [
      'Bireysel ve kurumsal KEP adresi başvurusu ve aktivasyonu',
      'Gönderim, iletim ve okunma zamanı için yasal delil kaydı',
      'e-İmza ile KEP hesap eşleştirme ve ilk gönderim testi',
      'İhtiyaca uygun ileti paketi ve yıllık yenileme takibi',
    ],
    requirements: [
      'Bireysel başvurular için T.C. Kimlik Kartı ve aktif e-İmza',
      'Kurumsal başvurular için vergi levhası, ticaret sicil gazetesi ve imza sirküleri',
      'Yetkili kişi iletişim bilgileri',
    ],
    deliveryNote: 'Evrak kontrolü ve hesap tanımlaması aynı iş günü içinde uzman ekibimizce tamamlanır.',
    slaLabel: 'Aynı Gün Aktivasyon · BTK Uyumlu',
    image: TALLSOFT_ASSETS.kepLogo,
    imageAlt: 'Kayıtlı Elektronik Posta (K.E.P.) resmi iletişim görseli',
    imageFit: 'contain',
    defaultPackageName: 'KEP (Kayıtlı Elektronik Posta) Başvuru ve Danışmanlık',
  },
  {
    id: 'teknik-destek',
    number: '05.',
    kicker: 'Uzaktan Bağlantı · Özel Yazılım ve Entegrasyon',
    title: 'Teknik Kurulum, Sürücü ve Yazılım Desteği',
    summary:
      'Satış sonrasında da yanınızdayız. Java, Akis, ArkSigner, UYAP ve PDF imzalama kurulumlarından işletmenize özel entegrasyon yazılımlarına kadar doğrudan uzman mühendis desteği sunuyoruz.',
    detailDescription:
      'Kurumsal ekiplerin zaman kaybetmeden çalışabilmesi için telefon ve uzaktan bağlantı üzerinden anlık teknik destek veriyoruz. Ayrıca çok şubeli işletmeler için ERP-e-Dönüşüm köprüleri ve özel iş akışı yazılımları geliştiriyoruz.',
    highlights: [
      'Telefon ve WhatsApp üzerinden doğrudan uzman teknik ekip erişimi',
      'Java, kart okuyucu sürücüsü, UYAP ve e-Devlet tarayıcı yapılandırması',
      'Çoklu personel e-İmza yenileme ve kurumsal takip takvimi',
      'İşletmeye özel web arayüzü, veri entegrasyonu ve otomasyon geliştirme',
    ],
    requirements: [
      'Uzaktan bağlantı aracı (AnyDesk / TeamViewer) erişimi',
      'Kurumsal yazılım projeleri için kısa ihtiyaç analizi görüşmesi',
    ],
    deliveryNote: 'Mevcut TALLSOFT müşterileri için temel e-İmza kurulum desteği ücretsizdir.',
    slaLabel: 'Doğrudan Uzman · Hızlı Müdahale',
    defaultPackageName: 'Kurumsal Toplu Geçiş ve Destek',
  },
];

export const PACKAGES: PackagePlan[] = [
  // E-İmza 1 Yıl
  {
    id: 'eimza-1-yeni',
    category: 'eimza',
    durationYears: 1,
    name: 'e-İmza 1 Yıllık Standart Paket',
    subtitle: 'Bireysel kullanıcılar, avukatlar ve ilk kez e-İmza alacak şahıs firmaları için',
    priceLabel: '1 Yıl Geçerli',
    priceNote: 'USB kart okuyucu ve kurulum dahil · Güncel fiyat teklifiyle',
    features: [
      '1 yıllık BTK onaylı Nitelikli Elektronik Sertifika (Arkİmza)',
      'Yüksek güvenlikli USB akıllı kart okuyucu token dahil',
      'e-Devlet üzerinden hızlı kimlik doğrulama',
      'Ücretsiz uzaktan kurulum ve PDF imzalama testi',
      'Konya ofis elden teslim veya 81 ile aynı gün kargo',
    ],
    actionLabel: '1 Yıllık Paket Seç',
  },
  {
    id: 'eimza-1-yenileme',
    category: 'eimza',
    durationYears: 1,
    name: 'e-İmza 1 Yıllık Yenileme',
    subtitle: 'Mevcut USB token cihazı bulunan kullanıcılar için kesintisiz süre uzatma',
    priceLabel: '1 Yıl Uzatma',
    priceNote: 'Mevcut cihazınızla uyumlu · Uzaktan yükleme destekli',
    features: [
      'Mevcut akıllı kartınıza 1 yıllık yeni sertifika tanımlama',
      'Yeni kargo beklemeden hızlı sertifika yenileme imkanı',
      'UYAP, MERSİS ve GİB uyumluluk kontrolü',
      'Ücretsiz PIN sıfırlama ve tarayıcı ayarı desteği',
    ],
    actionLabel: 'Yenileme Talebi Oluştur',
  },
  // E-İmza 2 Yıl
  {
    id: 'eimza-2-yeni',
    category: 'eimza',
    durationYears: 2,
    name: 'e-İmza 2 Yıllık Avantaj Paketi',
    subtitle: 'Aktif ticari ve mesleki işlemler için dengeli süre ve maliyet avantajı',
    priceLabel: '2 Yıl Geçerli',
    priceNote: 'En sık tercih edilen paket · Kart okuyucu dahil',
    recommended: true,
    features: [
      '2 yıllık BTK onaylı Nitelikli Elektronik Sertifika (Arkİmza)',
      'USB akıllı kart okuyucu ve koruyucu kapak dahil',
      '2 yıl boyunca ücretsiz teknik kurulum ve sürücü desteği',
      'Süre bitiminden 30 gün önce otomatik hatırlatma hizmeti',
      'Konya ofis elden teslim veya ücretsiz hızlı kargo seçeneği',
    ],
    actionLabel: '2 Yıllık Paket Seç',
  },
  {
    id: 'eimza-2-yenileme',
    category: 'eimza',
    durationYears: 2,
    name: 'e-İmza 2 Yıllık Yenileme',
    subtitle: 'Her yıl yenileme takibi yapmadan 2 yıl kesintisiz kullanım',
    priceLabel: '2 Yıl Uzatma',
    priceNote: 'Mevcut cihaz uyumlu · Ekonomik yıllık birim maliyet',
    features: [
      'Mevcut sertifika süresini 2 yıl daha güvenle uzatma',
      'Uzaktan bağlantı ile eksiksiz sertifika aktivasyonu',
      'Windows ve macOS güncellemelerinde teknik destek',
      'Kurumsal faturalandırma ve hızlı belge teslimi',
    ],
    actionLabel: '2 Yıllık Yenileme Seç',
  },
  // E-İmza 3 Yıl
  {
    id: 'eimza-3-yeni',
    category: 'eimza',
    durationYears: 3,
    name: 'e-İmza 3 Yıllık Kurumsal Paket',
    subtitle: 'Şirket ortakları, müdürler ve mali müşavirler için en uzun yasal geçerlilik',
    priceLabel: '3 Yıl Geçerli',
    priceNote: 'En yüksek yıllık tasarruf · Öncelikli teknik destek',
    recommended: true,
    features: [
      '3 yıllık BTK onaylı Nitelikli Elektronik Sertifika (Arkİmza)',
      'Yeni nesil USB akıllı kart okuyucu dahil',
      '3 yıl kesintisiz öncelikli uzaktan kurulum ve destek',
      'Bilgisayar değişikliğinde ücretsiz yeniden kurulum',
      'Aynı gün kargo veya Konya ofisimizden 15 dakikada teslim',
    ],
    actionLabel: '3 Yıllık Paket Seç',
  },
  {
    id: 'eimza-3-yenileme',
    category: 'eimza',
    durationYears: 3,
    name: 'e-İmza 3 Yıllık Yenileme',
    subtitle: 'Uzun dönemli iş sürekliliği isteyen mevcut e-İmza sahipleri için',
    priceLabel: '3 Yıl Uzatma',
    priceNote: 'Yıllık yenileme zahmeti olmadan 3 yıl güvence',
    features: [
      'Mevcut kart okuyucunuzla 3 yıllık sertifika yenileme',
      'Aynı gün uzaktan aktivasyon ve doğrulama testi',
      '3 yıl boyunca ücretsiz teknik yardım hattı',
      'Süre bitimi öncesi planlı kurumsal hatırlatma',
    ],
    actionLabel: '3 Yıllık Yenileme Seç',
  },
  // E-Fatura Kontör
  {
    id: 'efatura-baslangic',
    category: 'efatura',
    name: 'e-Fatura Başlangıç · 500 Kontör',
    subtitle: 'Yeni geçiş yapan şahıs işletmeleri ve küçük ölçekli firmalar için',
    priceLabel: '500 Kontör',
    priceNote: 'e-Fatura + e-Arşiv ortak kullanım · Aktivasyon dahil',
    features: [
      'e-Fatura, e-Arşiv ve e-SMM için geçerli 500 adet belge kontörü',
      'Web ve mobil erişimli kolay fatura kesme paneli',
      'İlk kurulum, firma logosu ve şablon tasarımı desteği',
      '10 yıl yasal GİB uyumlu dijital arşivleme',
    ],
    actionLabel: '500 Kontör Teklifi Al',
  },
  {
    id: 'efatura-kurumsal',
    category: 'efatura',
    name: 'e-Fatura Kurumsal · 2.500 Kontör',
    subtitle: 'Düzenli fatura ve irsaliye kesen KOBİ’ler ve üretim işletmeleri için',
    priceLabel: '2.500 Kontör',
    priceNote: 'Ön muhasebe ve cari takip dahil · Avantajlı birim fiyat',
    recommended: true,
    features: [
      'e-Fatura, e-Arşiv ve e-İrsaliye için 2.500 kontör',
      'Cari hesap, tahsilat ve stok takip modülleri',
      'Muhasebe programlarına Excel ve XML aktarım',
      'Öncelikli telefon ve uzaktan kurulum desteği',
    ],
    actionLabel: '2.500 Kontör Teklifi Al',
  },
  {
    id: 'efatura-yuksek',
    category: 'efatura',
    name: 'e-Fatura Yüksek Hacim · 10.000+ Kontör',
    subtitle: 'E-ticaret siteleri, toptancılar ve çok şubeli şirketler için',
    priceLabel: '10.000+ Kontör',
    priceNote: 'API ve ERP entegrasyon seçeneği ile özel fiyatlandırma',
    features: [
      'Yüksek hacimli işletmelere özel birim kontör maliyeti',
      'Pazaryeri, e-ticaret ve ERP sistemleriyle API entegrasyonu',
      'Çoklu kullanıcı ve şube yetkilendirme altyapısı',
      'Atanmış kurumsal teknik danışman desteği',
    ],
    actionLabel: 'Kurumsal Teklif İste',
  },
  // Mali Mühür & Kurumsal
  {
    id: 'mali-muhur-destek',
    category: 'kurumsal',
    name: 'Mali Mühür Başvuru ve Kurulum Desteği',
    subtitle: 'Limited ve anonim şirketlerin e-Fatura geçişi için uçtan uca rehberlik',
    priceLabel: 'Tüzel Kişi',
    priceNote: 'Başvuru takibi + teslim sonrası kurulum',
    features: [
      'Kamu SM / GİB mali mühür başvuru adımlarının hatasız tamamlanması',
      'Cihaz teslimi sonrası PIN oluşturma ve sürücü kurulumu',
      'GİB portalı ve özel entegratör aktivasyon bağlantısı',
      'Mali müşavirinizle koordineli geçiş planlaması',
    ],
    actionLabel: 'Mali Mühür Başvurusu',
  },
  {
    id: 'kurumsal-toplu',
    category: 'kurumsal',
    name: 'Kurumsal Toplu Geçiş ve Destek',
    subtitle: '5 ve üzeri kullanıcıya sahip şirketler için merkezi e-İmza ve yazılım paketi',
    priceLabel: 'Özel Paket',
    priceNote: 'Kurumsal indirim ve yerinde kurulum (Konya)',
    recommended: true,
    features: [
      'Şirket içi tüm yetkililer için toplu e-İmza temini ve yenileme takibi',
      'Konya içi kurumsal firmalara yerinde kurulum ve teslimat imkanı',
      'e-Fatura, e-İrsaliye ve mevcut ERP yazılım entegrasyonu',
      'Yıllık kurumsal bakım ve öncelikli destek anlaşması',
    ],
    actionLabel: 'Kurumsal Görüşme Planla',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01.',
    title: 'Telefon, WhatsApp veya Ofis Başvurusu',
    duration: '2 Dakika',
    description:
      'İhtiyacınız olan e-İmza, e-Fatura, KEP veya Mali Mühür paketini belirleyerek 0538 929 12 37 üzerinden, WhatsApp hattımızdan ya da ofisimizden bize ulaşın.',
  },
  {
    number: '02.',
    title: 'e-Devlet ile Kimlik Onayı',
    duration: '3 Dakika',
    description:
      'Ekibimizin oluşturduğu başvuru kaydını e-Devlet hesabınız üzerinden güvenle onaylayın; kağıt evrak ve noter zahmeti olmadan süreci tamamlayın.',
  },
  {
    number: '03.',
    title: 'Hızlı Teslimat veya Ofis Alımı',
    duration: 'Aynı Gün',
    description:
      'Konya Selçuklu ofisimizden 15 dakika içinde elden teslim alın ya da Türkiye’nin 81 iline aynı gün sigortalı kargo ile adresinize ulaştıralım.',
  },
  {
    number: '04.',
    title: 'Ücretsiz Uzaktan Kurulum',
    duration: '10 Dakika',
    description:
      'Cihazınız elinize ulaştığında teknik ekibimiz uzaktan bağlanarak sürücüleri, Java ayarlarını ve PDF imzalama aracını kullanıma hazır hale getirir.',
  },
];

export const CLIENT_OUTCOMES: ClientOutcome[] = [
  {
    id: 'outcome-1',
    metric: '14 Dakika',
    metricContext: 'Başvurudan ilk imzalı belgeye geçiş süresi',
    quote:
      'İhale dosyalarımız için acil e-İmza yenilememiz gerekiyordu. Önceki tedarikçimizde günlerce sürücü hatası yaşamıştık; TALLSOFT ekibi aynı gün sertifikamızı aktive edip EKAP ve UYAP ayarlarımızı tek seferde çözdü.',
    personName: 'Mehmet Akif Karahan',
    role: 'Genel Müdür',
    company: 'Karahan Makine ve Otomasyon Ltd. Şti.',
    city: 'Konya OSB',
  },
  {
    id: 'outcome-2',
    metric: '42 Mükellef',
    metricContext: 'Kesintisiz e-Fatura ve e-Arşiv geçişi tamamlandı',
    quote:
      'Mükelleflerimizin e-Fatura ve e-İmza geçişlerinde en büyük sorun satış sonrası destek eksikliğiydi. TALLSOFT ile çalışmaya başladığımızdan beri tüm kurulum ve kontör süreçleri tek telefonla aynı gün sonuçlanıyor.',
    personName: 'Selin Demirbaş',
    role: 'Serbest Muhasebeci Mali Müşavir',
    company: 'Demirbaş Mali Müşavirlik Ofisi',
    city: 'Selçuklu / Konya',
  },
  {
    id: 'outcome-3',
    metric: '%100 Uyum',
    metricContext: '6 şubede merkezi e-İrsaliye ve fatura akışı',
    quote:
      'Farklı illerdeki şubelerimizde kağıt irsaliye ve manuel fatura takibi operasyonumuzu yavaşlatıyordu. TALLSOFT’un sağladığı e-Dönüşüm entegrasyonu sayesinde tüm şubelerimizi aynı hafta içinde dijital sisteme aldık.',
    personName: 'Hakan Özçelik',
    role: 'Operasyon ve Finans Direktörü',
    company: 'Anadolu Yedek Parça Dağıtım A.Ş.',
    city: 'Ankara & Konya',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'TALLSOFT üzerinden alınan e-İmza yasal olarak ıslak imza ile aynı geçerliliğe sahip mi?',
    answer:
      'Evet. TALLSOFT, Bilgi Teknolojileri ve İletişim Kurumu (BTK) tarafından yetkilendirilmiş Elektronik Sertifika Hizmet Sağlayıcısı (Arkİmza) yetkili satıcısıdır. 5070 sayılı Elektronik İmza Kanunu uyarınca nitelikli elektronik imza, kanunların resmi şekle tabi tuttuğu istisnalar dışında ıslak imza ile birebir aynı hukuki sonucu doğurur.',
  },
  {
    id: 'faq-2',
    question: 'Konya dışındayım; e-İmza başvurusu ve teslimatı nasıl ilerliyor?',
    answer:
      'Türkiye’nin 81 ilinden başvuru yapabilirsiniz. Online başvurunuzun ardından kimlik doğrulaması e-Devlet üzerinden dakikalar içinde tamamlanır. Hazırlanan USB akıllı kart okuyucunuz aynı iş günü kargoya verilir ve teslim aldığınızda teknik ekibimiz uzaktan bağlantı ile kurulumu ücretsiz tamamlar.',
  },
  {
    id: 'faq-3',
    question: 'Konya ofisinizden aynı gün elden teslim alabilir miyim?',
    answer:
      'Evet. Selçuklu’daki Hazım Uluşahin İş Merkezi A Blok No: 3E adresindeki ofisimize kimliğinizle gelerek başvurunuzu yaklaşık 15 dakika içinde tamamlayabilir, e-İmza cihazınızı kurulumu yapılmış şekilde hemen teslim alabilirsiniz.',
  },
  {
    id: 'faq-4',
    question: 'e-İmza kurulumu için ekstra teknik destek ücreti ödeyecek miyim?',
    answer:
      'Hayır. TALLSOFT üzerinden temin ettiğiniz tüm e-İmza paketlerinde Windows ve macOS sürücü yükleme, Java/Akis ayarları, UYAP, MERSİS ve PDF imzalama kurulumları ücretsiz teknik destek kapsamındadır.',
  },
  {
    id: 'faq-5',
    question: 'Şahıs firması için e-Fatura geçişinde Mali Mühür mü yoksa e-İmza mı gerekir?',
    answer:
      'Şahıs şirketleri e-Fatura, e-Arşiv ve e-SMM geçiş işlemlerini doğrudan kendi adlarına düzenlenmiş e-İmza ile tamamlayabilir; Mali Mühür almalarına gerek yoktur. Limited ve anonim şirketler gibi tüzel kişilikler için ise Mali Mühür gereklidir ve başvuru sürecinde ekibimiz size uçtan uca rehberlik eder.',
  },
  {
    id: 'faq-6',
    question: 'Mevcut e-İmzamın süresi dolmak üzere, yenileme işlemini nasıl yapabilirim?',
    answer:
      'Sertifika süreniz dolmadan veya dolduktan sonra mevcut USB akıllı kart okuyucunuzla 1, 2 veya 3 yıllık yenileme işlemi gerçekleştirebilirsiniz. Telefon veya WhatsApp hattımızdan bize ulaşmanız yeterlidir; uzman ekibimiz aynı gün dönüş yaparak yenilemenizi tamamlar.',
  },
];
