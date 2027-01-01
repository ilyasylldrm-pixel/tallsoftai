import type { BlogContentBlock, BlogPost } from '../components/BlogPage';
import { KONYA_DISTRICT_BLOG_POSTS } from './konyaDistrictBlogPosts';
import {
  TURKEY_PROVINCES,
  type TurkeyDistrictTuple,
  type TurkeyProvinceData,
} from './turkiyeLocationsData';

export interface BlogLocationMeta {
  kind: 'province' | 'district';
  plate: number;
  plateCode: string;
  provinceName: string;
  provinceSlug: string;
  districtName?: string;
  districtSlug?: string;
  region: string;
  isMetropolitan?: boolean;
  population?: number;
  area?: number;
  isKonyaDetailed?: boolean;
}

const REGION_PROFILES: Record<
  string,
  {
    sectors: string[];
    summary: string;
    recommended: 'e-imza' | 'e-fatura' | 'mali-muhur' | 'kep';
    images: string[];
  }
> = {
  Marmara: {
    sectors: ['Sanayi ve İmalat', 'İhracat ve Dış Ticaret', 'Bilişim, Finans ve Hizmet', 'Lojistik ve E-Ticaret'],
    summary:
      'Türkiye’nin sanayi, finans ve dış ticaret hacminin en yoğun olduğu Marmara Bölgesi’nde hızlı e-İmza yenileme, yüksek hacimli e-Fatura / e-İrsaliye ve kurumsal KEP süreçleri kesintisiz operasyon için kritik öneme sahiptir.',
    recommended: 'e-fatura',
    images: [
      '/assets/blog/kurumsal-sirketler-e-imza.webp',
      '/assets/blog/e-ticaret-e-imza.webp',
      '/assets/blog/e-fatura-nedir.webp',
      '/assets/blog/e-imza-ile-sirket-kurulusu.webp',
    ],
  },
  Ege: {
    sectors: ['Tarım ve Agro-Sanayi', 'Tekstil ve İmalat', 'Turizm ve Konaklama', 'Liman, İhracat ve Lojistik'],
    summary:
      'İhracat odaklı üretim, turizm işletmeciliği ve tarımsal ticaretin öne çıktığı Ege Bölgesi’nde e-İhracat faturası, e-Arşiv, e-Müstahsil makbuzu ve 3 yıllık BTK onaylı e-İmza kullanımı her geçen yıl yaygınlaşmaktadır.',
    recommended: 'e-fatura',
    images: [
      '/assets/blog/e-arsiv-fatura-nedir.webp',
      '/assets/blog/e-imza-kullanim-alanlari.webp',
      '/assets/blog/e-fatura-nedir.webp',
      '/assets/blog/sahis-sirketi-e-imza.webp',
    ],
  },
  Akdeniz: {
    sectors: ['Turizm ve Hizmet', 'Örtüaltı Tarım ve Narenciye', 'Lojistik ve Liman Ticareti', 'İnşaat ve Perakende'],
    summary:
      'Turizm sezonu hareketliliği, seracılık ve ihracat taşımacılığının güçlü olduğu Akdeniz Bölgesi’nde işletmeler için hızlı kargo ile e-İmza temini, e-İrsaliye ve mobil uyumlu e-Arşiv çözümleri büyük kolaylık sağlar.',
    recommended: 'e-imza',
    images: [
      '/assets/blog/e-imza-basvurusu.webp',
      '/assets/blog/e-arsiv-fatura-nedir.webp',
      '/assets/blog/e-ticaret-e-imza.webp',
      '/assets/blog/e-imza-nasil-alinir.webp',
    ],
  },
  'İç Anadolu': {
    sectors: ['Tarım ve Gıda Sanayi', 'İmalat ve Makine', 'Kamu, Hukuk ve Mali Müşavirlik', 'Perakende ve E-Ticaret'],
    summary:
      'Konya merkezli TALLSOFT ofisimize coğrafi olarak en yakın bölge olan İç Anadolu’da; imalat, tarım, hukuk, sağlık ve kamu ihale (EKAP) süreçlerinde aynı gün aktivasyon ve uzman kurulum desteği sunulmaktadır.',
    recommended: 'e-imza',
    images: [
      '/assets/blog/konya-e-imza.webp',
      '/assets/blog/konya-e-fatura.webp',
      '/assets/blog/mali-muhur-nedir-nasil-alinir.webp',
      '/assets/blog/ekap-e-imza.webp',
    ],
  },
  Karadeniz: {
    sectors: ['Fındık, Çay ve Tarım Ticareti', 'Gıda İşleme ve Orman Ürünleri', 'İnşaat ve Turizm', 'Yerel Esnaf ve Kooperatif'],
    summary:
      'Yöresel tarım ticareti, kooperatifçilik, gıda işleme ve hızla büyüyen KOBİ yapısıyla Karadeniz Bölgesi’nde şubeye gitmeden kargo ile e-İmza, e-Müstahsil makbuzu ve uzaktan kurulum desteği zaman kazandırır.',
    recommended: 'e-fatura',
    images: [
      '/assets/blog/e-imza-aktivasyonu.webp',
      '/assets/blog/e-fatura-nedir.webp',
      '/assets/blog/uyap-e-imza.webp',
      '/assets/blog/e-imza-kurulum-rehberi.webp',
    ],
  },
  'Doğu Anadolu': {
    sectors: ['Hayvancılık ve Süt Ürünleri', 'Sınır Ticareti ve Lojistik', 'İnşaat ve Enerji', 'Kamu, Sağlık ve Eğitim'],
    summary:
      'Ulaşım mesafelerinin uzun olabildiği Doğu Anadolu Bölgesi’nde, ilçe ve şehir merkezlerine sigortalı kargo ile gönderilen 3 yıllık e-İmza ve uzaktan bağlantı ile tamamlanan e-Belge aktivasyonları büyük avantaj sağlar.',
    recommended: 'e-imza',
    images: [
      '/assets/blog/e-devlet-ile-e-imza-nasil-alinir.webp',
      '/assets/blog/e-recete-e-imza.webp',
      '/assets/blog/e-imza-nasil-alinir.webp',
      '/assets/blog/mali-muhur-nedir-nasil-alinir.webp',
    ],
  },
  'Güneydoğu Anadolu': {
    sectors: ['Gıda, Hububat ve Tekstil Sanayi', 'İhracat ve Sınır Lojistiği', 'Müteahhitlik ve İnşaat', 'Esnaf ve Toptan Ticaret'],
    summary:
      'Genç girişimcilik, güçlü gıda-tekstil ihracatı ve büyüyen organize sanayi yapısıyla Güneydoğu Anadolu Bölgesi’nde e-İmza, Mali Mühür, e-İhracat faturası ve KEP çözümleri işletmelerin rekabet gücünü artırır.',
    recommended: 'mali-muhur',
    images: [
      '/assets/blog/mali-muhur-nedir-nasil-alinir.webp',
      '/assets/blog/kurumsal-sirketler-e-imza.webp',
      '/assets/blog/e-fatura-nedir.webp',
      '/assets/blog/e-imza-fiyatlari-2026.webp',
    ],
  },
};

