import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Expand,
  Pencil,
  ShoppingCart,
  Star,
  X,
} from 'lucide-react';
import { TALLSOFT_ASSETS } from '../data/tallsoftData';
import {
  EFATURA_KONTOR_TIERS,
  getEfaturaKontorPriceKey,
  useCart,
  type EfaturaKontorId,
} from '../context/CartContext';
import type { EfaturaTabItem } from './EfaturaTabsSection';
import { ResilientImage } from './ResilientImage';

interface EfaturaPurchaseSectionProps {
  productTitle: string;
  selectedEBelgeId: EfaturaTabItem['id'];
  onSelectEBelgeId: (id: EfaturaTabItem['id']) => void;
  selectedKontorId: EfaturaKontorId;
  onSelectKontorId: (id: EfaturaKontorId) => void;
  onBackHome: () => void;
  onBackAllProducts: () => void;
  onOpenCart: () => void;
}

interface EfaturaGalleryPhoto {
  id: string;
  ebelgeId?: EfaturaTabItem['id'];
  src: string;
  alt: string;
  secondarySrc?: string;
  secondaryAlt?: string;
  title: string;
  caption: string;
}

const EFATURA_GALLERY_PHOTOS: EfaturaGalleryPhoto[] = [
  {
    id: 'efatura-earsiv',
    ebelgeId: 'e-fatura',
    src: '/assets/aistudio/FATURA_e75e3ea7.png',
    alt: 'TALLSOFT e-Fatura resmi ürün görseli',
    secondarySrc: '/assets/aistudio/AR__V_05eb86fd.png',
    secondaryAlt: 'TALLSOFT e-Arşiv Fatura resmi ürün görseli',
    title: 'TALLSOFT e-Fatura & e-Arşiv Fatura',
    caption: 'GİB onaylı dijital fatura ve e-Arşiv kesimi · 2 yıl kontör kullanım süresi',
  },
  {
    id: 'eirsaliye',
    ebelgeId: 'e-irsaliye',
    src: '/assets/aistudio/_RSAL_YE_a5c240b5.png',
    alt: 'TALLSOFT e-İrsaliye resmi ürün görseli',
    title: 'TALLSOFT e-İrsaliye Sistemi',
    caption: 'e-Fatura / e-Arşiv ile kombinasyon halinde tek kontör havuzunda kullanım',
  },
  {
    id: 'esmm',
    ebelgeId: 'e-smm',
    src: '/assets/aistudio/SMM_7ab4ae2b.png',
    alt: 'TALLSOFT e-SMM Serbest Meslek Makbuzu görseli',
    title: 'TALLSOFT e-SMM (Serbest Meslek Makbuzu)',
    caption: 'Avukat, mali müşavir, hekim, mimar ve mühendisler için dijital makbuz',
  },
  {
    id: 'emustahsil',
    ebelgeId: 'e-mustahsil',
    src: '/assets/aistudio/M_STAHS_L_2f878bf4.png',
    alt: 'TALLSOFT e-Müstahsil Makbuzu görseli',
    title: 'TALLSOFT e-Müstahsil Makbuzu (e-MM)',
    caption: 'Çiftçi ve üretici alımlarında stopaj ve borsa tescili destekli e-Belge',
  },
  {
    id: 'efatura-portal',
    src: TALLSOFT_ASSETS.efaturaBelge,
    alt: 'TALLSOFT e-Belge portalı ve tüm e-dönüşüm modülleri',
    title: 'TALLSOFT e-Belge Portalı',
    caption: 'Web, mobil ve ERP entegrasyonlu tek panel · 10 yıl güvenli dijital arşiv',
  },
];

const PACKAGE_INCLUSIONS = [
  '2 yıl kontör kullanım süresi',
  'e-Fatura / e-Arşiv + e-İrsaliye kombinasyonu',
  '10 yıl yasal güvenli bulut arşiv',
  'Web, mobil portal ve ERP entegrasyonu',
  'Aynı gün GİB aktivasyonu ve kurulum',
  '7/24 ücretsiz teknik destek ve eğitim',
] as const;

