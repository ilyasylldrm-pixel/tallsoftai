import type { BlogContentBlock, BlogPost } from '../components/BlogPage';

interface KonyaDistrictSpec {
  name: string;
  slug: string;
  isCentral: boolean;
  region: string;
  distanceNote: string;
  sectors: string[];
  highlight: string;
  localNeed: string;
  recommendedProduct: 'e-imza' | 'e-fatura' | 'mali-muhur' | 'kep';
  image: string;
}

const PRODUCT_META: Record<
  KonyaDistrictSpec['recommendedProduct'],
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

const KONYA_DISTRICTS: KonyaDistrictSpec[] = [
  {
    name: 'Selçuklu',
    slug: 'selcuklu',
    isCentral: true,
    region: 'Merkez İlçe',
    distanceNote: 'TALLSOFT ofisimizin bulunduğu merkez ilçe (Hazım Uluşahin İş Merkezi)',
    sectors: ['Organize Sanayi ve İmalat', 'Yazılım ve Hizmet', 'Hukuk ve Mali Müşavirlik', 'Sağlık ve Klinik'],
    highlight: 'Konya’nın en yoğun ticaret, sanayi ve profesyonel hizmet merkezidir.',
    localNeed:
      'Selçuklu’daki şirketler, avukatlar, doktorlar ve mali müşavirler için 15 dakikada elden teslim e-İmza, aynı gün GİB aktivasyonlu e-Fatura ve yüz yüze kurulum desteği büyük hız sağlar.',
    recommendedProduct: 'e-imza',
    image: '/assets/blog/konya-e-imza.webp',
  },
  {
    name: 'Meram',
    slug: 'meram',
    isCentral: true,
    region: 'Merkez İlçe',
    distanceNote: 'Konya merkez sınırları içinde, ofisimizden ücretsiz teslim ve 15 dk aktivasyon',
    sectors: ['Esnaf ve Perakende', 'İnşaat ve Mimarlık', 'Eğitim ve Sağlık', 'Gıda ve Tarım Ticareti'],
    highlight: 'Yerleşik esnaf kültürü, sağlık kuruluşları ve yeni yatırım projeleriyle öne çıkar.',
    localNeed:
      'Meram’daki işletmeler ve serbest meslek sahipleri UYAP, e-Devlet, e-Reçete ve e-Arşiv süreçlerinde ek kargo ücreti olmadan hızlı e-İmza ve kurulum hizmeti alabilir.',
    recommendedProduct: 'e-fatura',
    image: '/assets/blog/konya-e-fatura.webp',
  },
  {
    name: 'Karatay',
    slug: 'karatay',
    isCentral: true,
    region: 'Merkez İlçe',
    distanceNote: 'Konya merkez sınırları içinde, kargo ücreti alınmadan aynı gün teslimat',
    sectors: ['Büsan ve Sanayi Siteleri', 'Otomotiv Yedek Parça', 'Lojistik ve Nakliyat', 'Toptan Ticaret'],
    highlight: 'Sanayi siteleri, lojistik depolar ve imalat atölyeleriyle Konya ekonomisinin üretim üssüdür.',
    localNeed:
      'Karatay’daki imalatçı ve toptancılar için e-İrsaliye, e-Fatura, Mali Mühür ve çoklu kullanıcı e-İmza çözümleri operasyonları kesintisiz hale getirir.',
    recommendedProduct: 'mali-muhur',
    image: '/assets/blog/mali-muhur-nedir-nasil-alinir.webp',
  },
  {
    name: 'Ahırlı',
    slug: 'ahirli',
    isCentral: false,
    region: 'Güneybatı Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Tarım ve Hayvancılık', 'Süt ve Yem Üretimi', 'Yerel Esnaf', 'Kooperatifçilik'],
    highlight: 'Tarım ve hayvancılığa dayalı yerel ekonomisiyle aile işletmeleri ve kooperatifler yaygındır.',
    localNeed:
      'Ahırlı’daki üreticiler ve esnaflar Konya merkezine gitmeden kargo ile e-İmza alabilir, e-Müstahsil makbuzu ve e-Arşiv fatura kurulumunu uzaktan tamamlayabilir.',
    recommendedProduct: 'e-fatura',
    image: '/assets/blog/e-fatura-nedir.webp',
  },
  {
    name: 'Akören',
    slug: 'akoren',
    isCentral: false,
    region: 'Güney Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Tahıl ve Bakliyat Tarımı', 'Küçük Ölçekli Ticaret', 'Hayvancılık', 'Hizmet Sektörü'],
    highlight: 'Konya ovasının verimli tarım geçiş noktasında yer alan gelişen bir ilçedir.',
    localNeed:
      'Akören’deki işletme sahipleri ve çiftçi birlikleri için 3 yıllık USB dahil e-İmza ve 2 yıl kullanım süreli kontör paketleri maliyet avantajı sunar.',
    recommendedProduct: 'e-imza',
    image: '/assets/blog/e-imza-basvurusu.webp',
  },
  {
    name: 'Akşehir',
    slug: 'aksehir',
    isCentral: false,
    region: 'Batı Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Kiraz ve Meyve İhracatı', 'Organize Sanayi', 'Gıda İşleme', 'Turizm ve Hizmet'],
    highlight: 'Tarihi dokusu, sanayi bölgesi ve ihracat odaklı tarım üretimiyle bölgesel bir çekim merkezidir.',
    localNeed:
      'Akşehir’deki ihracatçı ve sanayiciler için e-İhracat faturası, e-İrsaliye, Mali Mühür ve KEP hesabı süreçlerinde hızlı dijital aktivasyon sağlanır.',
    recommendedProduct: 'e-fatura',
    image: '/assets/blog/konya-e-fatura.webp',
  },
  {
    name: 'Altınekin',
    slug: 'altinekin',
    isCentral: false,
    region: 'Kuzey Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Hububat ve Şeker Pancarı', 'Tarım Makineleri', 'Lojistik', 'Yerel Ticaret'],
    highlight: 'Geniş tarım arazileri ve Konya-Ankara aksındaki konumuyla güçlü bir üretim noktasıdır.',
    localNeed:
      'Altınekin’deki tarım işletmeleri ve bayiler için e-Müstahsil, e-Fatura ve uzaktan kurulumlu e-İmza çözümleri zaman kaybını ortadan kaldırır.',
    recommendedProduct: 'e-imza',
    image: '/assets/blog/e-imza-kurulum-rehberi.webp',
  },
  {
    name: 'Beyşehir',
    slug: 'beysehir',
    isCentral: false,
    region: 'Göller Yöresi / Batı Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Savunma ve Av Sanayi', 'Balıkçılık ve Gıda', 'Turizm ve Konaklama', 'Otomotiv Yan Sanayi'],
    highlight: 'Av tüfeği ve makine sanayisi ile Beyşehir Gölü turizminin birleştiği güçlü bir ekonomiye sahiptir.',
    localNeed:
      'Beyşehir’deki üretici firmalar ve oteller için kurumsal KEP, e-İrsaliye, Mali Mühür ve çoklu e-İmza yönetimi aynı gün uzaktan devreye alınır.',
    recommendedProduct: 'mali-muhur',
    image: '/assets/blog/mali-muhur-nedir-nasil-alinir.webp',
  },
  {
    name: 'Bozkır',
    slug: 'bozkir',
    isCentral: false,
    region: 'Güney Konya / Toroslar',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Tahin ve Gıda İmalatı', 'Arıcılık ve Bal', 'İnşaat ve Taahhüt', 'Esnaf ve Kooperatif'],
    highlight: 'Coğrafi işaretli tahin üretimi, gıda esnafı ve doğa ticaretiyle öne çıkar.',
    localNeed:
      'Bozkır’daki gıda üreticileri, kooperatifler ve e-ticaret yapan esnaflar için e-Arşiv, e-Fatura ve aynı gün kargolu e-İmza kurulumu büyük kolaylık sağlar.',
    recommendedProduct: 'e-fatura',
    image: '/assets/blog/konya-e-fatura.webp',
  },
  {
    name: 'Cihanbeyli',
    slug: 'cihanbeyli',
    isCentral: false,
    region: 'Kuzey Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Tuz ve Madencilik', 'Büyük Ölçekli Tarım', 'Nakliyat ve Lojistik', 'Hayvancılık'],
    highlight: 'Tuz Gölü havzası ve geniş tarımsal üretim kapasitesiyle yüksek sevkiyat hacmine sahiptir.',
    localNeed:
      'Cihanbeyli’deki nakliyat, tarım ve maden işletmeleri için e-İrsaliye, e-Müstahsil ve kesintisiz e-İmza desteği resmi belgelerin hızlı onayını sağlar.',
    recommendedProduct: 'e-fatura',
    image: '/assets/blog/e-fatura-nedir.webp',
  },
  {
    name: 'Çeltik',
    slug: 'celtik',
    isCentral: false,
    region: 'Kuzeybatı Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Tarım ve Sulama', 'Büyükbaş Hayvancılık', 'Yem ve Tahıl Ticareti', 'Yerel İşletmeler'],
    highlight: 'Kuzeybatı ucundaki konumu nedeniyle dijital kamu ve vergi işlemlerini uzaktan yürütmek kritik önem taşır.',
    localNeed:
      'Çeltik’teki mükelleflerin Konya merkezine gelmesine gerek kalmadan e-İmza kargo teslimi ve canlı bağlantı ile kurulum desteği sağlanır.',
    recommendedProduct: 'e-imza',
    image: '/assets/blog/konya-e-imza.webp',
  },
  {
    name: 'Çumra',
    slug: 'cumra',
    isCentral: false,
    region: 'Güney Konya Ovası',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Şeker ve Gıda Sanayi', 'Tohumculuk ve Tarım', 'Enerji ve Biyogaz', 'Tarım Makineleri'],
    highlight: 'Türkiye’nin en önemli tarımsal sanayi merkezlerinden biri olup yoğun fatura trafiğine sahiptir.',
    localNeed:
      'Çumra’daki tarım şirketleri, bayiler ve müteahhitler için yüksek baremli e-Fatura kontör paketleri, e-İrsaliye ve Mali Mühür çözümleri idealdir.',
    recommendedProduct: 'e-fatura',
    image: '/assets/blog/konya-e-fatura.webp',
  },
  {
    name: 'Derbent',
    slug: 'derbent',
    isCentral: false,
    region: 'Batı Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Kış ve Doğa Turizmi', 'Hayvancılık', 'İnşaat ve Konaklama', 'Yerel Esnaf'],
    highlight: 'Aladağ kayak ve doğa turizmi potansiyeliyle hizmet ve konaklama işletmeleri artmaktadır.',
    localNeed:
      'Derbent’teki işletmeler için uzaktan kurulumlu 3 yıllık e-İmza, e-Arşiv portalı ve belediye/EKAP süreçlerinde hızlı dijital imza desteği verilir.',
    recommendedProduct: 'e-imza',
    image: '/assets/blog/e-imza-basvurusu.webp',
  },
  {
    name: 'Derebucak',
    slug: 'derebucak',
    isCentral: false,
    region: 'Güneybatı Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Tarım ve Ormancılık', 'Doğa Turizmi', 'Küçük Ölçekli Esnaf', 'Hayvancılık'],
    highlight: 'Konya-Antalya güzergâhında gelişen doğa turizmi ve yerel ticaretiyle öne çıkar.',
    localNeed:
      'Derebucak’taki işletme ve serbest meslek sahipleri aynı gün kargo ile e-İmza teslim alıp tüm sürücü kurulumlarını uzaktan destekle dakikalar içinde tamamlar.',
    recommendedProduct: 'e-imza',
    image: '/assets/blog/e-imza-kurulum-rehberi.webp',
  },
  {
    name: 'Doğanhisar',
    slug: 'doganhisar',
    isCentral: false,
    region: 'Batı Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Tarım ve Hayvancılık', 'Süt Ürünleri', 'İnşaat ve Nakliyat', 'Yerel Esnaf'],
    highlight: 'Tarımsal üretim ve yerel ticari işletmelerin düzenli e-Belge ihtiyacına sahiptir.',
    localNeed:
      'Doğanhisar’da e-Fatura geçişi, e-İmza yenileme ve Kamu SM Mali Mühür takip işlemleri TALLSOFT uzman ekibi tarafından uzaktan yürütülür.',
    recommendedProduct: 'e-fatura',
    image: '/assets/blog/e-fatura-nedir.webp',
  },
  {
    name: 'Emirgazi',
    slug: 'emirgazi',
    isCentral: false,
    region: 'Doğu Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Büyükbaş ve Küçükbaş Hayvancılık', 'Süt ve Yem Üretimi', 'Tarım', 'Yerel Ticaret'],
    highlight: 'Hayvancılık ve yem üretiminin yoğun olduğu doğu Konya ilçelerinden biridir.',
    localNeed:
      'Emirgazi’deki çiftlik işletmeleri ve tüccarlar için e-Müstahsil makbuzu, e-Fatura ve güvenli e-İmza çözümleri kargo ve uzaktan destekle sunulur.',
    recommendedProduct: 'e-fatura',
    image: '/assets/blog/e-fatura-nedir.webp',
  },
  {
    name: 'Ereğli',
    slug: 'eregli',
    isCentral: false,
    region: 'Doğu Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Süt ve Gıda Sanayi', 'Tekstil ve OSB', 'Meyvecilik ve Tarım', 'Ticaret ve Hizmet'],
    highlight: 'Konya’nın en büyük ilçe ekonomilerinden biri olup güçlü OSB ve gıda fabrikalarına sahiptir.',
    localNeed:
      'Ereğli’deki kurumsal firmalar, mali müşavirler ve avukatlar için Mali Mühür, yüksek hacimli e-Fatura/e-İrsaliye kontörleri ve kurumsal KEP aynı gün devreye alınır.',
    recommendedProduct: 'mali-muhur',
    image: '/assets/blog/mali-muhur-nedir-nasil-alinir.webp',
  },
  {
    name: 'Güneysınır',
    slug: 'guneysinir',
    isCentral: false,
    region: 'Güney Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Tarım ve Bağcılık', 'Hayvancılık', 'Yerel Ticaret', 'İnşaat'],
    highlight: 'Gelişen tarım işletmeleri ve yerel hizmet esnafıyla istikrarlı bir ticari yapıya sahiptir.',
    localNeed:
      'Güneysınır’da e-İmza başvurusu, PIN bloke kaldırma ve e-Arşiv fatura portalı kurulumu kargo ve ücretsiz uzaktan teknik destekle hızla tamamlanır.',
    recommendedProduct: 'e-imza',
    image: '/assets/blog/konya-e-imza.webp',
  },
  {
    name: 'Hadim',
    slug: 'hadim',
    isCentral: false,
    region: 'Güney Konya / Toroslar',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Meyvecilik ve Kiraz Üretimi', 'Soğuk Hava Depoculuğu', 'Turizm', 'Yerel Esnaf'],
    highlight: 'Hadim kirazı, meyvecilik ve soğuk zincir ticaretiyle öne çıkan dağ ilçesidir.',
    localNeed:
      'Hadim’deki üretici birlikleri, tüccarlar ve soğuk hava depoları için e-Müstahsil, e-İrsaliye ve e-İmza çözümleri sezonda kesintisiz fatura düzenlemeyi sağlar.',
    recommendedProduct: 'e-fatura',
    image: '/assets/blog/konya-e-fatura.webp',
  },
  {
    name: 'Halkapınar',
    slug: 'halkapinar',
    isCentral: false,
    region: 'Güneydoğu Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Tarım ve Su Ürünleri', 'Hayvancılık', 'Doğa Turizmi', 'Küçük İşletmeler'],
    highlight: 'İvriz ve doğal kaynakları çevresinde tarım ile doğa turizminin birlikte geliştiği ilçedir.',
    localNeed:
      'Halkapınar’daki esnaf ve işletmeler için uzaktan kurulumlu e-İmza ve basit arayüzlü e-Arşiv/e-Fatura web portalı ile dijital geçiş zahmetsizdir.',
    recommendedProduct: 'e-imza',
    image: '/assets/blog/e-imza-basvurusu.webp',
  },
  {
    name: 'Hüyük',
    slug: 'huyuk',
    isCentral: false,
    region: 'Batı Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Çilek Üretimi ve İhracatı', 'Tarım ve Kooperatifçilik', 'Gıda Paketleme', 'Yerel Esnaf'],
    highlight: 'Hüyük çileği ile ulusal ve uluslararası pazara ulaşan aktif bir üretim ilçesidir.',
    localNeed:
      'Hüyük’teki üreticiler, paketleme tesisleri ve kooperatifler için e-Müstahsil, e-İrsaliye, e-Fatura ve hızlı kargolu e-İmza kurulumu sunulur.',
    recommendedProduct: 'e-fatura',
    image: '/assets/blog/e-fatura-nedir.webp',
  },
  {
    name: 'Ilgın',
    slug: 'ilgin',
    isCentral: false,
    region: 'Batı Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Termal Turizm ve Oteller', 'Şeker ve Tarım Sanayi', 'Lojistik', 'Ticaret'],
    highlight: 'Kaplıcaları, tarıma dayalı sanayisi ve geçiş güzergâhındaki ticari hacmiyle öne çıkar.',
    localNeed:
      'Ilgın’daki oteller, şirketler ve serbest meslek erbabı için e-Fatura/e-Arşiv, Mali Mühür ve KEP başvuruları aynı gün uzaktan destekle yürütülür.',
    recommendedProduct: 'mali-muhur',
    image: '/assets/blog/mali-muhur-nedir-nasil-alinir.webp',
  },
  {
    name: 'Kadınhanı',
    slug: 'kadinhani',
    isCentral: false,
    region: 'Kuzeybatı Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Tahıl ve Un Sanayi', 'Tarım Makineleri', 'Hayvancılık', 'Ticaret ve Hizmet'],
    highlight: 'Konya-Afyon güzergâhında güçlü tarım ve gıda işleme işletmelerine sahiptir.',
    localNeed:
      'Kadınhanı’ndaki işletmeler için e-İrsaliye, 2 yıl geçerli kontör paketleri ve 3 yıllık e-İmza çözümleri tek noktadan yönetilir.',
    recommendedProduct: 'e-fatura',
    image: '/assets/blog/konya-e-fatura.webp',
  },
  {
    name: 'Karapınar',
    slug: 'karapinar',
    isCentral: false,
    region: 'Doğu Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Güneş Enerjisi (GES)', 'Süt ve Hayvancılık', 'Büyük Ölçekli Tarım', 'Sanayi ve Lojistik'],
    highlight: 'Türkiye’nin en büyük güneş enerjisi yatırımları ve güçlü süt üretimiyle stratejik öneme sahiptir.',
    localNeed:
      'Karapınar’daki enerji şirketleri, taşeron firmalar ve çiftlikler için kurumsal KEP, Mali Mühür, EKAP uyumlu e-İmza ve e-İrsaliye çözümleri sağlanır.',
    recommendedProduct: 'kep',
    image: '/assets/blog/mali-muhur-nedir-nasil-alinir.webp',
  },
  {
    name: 'Kulu',
    slug: 'kulu',
    isCentral: false,
    region: 'Kuzey Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Uluslararası Ticaret ve Hizmet', 'Tahıl ve Tarım', 'İnşaat ve Emlak', 'Lojistik'],
    highlight: 'Ankara’ya yakın konumu ve yoğun yurtdışı bağlantılı ticari faaliyetleriyle dinamik bir ilçedir.',
    localNeed:
      'Kulu’daki işletmeler, avukatlar ve mali müşavirler için KEP, e-İmza ve e-Fatura/e-Arşiv paketleri aynı gün kargo ve uzaktan kurulumla aktive edilir.',
    recommendedProduct: 'kep',
    image: '/assets/blog/konya-e-imza.webp',
  },
  {
    name: 'Sarayönü',
    slug: 'sarayonu',
    isCentral: false,
    region: 'Kuzey Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Tarım İşletmeleri', 'Un ve Yem Sanayi', 'Hayvancılık', 'Yerel Ticaret'],
    highlight: 'Köklü tarım işletmeleri ve gıda sanayisiyle Konya ovasının önemli üretim merkezlerindendir.',
    localNeed:
      'Sarayönü’ndeki şirketler ve kooperatifler için e-Fatura, e-Müstahsil, Mali Mühür ve sürücü kurulum dahil e-İmza hizmetleri sunulur.',
    recommendedProduct: 'e-fatura',
    image: '/assets/blog/e-fatura-nedir.webp',
  },
  {
    name: 'Seydişehir',
    slug: 'seydisehir',
    isCentral: false,
    region: 'Güneybatı Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Alüminyum ve Ağır Sanayi', 'Madencilik ve İmalat', 'İnşaat ve Tedarik', 'Ticaret'],
    highlight: 'Büyük sanayi tesisleri ve yan sanayi tedarik zinciriyle kurumsal dijital dönüşüm ihtiyacının yüksek olduğu ilçedir.',
    localNeed:
      'Seydişehir’deki sanayi firmaları ve tedarikçiler için Mali Mühür, ERP entegrasyonlu e-Fatura/e-İrsaliye ve kurumsal KEP desteği aynı gün planlanır.',
    recommendedProduct: 'mali-muhur',
    image: '/assets/blog/mali-muhur-nedir-nasil-alinir.webp',
  },
  {
    name: 'Taşkent',
    slug: 'taskent',
    isCentral: false,
    region: 'Güney Konya / Toroslar',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Meyvecilik ve Arıcılık', 'Turizm', 'Kamu ve Belediye Hizmetleri', 'Yerel Esnaf'],
    highlight: 'Konya’nın güney dağlık bölgesinde yer alan ve uzaktan dijital hizmetlerin büyük kolaylık sağladığı ilçedir.',
    localNeed:
      'Taşkent’teki mükellefler, kamu görevlileri ve esnaflar kargo teslimi e-İmza ve uzaktan kurulum desteğiyle işlemlerini yerinden çıkmadan tamamlayabilir.',
    recommendedProduct: 'e-imza',
    image: '/assets/blog/e-imza-kurulum-rehberi.webp',
  },
  {
    name: 'Tuzlukçu',
    slug: 'tuzlukcu',
    isCentral: false,
    region: 'Batı Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Tarım ve Hayvancılık', 'Süt ve Yem Ticareti', 'Yerel Hizmetler', 'Esnaf'],
    highlight: 'Tarım ve hayvancılık odaklı ekonomisinde pratik ve uygun maliyetli e-Belge çözümleri tercih edilir.',
    localNeed:
      'Tuzlukçu’daki işletme sahipleri için 2 yıl geçerli esnek e-Fatura kontör paketleri ve uzaktan kurulumlu 3 yıllık e-İmza sunulur.',
    recommendedProduct: 'e-imza',
    image: '/assets/blog/e-imza-basvurusu.webp',
  },
  {
    name: 'Yalıhüyük',
    slug: 'yalihuyuk',
    isCentral: false,
    region: 'Güneybatı Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Tarım ve Hayvancılık', 'Gıda ve Yerel Ticaret', 'Suğla Gölü Çevresi Üretim', 'Kooperatif'],
    highlight: 'Suğla Gölü havzasındaki tarımsal faaliyetlerle birlikte düzenli muhasebe ve e-Belge desteği gerektirir.',
    localNeed:
      'Yalıhüyük’teki esnaf ve üreticiler için kargo ile hızlı e-İmza temini, e-Müstahsil ve e-Arşiv kurulumu tek telefonla başlatılır.',
    recommendedProduct: 'e-imza',
    image: '/assets/blog/konya-e-imza.webp',
  },
  {
    name: 'Yunak',
    slug: 'yunak',
    isCentral: false,
    region: 'Kuzeybatı Konya',
    distanceNote: 'Merkez dışı ilçe — aynı gün kargo ve ücretsiz uzaktan kurulum',
    sectors: ['Geniş Ölçekli Tahıl Tarımı', 'Hayvancılık ve Süt', 'Tarım Ekipmanları', 'Lojistik'],
    highlight: 'Yüksek tarımsal üretim hacmi ve kuzeybatı ticari koridoruyla e-Müstahsil ve e-İrsaliye kullanımı yaygındır.',
    localNeed:
      'Yunak’taki tarım işletmeleri, bayiler ve nakliyeciler için aynı gün kargolu e-İmza, e-Fatura/e-İrsaliye aktivasyonu ve kesintisiz uzaktan destek sağlanır.',
    recommendedProduct: 'e-fatura',
    image: '/assets/blog/konya-e-fatura.webp',
  },
];