const PRODUCT_META: Record<
  'e-imza' | 'e-fatura' | 'mali-muhur' | 'kep',
  { label: string; short: string }
> = {
  'e-imza': {
    label: 'e-İmza Paketini İncele',
    short: '3 Yıllık BTK Onaylı Arkİmza e-İmza',
  },
  'e-fatura': {
    label: 'e-Fatura Paketlerini İncele',
    short: 'e-Fatura, e-Arşiv, e-İrsaliye ve e-Müstahsil',
  },
  'mali-muhur': {
    label: 'Mali Mühür Desteğini İncele',
    short: 'Mali Mühür Başvuru ve Kurulum Desteği',
  },
  kep: {
    label: 'KEP Çözümlerini İncele',
    short: 'Kayıtlı Elektronik Posta (KEP)',
  },
};

function formatPlate(plate: number): string {
  return String(plate).padStart(2, '0');
}

function formatNumber(n?: number): string {
  if (!n || n <= 0) return '—';
  return n.toLocaleString('tr-TR');
}

function getScaleInsight(population: number, isProvince: boolean): string {
  if (isProvince) {
    if (population >= 1_500_000) {
      return 'Yoğun şirket merkezi, hukuk büroları, sağlık kuruluşları ve e-ticaret ekosistemi nedeniyle kurumsal çoklu e-İmza ve yüksek hacimli e-Fatura paketleri en sık tercih edilen çözümlerdir.';
    }
    if (population >= 500_000) {
      return 'Gelişmiş ticari yapısı, organize sanayi alanları ve aktif KOBİ ağı sayesinde e-Fatura, e-İrsaliye, Mali Mühür ve KEP entegrasyonlarına yönelik talep her yıl istikrarlı biçimde artmaktadır.';
    }
    return 'Yerel esnaf, şahıs şirketleri, serbest meslek mensupları ve tarımsal işletmeler için şubeye gitmeden kargo ile teslim edilen e-İmza ve ücretsiz uzaktan kurulum desteği önemli bir kolaylık sunar.';
  }

  if (population >= 250_000) {
    return 'Büyükşehir ölçeğindeki ticaret ve hizmet yoğunluğu nedeniyle şirket yetkilileri, avukatlar, doktorlar ve mali müşavirler için hızlı aktivasyon ve kesintisiz teknik destek kritik öneme sahiptir.';
  }
  if (population >= 75_000) {
    return 'İlçe ekonomisindeki KOBİ’ler, esnaf ve profesyonel ofisler için 3 yıllık e-İmza, 2 yıl kullanım süreli kontör paketleri ve uzaktan kurulum hizmeti operasyonel hız sağlar.';
  }
  return 'İl merkezine gitmeye gerek kalmadan adrese teslim sigortalı kargo ve ücretsiz uzaktan kurulum sayesinde yerel işletmeler, üreticiler ve bireysel kullanıcılar işlemlerini aynı gün planlayabilir.';
}

