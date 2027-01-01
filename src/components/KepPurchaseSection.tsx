import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Expand,
  MessageCircle,
  Phone,
  ShoppingCart,
  Star,
  X,
} from 'lucide-react';
import { COMPANY_INFO, TALLSOFT_ASSETS } from '../data/tallsoftData';
import { useCart, type CartItem } from '../context/CartContext';
import { ResilientImage } from './ResilientImage';

interface KepPurchaseSectionProps {
  productTitle: string;
  onBackHome: () => void;
  onBackAllProducts: () => void;
  onOpenCart: () => void;
}

interface KepGalleryPhoto {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string;
  fit: 'contain' | 'cover';
  alignBottom?: boolean;
}

const KEP_PHOTOS: KepGalleryPhoto[] = [
  {
    id: 'kep-official-logo',
    src: TALLSOFT_ASSETS.kepLogo,
    alt: 'Kayıtlı Elektronik Posta (K.E.P.) resmi iletişim görseli',
    title: 'Kayıtlı Elektronik Posta (KEP) Hesabı',
    caption: 'BTK yetkili altyapı ile gönderim, teslim ve okunma zamanı yasal delil niteliğinde',
    fit: 'contain',
  },
  {
    id: 'kep-official-desk',
    src: '/src/assets/images/kep_official_desk_1797342587065.jpg',
    alt: 'Resmi mühürlü zarf ve dizüstü bilgisayarlı kurumsal KEP yazışma çalışma masası',
    title: 'Yasal Delilli Resmi Tebligat ve Sözleşme Yazışmaları',
    caption: 'İhtarname, İK bordro, kamu kurum yazışması ve ticari bildirimler saniyeler içinde',
    fit: 'cover',
  },
  {
    id: 'kep-iletisim-banner',
    src: TALLSOFT_ASSETS.sliderKep,
    alt: 'TALLSOFT KEP Kayıtlı Elektronik Posta güvenli resmi iletişim ortamı',
    title: '20 Yıl Hukuki Delil Saklama Güvencesi',
    caption: '7201 sayılı Tebligat Kanunu ve BTK yönetmeliğine tam uyumlu zaman damgalı kayıt',
    fit: 'cover',
  },
  {
    id: 'kep-eimza-eslestirme',
    src: '/assets/aistudio/1_ef404491.png',
    alt: 'e-İmza cihazı ve bilgisayar paneli ile KEP hesap eşleştirme ve kurulum desteği',
    title: 'e-İmza Eşleştirme ve Aynı Gün Aktivasyon',
    caption: 'KEP hesabınızın e-İmza sertifikanızla eşleştirilmesi ve ilk gönderim testi dahil',
    fit: 'contain',
    alignBottom: true,
  },
];

const PACKAGE_INCLUSIONS = [
  'Bireysel veya kurumsal KEP adresi açılışı',
  'BTK standartlarında evrak kontrolü',
  'e-İmza ile KEP hesap eşleştirme desteği',
  '20 yıl yasal delil ve zaman damgası kaydı',
  'Aynı gün aktivasyon ve ilk gönderim testi',
  'Ücretsiz uzaktan kurulum ve kullanım eğitimi',
] as const;