function buildDistrictBlocks(district: KonyaDistrictSpec): BlogContentBlock[] {
  const deliveryLine = district.isCentral
    ? `${district.name} merkez ilçe sınırlarında olduğu için kargo ücreti alınmaz; dilerseniz Konya Selçuklu’daki ofisimizde 15 dakikada elden teslim ve kurulum alabilirsiniz.`
    : `${district.name} ilçesine aynı gün kargo ile gönderim yapılır. Merkez dışı ilçe e-İmza teslimatlarında 250 ₺ kargo ücreti sepet toplamına şeffaf olarak eklenir; kurulum ve aktivasyon desteği ücretsiz olarak uzaktan sağlanır.`;

  const shippingRowValue = district.isCentral ? 'Ücretsiz (Merkez İlçe)' : '250 ₺ (e-İmza Kargo)';
  const productInfo = PRODUCT_META[district.recommendedProduct];

  return [
    {
      type: 'p',
      text: `${district.name} ilçesinde faaliyet gösteren işletmeler, şirket sahipleri, serbest meslek mensupları ve bireysel kullanıcılar için dijital dönüşüm artık yasal zorunlulukların ötesinde ciddi bir zaman ve maliyet avantajı sağlıyor. ${district.highlight} TALLSOFT olarak 2017’den bu yana Konya merkezli uzman ekibimizle ${district.name} bölgesindeki tüm e-İmza, e-Fatura, e-Arşiv, e-İrsaliye, Mali Mühür ve KEP süreçlerini hızlı ve güvenli şekilde yönetiyoruz.`,
    },
    {
      type: 'h2',
      text: `${district.name} İlçesinde Dijital Dönüşüm ve Öne Çıkan Sektörler`,
    },
    {
      type: 'p',
      text: district.localNeed,
    },
    {
      type: 'ul',
      items: district.sectors.map(
        (sector) => `${sector}: e-İmza, e-Fatura / e-Arşiv ve hızlı uzaktan teknik destek uyumu`,
      ),
    },
    {
      type: 'h2',
      text: `${district.name} İçin Sunduğumuz Başlıca Çözümler`,
    },
    {
      type: 'table',
      headers: ['Hizmet', 'Kimler İçin Uygun?', 'Süre / Teslimat'],
      rows: [
        [
          'e-İmza (Arkİmza)',
          'Şirket yetkilileri, avukatlar, doktorlar, mühendisler ve bireysel kullanıcılar',
          district.isCentral ? '3 Yıl · 15 Dk Elden Teslim' : '3 Yıl · Aynı Gün Kargo',
        ],
        [
          'e-Fatura / e-Arşiv / e-İrsaliye',
          'Şahıs firmaları, KOBİ’ler, tarım işletmeleri ve kurumsal şirketler',
          '2 Yıl Geçerli Kontör · Aynı Gün Aktivasyon',
        ],
        [
          'Mali Mühür Başvuru Desteği',
          'Limited ve Anonim Şirketler (tüzel kişi e-Defter & e-Fatura)',
          '3 Yıl · Kamu SM Takip & Kurulum',
        ],
        [
          'KEP (Kayıtlı Elektronik Posta)',
          'Resmi yazışma, ihale ve tebligat süreçlerini yürüten kurumlar',
          '1–3 Yıl · Aynı Gün Hesap Açılışı',
        ],
        ['Kargo / Teslimat Durumu', `${district.name} (${district.region})`, shippingRowValue],
      ],
    },
    {
      type: 'h2',
      text: `${district.name} e-İmza ve e-Fatura Başvuru Süreci`,
    },
    {
      type: 'ol',
      items: [
        'İhtiyacınız olan ürünü (e-İmza, e-Fatura kontör paketi, Mali Mühür veya KEP) sepetinize ekleyin.',
        'Fatura ve teslimat adres bilgilerinizi seçerek Paycell 3D Secure tek çekim kredi kartı, Banka Havalesi / EFT veya Konya ofiste ödeme yöntemlerinden birini belirleyin.',
        district.isCentral
          ? 'Başvurunuzun ardından Hazım Uluşahin İş Merkezi A Blok No: 3E (Selçuklu) ofisimizde 15 dakikada kimlik doğrulama ve teslimatınızı tamamlayın.'
          : `${district.name} adresinize aynı gün kargo ile gönderilen token cihazınız elinize ulaştığında 0538 929 12 37 destek hattımızdan ücretsiz uzaktan bağlantı kurulumunu başlatın.`,
        'Sürücü yükleme, PIN belirleme ve GİB / UYAP / e-Devlet aktivasyon testleriniz uzman ekibimizce tamamlanarak kullanıma hazır teslim edilir.',
      ],
    },
    {
      type: 'h2',
      text: 'Teslimat, Ödeme ve Teknik Destek Bilgileri',
    },
    {
      type: 'p',
      text: deliveryLine,
    },
    {
      type: 'ul',
      items: [
        `Bölge ve Hizmet Önceliği: ${district.name} — ${productInfo.short}`,
        'Çalışma Saatleri: Pazartesi – Cumartesi · 09:00 – 18:30',
        'Destek ve WhatsApp Hattı: 0538 929 12 37 · destek@tallsoft.com.tr',
        'Ofis Adresi: Nişantaş Mh. Dr. M. Hulusi Baybal Cd. Hazım Uluşahin İş Merkezi A Blok No: 3E, Selçuklu / Konya',
      ],
    },
    {
      type: 'h2',
      text: 'Başvuru İçin Hazır Bulundurulması Gereken Temel Belgeler',
    },
    {
      type: 'ul',
      items: [
        'e-İmza için: Geçerli T.C. Kimlik Kartı ve hızlı doğrulama için e-Devlet şifresi.',
        'e-Fatura / e-Arşiv için: Güncel vergi levhası ve yetkili cep telefonu / e-posta bilgisi.',
        'Mali Mühür ve Kurumsal KEP için: Vergi levhası, imza sirküleri ve MERSİS / VKN bilgileri.',
      ],
    },
  ];
}