function getRecommendedForDistrict(
  regionRecommended: 'e-imza' | 'e-fatura' | 'mali-muhur' | 'kep',
  population: number,
  seed: number,
): 'e-imza' | 'e-fatura' | 'mali-muhur' | 'kep' {
  if (population >= 200_000) {
    const options: ('e-imza' | 'e-fatura' | 'mali-muhur' | 'kep')[] = ['e-fatura', 'mali-muhur', 'e-imza', 'kep'];
    return options[seed % options.length];
  }
  if (seed % 5 === 0) return 'e-imza';
  if (seed % 5 === 1) return 'e-fatura';
  return regionRecommended;
}

function pickDate(index: number): { date: string; dateIso: string } {
  const months = [
    { num: '12', label: 'Aralık', days: 30 },
    { num: '11', label: 'Kasım', days: 30 },
    { num: '10', label: 'Ekim', days: 31 },
    { num: '09', label: 'Eylül', days: 30 },
    { num: '08', label: 'Ağustos', days: 31 },
    { num: '07', label: 'Temmuz', days: 31 },
  ];
  const m = months[index % months.length];
  const d = ((index * 7) % Math.min(28, m.days)) + 1;
  const dd = String(d).padStart(2, '0');
  return {
    date: `${d} ${m.label} 2026`,
    dateIso: `2026-${m.num}-${dd}`,
  };
}