const CUSTOMER_REVIEWS = [
  {
    name: 'Av. Selçuk M.',
    role: 'Hukuk Bürosu · Konya',
    date: 'Şubat 2026',
    comment:
      'İhtarname ve kurumsal bildirimlerimizi artık KEP üzerinden dakikalar içinde gönderiyoruz. e-İmza eşleştirmesini aynı gün uzaktan tamamladılar.',
  },
  {
    name: 'Derya H.',
    role: 'İnsan Kaynakları Müdürü · Üretim A.Ş.',
    date: 'Ocak 2026',
    comment:
      'Personel bordroları ve resmi İK bildirimlerini KEP üzerinden yasal delilli olarak iletiyoruz. Kurulum ve personel eğitimi ücretsiz verildi.',
  },
  {
    name: 'SMMM Murat T.',
    role: 'Mali Müşavir · Karatay',
    date: 'Ocak 2026',
    comment:
      'Anonim ve limited şirket mükelleflerimizin KEP zorunluluğunu eksiksiz evrak kontrolüyle aynı iş gününde sonuçlandırıyorlar.',
  },
  {
    name: 'İbrahim Ç.',
    role: 'İnşaat ve Taahhüt Ltd. Şti.',
    date: 'Aralık 2025',
    comment:
      'Kamu kurumları ve ihale yazışmalarında hız çok önemli. KEP hesabımız aynı gün açıldı, ilk test iletisini teknik uzmanla birlikte attık.',
  },
  {
    name: 'Ebru Y.',
    role: 'Dış Ticaret Firması Yetkilisi',
    date: 'Aralık 2025',
    comment:
      'Sözleşme fesih ve mutabakat yazışmalarında noter masrafından kurtulduk. 20 yıl yasal delil kaydı içimizi çok rahatlattı.',
  },
  {
    name: 'Dr. Fatih K.',
    role: 'Özel Klinik Sahibi · Bireysel KEP',
    date: 'Kasım 2025',
    comment:
      'Bireysel KEP başvurumda mevcut e-İmzamla entegrasyonu 10 dakikada yaptılar. Arayüz kullanımı konusunda çok net yönlendirme aldım.',
  },
  {
    name: 'Süleyman Ö.',
    role: 'E-Ticaret & Dağıtım Ltd. Şti.',
    date: 'Kasım 2025',
    comment:
      'Hem e-İmza hem kurumsal KEP paketini tek seferde Tallsoft’tan aldık. İkisini birlikte eşleştirip kullanıma hazır teslim ettiler.',
  },
  {
    name: 'Pınar A.',
    role: 'Finans & Muhasebe Sorumlusu',
    date: 'Ekim 2025',
    comment:
      'Yıllık yenileme takibini ve ileti paketi yükseltme süreçlerini çok hızlı yönetiyorlar. Ulaşılabilir ve güvenilir bir ekip.',
  },
] as const;

const ACCOUNT_LABELS: Record<CartItem['kepAccountType'], string> = {
  kurumsal: 'Kurumsal KEP',
  bireysel: 'Bireysel KEP',
};

const DURATION_LABELS: Record<CartItem['kepDuration'], string> = {
  '1-yil': '1 Yıllık',
  '2-yil': '2 Yıllık',
  '3-yil': '3 Yıllık',
};

const PACKET_LABELS: Record<CartItem['kepPacket'], string> = {
  alici: 'Sadece Alıcı (Tebligat)',
  '20-ileti': '20 İleti Paketi',
  '100-ileti': '100 İleti Paketi',
};