export const KONYA_DISTRICT_BLOG_POSTS: BlogPost[] = KONYA_DISTRICTS.map((district, index) => {
  const day = String(Math.max(1, 30 - (index % 28))).padStart(2, '0');
  const monthNum = index < 15 ? '12' : '11';
  const monthLabel = index < 15 ? 'Aralık' : 'Kasım';
  const productMeta = PRODUCT_META[district.recommendedProduct];

  return {
    id: `konya-ilce-${district.slug}`,
    slug: `konya-${district.slug}-e-imza-e-fatura-rehberi`,
    category: 'konya-ilceleri',
    categoryLabel: `Konya · ${district.name}`,
    title: `${district.name} e-İmza, e-Fatura ve Mali Mühür Rehberi (2026)`,
    excerpt: `${district.name} ilçesindeki işletmeler ve bireysel kullanıcılar için 3 yıllık e-İmza, e-Fatura/e-Arşiv, Mali Mühür ve KEP başvuru, ${
      district.isCentral ? 'elden teslim' : 'aynı gün kargo'
    } ve ücretsiz kurulum rehberi.`,
    date: `${Number(day)} ${monthLabel} 2026`,
    dateIso: `2026-${monthNum}-${day}`,
    readTime: '4 dk okuma',
    author: 'TALLSOFT Ekibi',
    image: district.image,
    imageAlt: `${district.name} e-İmza, e-Fatura ve Mali Mühür Hizmet Rehberi`,
    sourceUrl: `https://www.tallsoft.com.tr/#/blog/konya-${district.slug}-e-imza-e-fatura-rehberi`,
    relatedProductId: district.recommendedProduct,
    relatedProductLabel: productMeta.label,
    blocks: buildDistrictBlocks(district),
  };
});