function buildProvinceBlocks(province: TurkeyProvinceData): BlogContentBlock[] {
  const profile = REGION_PROFILES[province.region] ?? REGION_PROFILES['İç Anadolu'];
  const plateCode = formatPlate(province.plate);
  const isKonya = province.plate === 42;
  const districtPreview = province.districts
    .slice(0, 12)
    .map(([name]) => name)
    .join(', ');
  const remainingCount = Math.max(0, province.districts.length - 12);

  return [
    {
      type: 'p',
      text: `${province.name} (${plateCode}) ilinde ve bağlı ${province.districts.length} ilçesinde faaliyet gösteren şirketler, şahıs firmaları, serbest meslek mensupları ve bireysel kullanıcılar için dijital belge ve elektronik imza süreçleri artık iş hayatının vazgeçilmez bir parçasıdır. ${province.name}, ${province.region} Bölgesi’nde ${
        province.metro ? 'büyükşehir statüsünde' : 'dinamik il ekonomisiyle'
      } öne çıkar. ${profile.summary}`,
    },
    {
      type: 'h2',
      text: `${province.name} (${plateCode}) Dijital Dönüşüm Özeti ve Sektör İhtiyaçları`,
    },
    {
      type: 'p',
      text: getScaleInsight(province.pop, true),
    },
    {
      type: 'table',
      headers: ['Bilgi Başlığı', `${province.name} Detayı`],
      rows: [
        ['İl / Plaka Kodu', `${province.name} (${plateCode})`],
        ['Coğrafi Bölge', `${province.region} Bölgesi`],
        ['İlçe Sayısı', `${province.districts.length} İlçe`],
        ['Statü', province.metro ? 'Büyükşehir Belediyesi' : 'İl Belediyesi'],
        ['Nüfus (Referans)', formatNumber(province.pop)],
        ['Yüzölçümü', province.area ? `${formatNumber(province.area)} km²` : '—'],
        [
          'Teslimat ve Kurulum',
          isKonya
            ? 'Merkez ilçelerde 15 dk elden teslim; 28 dış ilçede aynı gün kargo ve ücretsiz uzaktan kurulum'
            : 'Türkiye geneli aynı gün sigortalı kargo ve ücretsiz uzaktan kurulum desteği',
        ],
      ],
    },
    {
      type: 'ul',
      items: profile.sectors.map(
        (sector) => `${sector}: ${province.name} genelinde e-İmza, e-Fatura / e-Arşiv ve hızlı uzaktan teknik destek uyumu`,
      ),
    },
    {
      type: 'h2',
      text: `${province.name} İlinde Sunduğumuz Başlıca e-Dönüşüm Hizmetleri`,
    },
    {
      type: 'table',
      headers: ['Hizmet', 'Kullanım Alanı', 'Süre ve Aktivasyon'],
      rows: [
        [
          'e-İmza (Arkİmza)',
          'e-Devlet, UYAP, EKAP, MERSİS, e-Reçete ve resmi PDF imzalama',
          isKonya ? '3 Yıl · 15 Dk Elden Teslim / Kargo' : '3 Yıl · Aynı Gün Sigortalı Kargo',
        ],
        [
          'e-Fatura / e-Arşiv / e-İrsaliye',
          'Şahıs işletmeleri, KOBİ’ler, e-Ticaret satıcıları ve kurumsal şirketler',
          '2 Yıl Geçerli Kontör · Aynı Gün Aktivasyon',
        ],
        [
          'e-SMM ve e-Müstahsil',
          'Avukat, doktor, mali müşavir, danışman ve tarımsal alım yapan işletmeler',
          'GİB Uyumlu · Uzaktan Kurulum Dahil',
        ],
        [
          'Mali Mühür Başvuru Desteği',
          'Limited ve Anonim Şirketler için tüzel kişi e-Fatura ve e-Defter süreçleri',
          '3 Yıl · Kamu SM Takip & Teknik Destek',
        ],
        [
          'KEP (Kayıtlı Elektronik Posta)',
          'Resmi ihtarname, tebligat, İK yazışmaları ve kamu ihale süreçleri',
          '1–3 Yıl · Aynı Gün Hesap Açılışı',
        ],
      ],
    },
    {
      type: 'h2',
      text: `${province.name} İline Bağlı İlçeler (${province.districts.length} İlçe)`,
    },
    {
      type: 'p',
      text: `${province.name} ili sınırları içindeki ${districtPreview}${
        remainingCount > 0 ? ` ve diğer ${remainingCount} ilçe dahil` : ''
      } toplam ${province.districts.length} ilçenin tamamına e-İmza, e-Fatura, Mali Mühür ve KEP hizmeti sunuyoruz. Sayfanın altındaki ilçe rehberleri listesinden doğrudan ilçenize özel rehbere geçebilirsiniz.`,
    },
    {
      type: 'h2',
      text: `${province.name} e-İmza ve e-Fatura Başvuru Adımları`,
    },
    {
      type: 'ol',
      items: [
        'İhtiyacınıza uygun e-İmza, e-Fatura kontör paketi, Mali Mühür destek hizmeti veya KEP çözümünü sepetinize ekleyin.',
        'Fatura ve teslimat bilgilerinizi girerek Paycell 3D Secure tek çekim kredi kartı veya Banka Havalesi / EFT ile siparişinizi tamamlayın.',
        isKonya
          ? 'Konya Selçuklu’daki Hazım Uluşahin İş Merkezi A Blok No: 3E ofisimizde 15 dakikada elden teslim alabilir veya merkez dışı ilçelere aynı gün kargo talep edebilirsiniz.'
          : `${province.name} ilindeki adresinize aynı gün sigortalı kargo ile gönderim yapılır; token cihazınız elinize ulaştığında 0538 929 12 37 destek hattımızdan ücretsiz uzaktan kurulum başlatılır.`,
        'Sürücü kurulumu, PIN belirleme ve GİB / UYAP / e-Devlet testleri uzman ekibimizle birlikte tamamlanır.',
      ],
    },
    {
      type: 'h2',
      text: 'Gerekli Belgeler ve Destek Bilgileri',
    },
    {
      type: 'ul',
      items: [
        'e-İmza için: Geçerli T.C. Kimlik Kartı ve hızlı doğrulama için e-Devlet şifresi.',
        'e-Fatura / e-Arşiv için: Güncel vergi levhası ve yetkili cep telefonu / e-posta bilgisi.',
        'Mali Mühür ve Kurumsal KEP için: Vergi levhası, imza sirküleri ve MERSİS / VKN bilgileri.',
        'Çalışma Saatleri: Pazartesi – Cumartesi · 09:00 – 18:30 · 0538 929 12 37 · destek@tallsoft.com.tr',
      ],
    },
  ];
}