export function KepPurchaseSection({
  onBackHome,
  onBackAllProducts,
  onOpenCart,
}: KepPurchaseSectionProps) {
  const { totalItemCount } = useCart();

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);

  const [accountType, setAccountType] = useState<CartItem['kepAccountType']>('kurumsal');
  const [duration, setDuration] = useState<CartItem['kepDuration']>('1-yil');
  const [packet, setPacket] = useState<CartItem['kepPacket']>('20-ileti');
  const [eimzaStatus, setEimzaStatus] = useState<CartItem['kepEimzaStatus']>('var');

  const activePhoto = KEP_PHOTOS[activePhotoIndex] ?? KEP_PHOTOS[0];

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
      } else if (event.key === 'ArrowLeft') {
        setActivePhotoIndex((prev) => (prev === 0 ? KEP_PHOTOS.length - 1 : prev - 1));
      } else if (event.key === 'ArrowRight') {
        setActivePhotoIndex((prev) => (prev + 1) % KEP_PHOTOS.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen]);

  const whatsappUrl = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
    `Merhaba TALLSOFT, ${ACCOUNT_LABELS[accountType]} (${DURATION_LABELS[duration]} · ${
      PACKET_LABELS[packet]
    }) hakkında detaylı bilgi almak istiyorum.`,
  )}`;

  return (
    <section
      id="siparis-odeme"
      className="border-b border-[#e2e0ff] bg-gradient-to-b from-[#f0efff]/75 via-[#f0efff]/35 to-white"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 pb-10 sm:pt-8 sm:pb-14 lg:pb-16">
        {/* Clean Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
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
            <button
              type="button"
              onClick={onBackAllProducts}
              className="font-medium text-[#161433] hover:text-[#564fcc] transition-colors py-1"
            >
              Ürünler
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-slate-600">KEP (Kayıtlı Elektronik Posta)</span>
          </nav>

          {totalItemCount > 0 && (
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-white hover:bg-[#f0efff] border border-[#c4c1ff] text-xs sm:text-sm font-semibold text-[#4c45b3] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Sepetim ({totalItemCount})</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Main 2-Column TALLSOFT Sales Area (matching e-İmza structure) */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-stretch">
          {/* Left Column: Visual Showcase Card */}
          <div className="lg:col-span-6 flex">
            <div className="w-full bg-white border border-[#d3d0ff] rounded-2xl overflow-hidden flex flex-col justify-between">
              <div
                className={`relative flex-1 min-h-[340px] sm:min-h-[430px] bg-gradient-to-b from-[#f8f7ff] via-white to-[#f0efff]/65 flex justify-center overflow-hidden ${
                  activePhoto.fit === 'cover'
                    ? 'items-center'
                    : activePhoto.alignBottom
                      ? 'items-end pt-6 px-4 sm:px-6'
                      : 'items-center p-6 sm:p-10'
                }`}
              >
                <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#161433] text-white text-xs font-semibold">
                  <span>BTK Yetkili · Yasal Delil</span>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Görseli tam ekran büyüt"
                  title="Görseli büyüt"
                  className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/95 hover:bg-[#f0efff] border border-[#d3d0ff] text-[#161433] hover:text-[#564fcc] transition-colors"
                >
                  <Expand className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={`${activePhoto.title} görselini büyüt`}
                  className={`w-full h-full flex justify-center cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#564fcc] ${
                    activePhoto.alignBottom ? 'items-end' : 'items-center'
                  }`}
                >
                  <ResilientImage
                    src={activePhoto.src}
                    alt={activePhoto.alt}
                    fallbackTitle={activePhoto.title}
                    loading="eager"
                    className={
                      activePhoto.fit === 'cover'
                        ? 'w-full h-full min-h-[340px] sm:min-h-[430px] object-cover'
                        : `w-full max-h-[380px] object-contain ${
                            activePhoto.alignBottom ? 'object-bottom' : 'object-center'
                          }`
                    }
                  />
                </button>
              </div>

              {/* Caption & Thumbnail Selector Bar */}
              <div className="p-4 sm:p-5 border-t border-[#e2e0ff] bg-white space-y-3.5">
                <div className="flex items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-xs sm:text-sm font-bold text-[#161433] truncate">
                      {activePhoto.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 truncate">{activePhoto.caption}</p>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#564fcc] shrink-0">
                    0{activePhotoIndex + 1} / 0{KEP_PHOTOS.length}
                  </span>
                </div>

                <div
                  role="list"
                  aria-label="KEP ürün görselleri"
                  className="grid grid-cols-4 gap-2.5"
                >
                  {KEP_PHOTOS.map((photo, idx) => {
                    const isSelected = idx === activePhotoIndex;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setActivePhotoIndex(idx)}
                        aria-label={`${photo.title} görselini seç`}
                        aria-pressed={isSelected}
                        className={`aspect-[4/3] rounded-xl bg-[#f8f7ff] border transition-all flex items-center justify-center overflow-hidden ${
                          photo.fit === 'cover' ? 'p-0' : 'p-1.5'
                        } ${
                          isSelected
                            ? 'border-[#564fcc] ring-2 ring-[#6c63ff]/25 bg-white opacity-100'
                            : 'border-[#e2e0ff] opacity-75 hover:opacity-100 hover:border-[#a7a1ff]'
                        }`}
                      >
                        <ResilientImage
                          src={photo.src}
                          alt={photo.alt}
                          fallbackTitle={photo.title}
                          className={
                            photo.fit === 'cover'
                              ? 'w-full h-full object-cover'
                              : 'w-full h-full object-contain'
                          }
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Cohesive TALLSOFT Purchase Card */}
          <div className="lg:col-span-6 flex">
            <div className="w-full bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-7 lg:p-8 flex flex-col justify-between gap-5">
              <div className="space-y-5">
                {/* Kicker + Rating Header */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <p className="font-semibold text-[#564fcc]">
                      BTK Yetkili Altyapı <span aria-hidden="true">·</span> Aynı Gün Aktivasyon
                    </p>

                    <div className="inline-flex items-center gap-2">
                      <span
                        className="inline-flex items-center gap-0.5 text-[#f49c37]"
                        aria-label="5 üzerinden 5 yıldız"
                      >
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={index}
                            className="w-3.5 h-3.5 fill-current"
                            aria-hidden="true"
                          />
                        ))}
                      </span>
                      <button
                        type="button"
                        onClick={() => setReviewsOpen((prev) => !prev)}
                        aria-expanded={reviewsOpen}
                        className="text-xs font-medium text-[#564fcc] hover:text-[#161433] hover:underline underline-offset-2 transition-colors whitespace-nowrap"
                      >
                        ({CUSTOMER_REVIEWS.length} değerlendirme)
                      </button>
                    </div>
                  </div>

                  <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.05rem] font-bold tracking-[-0.025em] leading-[1.18] text-[#161433] text-balance">
                    KEP Hesabı (Kayıtlı Elektronik Posta)
                  </h1>

                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
                    Resmi yazışma, ihtarname, İK bordro ve tebligat süreçlerinizi{' '}
                    <strong className="font-semibold text-[#161433]">
                      gönderim ve okunma zamanı kanıtlanan yasal delille
                    </strong>{' '}
                    yönetin. Evrak kontrolü ve e-İmza eşleştirmesi aynı gün tamamlanır.
                  </p>
                </div>

                {/* 2x2 KEP Configuration Selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="kep-account-type"
                      className="block text-xs font-semibold text-[#161433] mb-1.5"
                    >
                      Hesap Türü
                    </label>
                    <div className="relative">
                      <select
                        id="kep-account-type"
                        value={accountType}
                        onChange={(e) =>
                          setAccountType(e.target.value as CartItem['kepAccountType'])
                        }
                        className="w-full appearance-none pl-3.5 pr-9 py-2.5 min-h-[44px] bg-[#f8f7ff] hover:bg-white border border-[#c4c1ff] focus:outline-none focus:border-[#564fcc] focus:ring-2 focus:ring-[#6c63ff]/20 rounded-xl text-sm font-semibold text-[#161433] transition-colors cursor-pointer"
                      >
                        <option value="kurumsal">Kurumsal KEP (Şirket / Kurum)</option>
                        <option value="bireysel">Bireysel KEP (Şahıs)</option>
                      </select>
                      <ChevronDown
                        className="pointer-events-none w-4 h-4 text-[#564fcc] absolute right-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="kep-duration"
                      className="block text-xs font-semibold text-[#161433] mb-1.5"
                    >
                      Kullanım Süresi
                    </label>
                    <div className="relative">
                      <select
                        id="kep-duration"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value as CartItem['kepDuration'])}
                        className="w-full appearance-none pl-3.5 pr-9 py-2.5 min-h-[44px] bg-[#f8f7ff] hover:bg-white border border-[#c4c1ff] focus:outline-none focus:border-[#564fcc] focus:ring-2 focus:ring-[#6c63ff]/20 rounded-xl text-sm font-semibold text-[#161433] transition-colors cursor-pointer"
                      >
                        <option value="1-yil">1 Yıllık Abonelik</option>
                        <option value="2-yil">2 Yıllık Abonelik</option>
                        <option value="3-yil">3 Yıllık Abonelik</option>
                      </select>
                      <ChevronDown
                        className="pointer-events-none w-4 h-4 text-[#564fcc] absolute right-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="kep-packet"
                      className="block text-xs font-semibold text-[#161433] mb-1.5"
                    >
                      İleti Paketi
                    </label>
                    <div className="relative">
                      <select
                        id="kep-packet"
                        value={packet}
                        onChange={(e) => setPacket(e.target.value as CartItem['kepPacket'])}
                        className="w-full appearance-none pl-3.5 pr-9 py-2.5 min-h-[44px] bg-[#f8f7ff] hover:bg-white border border-[#c4c1ff] focus:outline-none focus:border-[#564fcc] focus:ring-2 focus:ring-[#6c63ff]/20 rounded-xl text-sm font-semibold text-[#161433] transition-colors cursor-pointer"
                      >
                        <option value="alici">Sadece Alıcı (Tebligat Alma)</option>
                        <option value="20-ileti">20 İleti Gönderim Paketi</option>
                        <option value="100-ileti">100 İleti Gönderim Paketi</option>
                      </select>
                      <ChevronDown
                        className="pointer-events-none w-4 h-4 text-[#564fcc] absolute right-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="kep-eimza-status"
                      className="block text-xs font-semibold text-[#161433] mb-1.5"
                    >
                      e-İmza Durumu
                    </label>
                    <div className="relative">
                      <select
                        id="kep-eimza-status"
                        value={eimzaStatus}
                        onChange={(e) =>
                          setEimzaStatus(e.target.value as CartItem['kepEimzaStatus'])
                        }
                        className="w-full appearance-none pl-3.5 pr-9 py-2.5 min-h-[44px] bg-[#f8f7ff] hover:bg-white border border-[#c4c1ff] focus:outline-none focus:border-[#564fcc] focus:ring-2 focus:ring-[#6c63ff]/20 rounded-xl text-sm font-semibold text-[#161433] transition-colors cursor-pointer"
                      >
                        <option value="var">Aktif e-İmzam Var</option>
                        <option value="yok">e-İmzam Yok (Destek İstiyorum)</option>
                      </select>
                      <ChevronDown
                        className="pointer-events-none w-4 h-4 text-[#564fcc] absolute right-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>

                {/* Call for Detailed Information Notice (No Price Shown) */}
                <div className="rounded-xl bg-[#f0efff]/75 border border-[#d3d0ff] p-4 sm:p-5 space-y-2">
                  <p className="text-xs font-semibold text-[#4c45b3]">
                    {ACCOUNT_LABELS[accountType]} <span aria-hidden="true">·</span>{' '}
                    {DURATION_LABELS[duration]} <span aria-hidden="true">·</span>{' '}
                    {PACKET_LABELS[packet]}
                  </p>
                  <p className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#161433]">
                    Detaylı bilgi için arayınız
                  </p>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                    Bireysel ve kurumsal KEP paketleri, başvuru evrakları ve güncel ücretlendirme
                    hakkında detaylı bilgi almak için ekibimizi arayabilirsiniz.
                  </p>
                </div>

                {/* 2-Column Package Checklist */}
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 pt-0.5">
                  {PACKAGE_INCLUSIONS.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs sm:text-[13px] leading-snug text-slate-700"
                    >
                      <Check
                        className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Controls & Metadata Footer */}
              <div className="space-y-3 pt-4 border-t border-[#e2e0ff]">
                <a
                  href={COMPANY_INFO.phoneHref}
                  className="w-full min-h-[50px] px-5 rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Detaylı Bilgi İçin Arayın ·</span>
                  <span className="font-mono tabular-nums">{COMPANY_INFO.phoneDisplay}</span>
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#161433] hover:bg-[#0b0a19] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <MessageCircle
                    className="w-4 h-4 text-[#c4c1ff] shrink-0"
                    aria-hidden="true"
                  />
                  <span>WhatsApp ile Bilgi Al</span>
                </a>

                <p className="pt-2 text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>7201 Sayılı Tebligat Kanunu Uyumlu</span>
                  <span aria-hidden="true">·</span>
                  <span>20 Yıl Yasal Delil Kaydı</span>
                  <span aria-hidden="true">·</span>
                  <span>BTK Yetkili Altyapı</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Expandable Customer Reviews Drawer */}
        {reviewsOpen && (
          <div className="mt-8 bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#e2e0ff]">
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
                  Müşteri Değerlendirmeleri ({CUSTOMER_REVIEWS.length})
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                  TALLSOFT KEP (Kayıtlı Elektronik Posta) kurulum ve aktivasyon kullanıcılarının
                  geri bildirimleri
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewsOpen(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d3d0ff] text-xs font-semibold text-[#161433] hover:bg-[#f0efff] transition-colors"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kapat</span>
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {CUSTOMER_REVIEWS.map((review) => (
                <div
                  key={review.name}
                  className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-0.5 text-[#f49c37]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        ))}
                      </div>
                      <span className="text-[11px] text-slate-500">{review.date}</span>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                      “{review.comment}”
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#e2e0ff]">
                    <p className="text-xs font-bold text-[#161433]">{review.name}</p>
                    <p className="text-[11px] text-slate-500">{review.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-[#0b0a19]/85 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-white rounded-2xl border border-[#d3d0ff] overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#e2e0ff]">
              <div className="min-w-0">
                <p className="font-display text-sm sm:text-base font-bold text-[#161433] truncate">
                  {activePhoto.title}
                </p>
                <p className="text-xs text-slate-500 truncate">{activePhoto.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Önizlemeyi kapat"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg hover:bg-[#f0efff] text-[#161433] transition-colors shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative bg-gradient-to-b from-[#f8f7ff] to-white p-6 sm:p-10 flex items-center justify-center min-h-[320px] sm:min-h-[460px]">
              <ResilientImage
                src={activePhoto.src}
                alt={activePhoto.alt}
                fallbackTitle={activePhoto.title}
                className="max-h-[65vh] w-auto object-contain rounded-lg"
              />
              <button
                type="button"
                onClick={() =>
                  setActivePhotoIndex((prev) => (prev === 0 ? KEP_PHOTOS.length - 1 : prev - 1))
                }
                aria-label="Önceki ürün görseli"
                className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#161433]/80 hover:bg-[#161433] text-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setActivePhotoIndex((prev) => (prev + 1) % KEP_PHOTOS.length)}
                aria-label="Sonraki ürün görseli"
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#161433]/80 hover:bg-[#161433] text-white transition-colors"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