const CUSTOMER_REVIEWS = [
  {
    name: 'Mustafa A.',
    role: 'Toptan Gıda · Konya',
    date: 'Şubat 2026',
    comment:
      'e-Fatura, e-Arşiv ve e-İrsaliyeyi tek kontör havuzunda kombinasyon olarak kullanıyoruz. 2 yıl süresi sayesinde kontörlerimiz boşa gitmiyor.',
  },
  {
    name: 'SMMM Fatma K.',
    role: 'Serbest Muhasebeci Mali Müşavir',
    date: 'Ocak 2026',
    comment:
      'Mükelleflerimizin GİB geçişini aynı gün tamamladılar. Muhasebe programımıza XML aktarımları sorunsuz çalışıyor.',
  },
  {
    name: 'Av. Emre B.',
    role: 'Hukuk Bürosu · e-SMM Kullanıcısı',
    date: 'Ocak 2026',
    comment:
      'e-SMM makbuzlarımı telefondan saniyeler içinde kesip müvekkillerime WhatsApp ve e-posta ile iletebiliyorum.',
  },
  {
    name: 'Selim D.',
    role: 'Tarım Ürünleri Ticareti · e-Müstahsil',
    date: 'Aralık 2025',
    comment:
      'Hasat döneminde yoğun e-Müstahsil kesiyoruz. Stopaj hesaplaması ve portal hızı işimizi çok kolaylaştırdı.',
  },
  {
    name: 'Zehra T.',
    role: 'E-Ticaret Mağaza Sahibi',
    date: 'Aralık 2025',
    comment:
      'Taahhütsüz ve sürpriz ek ücreti olmayan şeffaf kontör paketleri için tercih ettim. Teknik destek ekibi çok ilgili.',
  },
  {
    name: 'Hakan Y.',
    role: 'Makine İmalat Ltd. Şti.',
    date: 'Kasım 2025',
    comment:
      'Mali mühür ve GİB portal ayarlarımızı uzaktan bağlanıp eksiksiz yaptılar. İlk faturamızı aynı gün kestik.',
  },
  {
    name: 'Mimar Deniz K.',
    role: 'Mimarlık Ofisi · e-SMM',
    date: 'Kasım 2025',
    comment:
      'Kurulum ve eğitim için ek ücret ödemeden 10 dakikada kullanıma hazır hale geldi. Arayüzü çok sade ve anlaşılır.',
  },
  {
    name: 'Ali Rıza G.',
    role: 'Lojistik & Nakliye · e-İrsaliye',
    date: 'Ekim 2025',
    comment:
      'Sevkiyat öncesi e-İrsaliye oluşturup tek tıkla e-Faturaya dönüştürüyoruz. 2 yıllık kontör geçerliliği büyük avantaj.',
  },
] as const;