function buildDistrictBlocks(
  province: TurkeyProvinceData,
  district: TurkeyDistrictTuple,
): BlogContentBlock[] {
  const [districtName, , districtPop, districtArea] = district;
  const profile = REGION_PROFILES[province.region] ?? REGION_PROFILES['İç Anadolu'];
  const plateCode = formatPlate(province.plate);

  return [
    {
      type: 'p',
      text: `${province.name} ilinin ${districtName} ilçesinde faaliyet gösteren işletmeler, şirket yöneticileri, serbest meslek mensupları ve bireysel kullanıcılar için dijital dönüşüm süreçleri zamandan ve maliyetten tasarruf etmenin en pratik yoludur. ${profile.summary}`,
    },
    {
      type: 'h2',
      text: `${districtName} (${province.name}) İlçesinde e-İmza ve e-Belge İhtiyaçları`,
    },
    {
      type: 'p',
      text: getScaleInsight(districtPop, false),
    },
    {
      type: 'table',
      headers: ['Bilgi Başlığı', `${districtName} / ${province.name}`],
      rows: [
        ['İlçe / İl', `${districtName} / ${province.name} (${plateCode})`],
        ['Bölge', `${province.region} Bölgesi`],
        ['Nüfus (Referans)', formatNumber(districtPop)],
        ['Yüzölçümü', districtArea ? `${formatNumber(districtArea)} km²` : '—'],
        ['Kargo ve Gönderim', 'Türkiye geneli aynı gün sigortalı kargo'],
        ['Teknik Kurulum', 'Ücretsiz uzaktan bağlantı ile kurulum ve aktivasyon'],
      ],
    },
    {
      type: 'ul',
      items: profile.sectors.map(
        (sector) => `${sector}: ${districtName} bölgesindeki işletmeler için e-İmza, e-Fatura ve KEP uyumluluğu`,
      ),
    },
    {
      type: 'h2',
      text: `${districtName} İlçesine Özel Hizmet ve Paket Özeti`,
    },
    {
      type: 'table',
      headers: ['Hizmet', 'Kimler İçin?', 'Süre / Teslimat'],
      rows: [
        [
          'e-İmza (Arkİmza)',
          'Şirket yetkilileri, avukatlar, doktorlar, mühendisler ve bireysel kullanıcılar',
          '3 Yıl · USB Dahil · Aynı Gün Kargo',
        ],
        [
          'e-Fatura / e-Arşiv / e-İrsaliye',
          'Şahıs şirketleri, KOBİ’ler, e-Ticaret ve toptan ticaret işletmeleri',
          '2 Yıl Geçerli Kontör · Aynı Gün Aktivasyon',
        ],
        [
          'Mali Mühür Başvuru Desteği',
          'Limited ve Anonim Şirketler (e-Defter & tüzel kişi e-Fatura)',
          '3 Yıl · Kamu SM Takip & Destek',
        ],
        [
          'KEP (Kayıtlı Elektronik Posta)',
          'Resmi tebligat, İK yazışması ve kamu ihale süreçleri',
          '1–3 Yıl · Aynı Gün Hesap Açılışı',
        ],
      ],
    },
    {
      type: 'h2',
      text: `${districtName} İlçesinden Nasıl Başvuru Yapılır?`,
    },
    {
      type: 'ol',
      items: [
        'İhtiyacınız olan e-İmza, e-Fatura kontör paketi, Mali Mühür veya KEP hizmetini web sitemizden sepetinize ekleyin.',
        `${districtName} / ${province.name} fatura ve teslimat adres bilgilerinizi doldurarak Paycell 3D Secure tek çekim kredi kartı veya Banka Havalesi / EFT ile siparişinizi onaylayın.`,
        'Token cihazınız aynı gün sigortalı kargo ile adresinize sevk edilir; e-Fatura ve KEP başvurularınız aynı gün dijital olarak başlatılır.',
        'Teslimat sonrasında 0538 929 12 37 destek hattımızdan ücretsiz uzaktan bağlantı kurulumu, sürücü yükleme ve PIN aktivasyon testlerinizi tamamlayın.',
      ],
    },
    {
      type: 'h2',
      text: 'Başvuru Belgeleri ve İletişim',
    },
    {
      type: 'ul',
      items: [
        'e-İmza: Geçerli T.C. Kimlik Kartı ve hızlı kimlik doğrulama için e-Devlet şifresi.',
        'e-Fatura / e-Arşiv: Güncel vergi levhası, yetkili telefon ve e-posta bilgisi.',
        'Mali Mühür / KEP: Vergi levhası, imza sirküleri ve MERSİS / VKN numarası.',
        'Destek Hattı: 0538 929 12 37 · destek@tallsoft.com.tr · Pazartesi – Cumartesi 09:00 – 18:30',
      ],
    },
  ];
}

// 1) All 81 Provincial Hub Guides (01 Adana .. 81 Düzce)
export const TURKEY_PROVINCE_BLOG_POSTS: BlogPost[] = TURKEY_PROVINCES.map((province, index) => {
  const plateCode = formatPlate(province.plate);
  const profile = REGION_PROFILES[province.region] ?? REGION_PROFILES['İç Anadolu'];
  const productId = province.plate === 42 ? 'e-imza' : profile.recommended;
  const productMeta = PRODUCT_META[productId];
  const { date, dateIso } = pickDate(index);
  const image = profile.images[index % profile.images.length];
  const slug = `${province.slug}-e-imza-e-fatura-mali-muhur-rehberi`;

  return {
    id: `il-${plateCode}-${province.slug}`,
    slug,
    category: 'il-rehberleri',
    categoryLabel: `${plateCode} · ${province.name}`,
    title: `${province.name} e-İmza, e-Fatura ve Mali Mühür Rehberi (${province.districts.length} İlçe)`,
    excerpt: `${province.name} (${plateCode}) ve bağlı ${province.districts.length} ilçesi için 3 yıllık BTK onaylı e-İmza, e-Fatura/e-Arşiv, Mali Mühür, KEP, sigortalı kargo ve ücretsiz kurulum rehberi.`,
    date,
    dateIso,
    readTime: '5 dk okuma',
    author: 'TALLSOFT Ekibi',
    image,
    imageAlt: `${province.name} e-İmza, e-Fatura ve Mali Mühür Rehberi`,
    sourceUrl: `https://www.tallsoft.com.tr/#/blog/${slug}`,
    relatedProductId: productId,
    relatedProductLabel: productMeta.label,
    blocks: [],
    resolveBlocks: () => buildProvinceBlocks(province),
    location: {
      kind: 'province',
      plate: province.plate,
      plateCode,
      provinceName: province.name,
      provinceSlug: province.slug,
      region: province.region,
      isMetropolitan: province.metro,
      population: province.pop,
      area: province.area,
    },
    searchText: `${plateCode} ${province.name} ${province.region} ili il rehberi ${province.districts.map((d) => d[0]).join(' ')} e-imza e-fatura mali mühür kep`.toLocaleLowerCase('tr-TR'),
  };
});

// 2) Enrich existing 31 detailed Konya district posts with location metadata
const konyaProvince = TURKEY_PROVINCES.find((p) => p.plate === 42);
const konyaDistrictPopMap = new Map<string, [number, number]>(
  (konyaProvince?.districts ?? []).map(([, dSlug, pop, area]) => [dSlug, [pop, area]]),
);