function formatCurrencyTL(amount: number): string {
  return `₺${new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export function EfaturaPurchaseSection({
  productTitle,
  selectedEBelgeId,
  onSelectEBelgeId,
  selectedKontorId,
  onSelectKontorId,
  onBackHome,
  onBackAllProducts,
  onOpenCart,
}: EfaturaPurchaseSectionProps) {
  const { getProductPrice, setProductPrice, addToCart, isInCart, totalItemCount } = useCart();

  const activePriceKey = getEfaturaKontorPriceKey(selectedKontorId);
  const unitPrice = getProductPrice(activePriceKey);
  const inCart = isInCart('e-fatura');

  const selectedTier =
    EFATURA_KONTOR_TIERS.find((tier) => tier.id === selectedKontorId) ?? EFATURA_KONTOR_TIERS[0];
  const kontorCount = Number(selectedTier.id) || 100;
  const pricePerKontor = unitPrice / kontorCount;

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);

  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [priceDraft, setPriceDraft] = useState('');
  const priceInputRef = useRef<HTMLInputElement | null>(null);

  // Sync visual stage when selectedEBelgeId changes from dropdown or tabs below
  useEffect(() => {
    const matchingIndex = EFATURA_GALLERY_PHOTOS.findIndex(
      (photo) => photo.ebelgeId === selectedEBelgeId,
    );
    if (matchingIndex !== -1) {
      setActivePhotoIndex(matchingIndex);
    }
  }, [selectedEBelgeId]);

  useEffect(() => {
    if (isEditingPrice) {
      priceInputRef.current?.focus();
      priceInputRef.current?.select();
    }
  }, [isEditingPrice]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
      } else if (event.key === 'ArrowLeft') {
        setActivePhotoIndex((prev) =>
          prev === 0 ? EFATURA_GALLERY_PHOTOS.length - 1 : prev - 1,
        );
      } else if (event.key === 'ArrowRight') {
        setActivePhotoIndex((prev) => (prev + 1) % EFATURA_GALLERY_PHOTOS.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen]);

  const activePhoto = EFATURA_GALLERY_PHOTOS[activePhotoIndex] ?? EFATURA_GALLERY_PHOTOS[0];

  const handleSelectPhoto = (idx: number) => {
    setActivePhotoIndex(idx);
    const chosen = EFATURA_GALLERY_PHOTOS[idx];
    if (chosen?.ebelgeId) {
      onSelectEBelgeId(chosen.ebelgeId);
    }
  };

  const startPriceEdit = () => {
    setPriceDraft(String(unitPrice).replace('.', ','));
    setIsEditingPrice(true);
  };

  const savePriceEdit = () => {
    const normalized = priceDraft.trim().replace(/\s+/g, '').replace(/\./g, '').replace(',', '.');
    const parsed = Number(normalized);
    if (Number.isFinite(parsed) && parsed >= 0) {
      setProductPrice(activePriceKey, parsed);
    }
    setIsEditingPrice(false);
  };

  const handleAddToCart = () => {
    const selectedModules =
      selectedEBelgeId === 'e-fatura'
        ? ['e-Fatura', 'e-Arşiv']
        : selectedEBelgeId === 'e-irsaliye'
          ? ['e-İrsaliye']
          : selectedEBelgeId === 'e-smm'
            ? ['e-SMM']
            : ['e-Müstahsil'];

    const matchedPhoto =
      EFATURA_GALLERY_PHOTOS.find((p) => p.ebelgeId === selectedEBelgeId) ??
      EFATURA_GALLERY_PHOTOS[0];

    addToCart('e-fatura', productTitle, {
      efaturaKontor: selectedKontorId,
      efaturaModules: selectedModules,
      imageSrc: matchedPhoto.src,
      unitPrice,
    });
    onOpenCart();
  };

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
            <span className="text-slate-600">e-Fatura ve e-Belge</span>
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

        {/* Main 2-Column TALLSOFT Sales Area (matching e-İmza page structure) */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-stretch">
          {/* Left Column: Visual Showcase Card */}
          <div className="lg:col-span-6 flex">
            <div className="w-full bg-white border border-[#d3d0ff] rounded-2xl overflow-hidden flex flex-col justify-between">
              <div className="relative flex-1 min-h-[320px] sm:min-h-[410px] bg-gradient-to-b from-[#f8f7ff] via-white to-[#f0efff]/65 flex items-center justify-center p-6 sm:p-10 overflow-hidden">
                <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#161433] text-white text-xs font-semibold">
                  <span>2 Yıl Kullanım Süresi</span>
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
                  className="w-full h-full flex items-center justify-center cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#564fcc]"
                >
                  {activePhoto.secondarySrc ? (
                    <div className="w-full max-w-md grid grid-cols-2 items-center divide-x divide-[#e2e0ff]">
                      <div className="flex items-center justify-center p-3 sm:p-5">
                        <ResilientImage
                          src={activePhoto.src}
                          alt={activePhoto.alt}
                          fallbackTitle={activePhoto.title}
                          loading="eager"
                          className="w-full max-h-[250px] object-contain"
                        />
                      </div>
                      <div className="flex items-center justify-center p-3 sm:p-5">
                        <ResilientImage
                          src={activePhoto.secondarySrc}
                          alt={activePhoto.secondaryAlt || activePhoto.title}
                          fallbackTitle={activePhoto.title}
                          loading="eager"
                          className="w-full max-h-[250px] object-contain"
                        />
                      </div>
                    </div>
                  ) : (
                    <ResilientImage
                      src={activePhoto.src}
                      alt={activePhoto.alt}
                      fallbackTitle={activePhoto.title}
                      loading="eager"
                      className="w-full max-h-[300px] object-contain"
                    />
                  )}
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
                    0{activePhotoIndex + 1} / 0{EFATURA_GALLERY_PHOTOS.length}
                  </span>
                </div>

                <div
                  role="list"
                  aria-label="e-Belge ürün görselleri"
                  className="grid grid-cols-5 gap-2.5"
                >
                  {EFATURA_GALLERY_PHOTOS.map((photo, idx) => {
                    const isSelected = idx === activePhotoIndex;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => handleSelectPhoto(idx)}
                        aria-label={`${photo.title} görselini seç`}
                        aria-pressed={isSelected}
                        className={`aspect-square p-2 rounded-xl bg-[#f8f7ff] border transition-all flex items-center justify-center overflow-hidden ${
                          isSelected
                            ? 'border-[#564fcc] ring-2 ring-[#6c63ff]/25 bg-white opacity-100'
                            : 'border-[#e2e0ff] opacity-75 hover:opacity-100 hover:border-[#a7a1ff]'
                        }`}
                      >
                        <ResilientImage
                          src={photo.src}
                          alt={photo.alt}
                          fallbackTitle={photo.title}
                          className="w-full h-full object-contain"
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
                      GİB Uyumlu e-Belge <span aria-hidden="true">·</span> 2 Yıl Geçerli Kontör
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
                    e-Fatura, e-Arşiv ve e-Belge Kontör Paketleri
                  </h1>

                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
                    e-Fatura, e-Arşiv, e-İrsaliye, e-SMM ve e-Müstahsil süreçlerinizi tek portaldan
                    yönetin. Tüm kontör paketlerinin kullanım süresi{' '}
                    <strong className="font-semibold text-[#161433]">2 yıldır</strong> ve{' '}
                    <strong className="font-semibold text-[#161433]">
                      e-Fatura / e-Arşiv ve e-İrsaliye kombinasyonu
                    </strong>{' '}
                    şeklinde birlikte kullanılabilir.
                  </p>
                </div>

                {/* e-Belge Type & Kontör Barem Selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="efatura-ebelge-select"
                      className="block text-xs font-semibold text-[#161433] mb-1.5"
                    >
                      e-Belge Türü
                    </label>
                    <div className="relative">
                      <select
                        id="efatura-ebelge-select"
                        value={selectedEBelgeId}
                        onChange={(e) =>
                          onSelectEBelgeId(e.target.value as EfaturaTabItem['id'])
                        }
                        className="w-full appearance-none pl-3.5 pr-9 py-2.5 min-h-[44px] bg-[#f8f7ff] hover:bg-white border border-[#c4c1ff] focus:outline-none focus:border-[#564fcc] focus:ring-2 focus:ring-[#6c63ff]/20 rounded-xl text-sm font-semibold text-[#161433] transition-colors cursor-pointer"
                      >
                        <option value="e-fatura">e-Fatura / e-Arşiv</option>
                        <option value="e-irsaliye">e-İrsaliye</option>
                        <option value="e-smm">e-SMM</option>
                        <option value="e-mustahsil">e-Müstahsil</option>
                      </select>
                      <ChevronDown
                        className="pointer-events-none w-4 h-4 text-[#564fcc] absolute right-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="efatura-kontor-select"
                      className="block text-xs font-semibold text-[#161433] mb-1.5"
                    >
                      Kontör Paketi (18 Barem)
                    </label>
                    <div className="relative">
                      <select
                        id="efatura-kontor-select"
                        value={selectedKontorId}
                        onChange={(e) => {
                          onSelectKontorId(e.target.value as EfaturaKontorId);
                          setIsEditingPrice(false);
                        }}
                        className="w-full appearance-none pl-3.5 pr-9 py-2.5 min-h-[44px] bg-[#f8f7ff] hover:bg-white border border-[#c4c1ff] focus:outline-none focus:border-[#564fcc] focus:ring-2 focus:ring-[#6c63ff]/20 rounded-xl text-sm font-semibold text-[#161433] transition-colors cursor-pointer"
                      >
                        {EFATURA_KONTOR_TIERS.map((tier) => (
                          <option key={tier.id} value={tier.id}>
                            {tier.label} —{' '}
                            {formatCurrencyTL(getProductPrice(getEfaturaKontorPriceKey(tier.id)))}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none w-4 h-4 text-[#564fcc] absolute right-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>

                {/* Pricing Surface */}
                <div className="rounded-xl bg-[#f0efff]/75 border border-[#d3d0ff] p-4 sm:p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#4c45b3]">
                      KDV Dahil <span aria-hidden="true">·</span> {selectedTier.label}{' '}
                      <span aria-hidden="true">·</span> 2 Yıl Kullanım Süresi
                    </p>
                    {!isEditingPrice && (
                      <button
                        type="button"
                        onClick={startPriceEdit}
                        title="Fiyatı düzenle"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-[#e2e0ff]/70 border border-[#c4c1ff] text-[11px] font-semibold text-[#4c45b3] transition-colors"
                      >
                        <Pencil className="w-3 h-3" aria-hidden="true" />
                        <span>Düzenle</span>
                      </button>
                    )}
                  </div>

                  {isEditingPrice ? (
                    <div className="flex items-center gap-2 pt-1">
                      <div className="relative flex-1 max-w-[220px]">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-display text-base font-bold text-[#564fcc]">
                          ₺
                        </span>
                        <input
                          ref={priceInputRef}
                          type="text"
                          inputMode="decimal"
                          value={priceDraft}
                          onChange={(e) => setPriceDraft(e.target.value.replace(/[^0-9.,]/g, ''))}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              savePriceEdit();
                            } else if (e.key === 'Escape') {
                              e.preventDefault();
                              setIsEditingPrice(false);
                            }
                          }}
                          aria-label={`${selectedTier.label} fiyatı (TL)`}
                          className="w-full pl-8 pr-3 py-2 min-h-[42px] bg-white border border-[#564fcc] focus:outline-none focus:ring-2 focus:ring-[#6c63ff]/25 rounded-lg font-display text-lg font-bold tabular-nums text-[#161433]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={savePriceEdit}
                        aria-label="Fiyatı kaydet"
                        className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#564fcc] hover:bg-[#4c45b3] text-white transition-colors shrink-0"
                      >
                        <Check className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditingPrice(false)}
                        aria-label="İptal"
                        className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white hover:bg-[#e2e0ff]/60 border border-[#c4c1ff] text-[#161433] transition-colors shrink-0"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pt-0.5">
                      <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-[#161433]">
                        {formatCurrencyTL(unitPrice)}
                      </span>
                      <span className="text-xs font-semibold text-[#564fcc] tabular-nums">
                        Birim: {formatCurrencyTL(pricePerKontor)} / kontör
                      </span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#d3d0ff]/70 flex items-start gap-2 text-xs leading-snug text-[#161433]">
                    <CalendarClock
                      className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <p>
                      <strong className="font-semibold text-[#4c45b3]">
                        2 Yıl Kullanım & Kombinasyon:{' '}
                      </strong>
                      Kontör paketiniz 2 yıl geçerlidir; e-Fatura / e-Arşiv ve e-İrsaliye
                      kombinasyonu şeklinde tek havuzda kullanılabilir.
                    </p>
                  </div>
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
                <div>
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="w-full min-h-[50px] px-5 rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{inCart ? 'Sepeti Güncelle · Ödemeye Git' : 'Sepete Ekle'}</span>
                  </button>
                </div>

                <p className="pt-2 text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>GİB Mevzuatına Tam Uyumlu</span>
                  <span aria-hidden="true">·</span>
                  <span>10 Yıl Dijital Arşiv</span>
                  <span aria-hidden="true">·</span>
                  <span>Taahhütsüz Kullanım</span>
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
                  TALLSOFT e-Fatura, e-Arşiv, e-İrsaliye, e-SMM ve e-Müstahsil kullanıcılarının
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

            <div className="relative bg-gradient-to-b from-[#f8f7ff] to-white p-6 sm:p-10 flex items-center justify-center min-h-[320px] sm:min-h-[420px]">
              {activePhoto.secondarySrc ? (
                <div className="w-full max-w-lg grid grid-cols-2 items-center divide-x divide-[#e2e0ff]">
                  <div className="flex items-center justify-center p-4">
                    <ResilientImage
                      src={activePhoto.src}
                      alt={activePhoto.alt}
                      fallbackTitle={activePhoto.title}
                      className="max-h-[55vh] w-auto object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-center p-4">
                    <ResilientImage
                      src={activePhoto.secondarySrc}
                      alt={activePhoto.secondaryAlt || activePhoto.title}
                      fallbackTitle={activePhoto.title}
                      className="max-h-[55vh] w-auto object-contain"
                    />
                  </div>
                </div>
              ) : (
                <ResilientImage
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  fallbackTitle={activePhoto.title}
                  className="max-h-[60vh] w-auto object-contain"
                />
              )}

              <button
                type="button"
                onClick={() =>
                  setActivePhotoIndex((prev) =>
                    prev === 0 ? EFATURA_GALLERY_PHOTOS.length - 1 : prev - 1,
                  )
                }
                aria-label="Önceki ürün görseli"
                className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#161433]/80 hover:bg-[#161433] text-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActivePhotoIndex((prev) => (prev + 1) % EFATURA_GALLERY_PHOTOS.length)
                }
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