export const ENRICHED_KONYA_DISTRICT_POSTS: BlogPost[] = KONYA_DISTRICT_BLOG_POSTS.map((post) => {
  const rawDistrictSlug = post.id.replace(/^konya-ilce-/, '');
  const districtName = post.categoryLabel.replace(/^Konya\s*·\s*/, '');
  const [pop, area] = konyaDistrictPopMap.get(rawDistrictSlug) ?? [0, 0];

  return {
    ...post,
    location: {
      kind: 'district',
      plate: 42,
      plateCode: '42',
      provinceName: 'Konya',
      provinceSlug: 'konya',
      districtName,
      districtSlug: rawDistrictSlug,
      region: 'İç Anadolu',
      population: pop,
      area,
      isKonyaDetailed: true,
    },
    searchText: `42 konya ${districtName} iç anadolu ilçe ${post.title} ${post.excerpt}`.toLocaleLowerCase('tr-TR'),
  };
});

// 3) Remaining 942 District Guides across the other 80 provinces
let runningIdx = 0;
export const OTHER_TURKEY_DISTRICT_BLOG_POSTS: BlogPost[] = TURKEY_PROVINCES.flatMap((province) => {
  if (province.plate === 42) return [];
  const plateCode = formatPlate(province.plate);
  const profile = REGION_PROFILES[province.region] ?? REGION_PROFILES['İç Anadolu'];

  return province.districts.map((district) => {
    const [districtName, districtSlug, districtPop, districtArea] = district;
    const idx = runningIdx++;
    const productId = getRecommendedForDistrict(profile.recommended, districtPop, idx);
    const productMeta = PRODUCT_META[productId];
    const { date, dateIso } = pickDate(idx);
    const image = profile.images[idx % profile.images.length];
    const slug = `${province.slug}-${districtSlug}-e-imza-e-fatura-rehberi`;

    return {
      id: `ilce-${plateCode}-${province.slug}-${districtSlug}`,
      slug,
      category: 'ilce-rehberleri',
      categoryLabel: `${province.name} · ${districtName}`,
      title: `${districtName} (${province.name}) e-İmza, e-Fatura ve Mali Mühür Rehberi`,
      excerpt: `${province.name} ili ${districtName} ilçesindeki işletmeler ve bireysel kullanıcılar için e-İmza, e-Fatura/e-Arşiv, Mali Mühür ve KEP başvuru, kargo ve ücretsiz uzaktan kurulum rehberi.`,
      date,
      dateIso,
      readTime: '4 dk okuma',
      author: 'TALLSOFT Ekibi',
      image,
      imageAlt: `${districtName} ${province.name} e-İmza ve e-Fatura Rehberi`,
      sourceUrl: `https://www.tallsoft.com.tr/#/blog/${slug}`,
      relatedProductId: productId,
      relatedProductLabel: productMeta.label,
      blocks: [],
      resolveBlocks: () => buildDistrictBlocks(province, district),
      location: {
        kind: 'district',
        plate: province.plate,
        plateCode,
        provinceName: province.name,
        provinceSlug: province.slug,
        districtName,
        districtSlug,
        region: province.region,
        population: districtPop,
        area: districtArea,
      },
      searchText: `${plateCode} ${province.name} ${districtName} ${province.region} ilçe e-imza e-fatura mali mühür kep`.toLocaleLowerCase('tr-TR'),
    };
  });
});

export function getPostBlocks(post: BlogPost): BlogContentBlock[] {
  if (post.blocks && post.blocks.length > 0) return post.blocks;
  if (post.resolveBlocks) return post.resolveBlocks();
  return [];
}

export function getProvinceSlug(provinceSlug: string): string {
  return `${provinceSlug}-e-imza-e-fatura-mali-muhur-rehberi`;
}

export function getDistrictSlug(provinceSlug: string, districtSlug: string): string {
  if (provinceSlug === 'konya') {
    return `konya-${districtSlug}-e-imza-e-fatura-rehberi`;
  }
  return `${provinceSlug}-${districtSlug}-e-imza-e-fatura-rehberi`;
}

export { TURKEY_PROVINCES };
