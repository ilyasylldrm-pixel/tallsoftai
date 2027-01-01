import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  FileText,
  Minus,
  Pencil,
  Plus,
  ShoppingCart,
  Star,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { ResilientImage } from './ResilientImage';

interface MaliMuhurPurchaseSectionProps {
  productTitle: string;
  onBackHome: () => void;
  onBackAllProducts: () => void;
  onOpenCart: () => void;
}

interface MaliMuhurGalleryPhoto {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string;
  fit: 'contain' | 'cover';
  thumbFit?: 'contain' | 'cover';
  isPortraitPhoto?: boolean;
}

const MALI_MUHUR_PHOTOS: MaliMuhurGalleryPhoto[] = [
  {
    id: 'mali-muhur-advisor-1',
    src: '/assets/aistudio/1_b5565419.jpeg',
    alt: 'Ofis ortamında TÜBİTAK BİLGEM Kamu SM Mali Mühür USB cihazını gösteren kadın uzman',
    title: 'TÜBİTAK Kamu SM 3 Yıllık Mali Mühür',
    caption: 'Tüzel kişilerin e-Fatura, e-Arşiv ve e-Defter süreçleri için resmi dijital kaşe',
    fit: 'contain',
    thumbFit: 'cover',
    isPortraitPhoto: true,
  },
  {
    id: 'mali-muhur-advisor-2',
    src: '/assets/aistudio/2_c5665ac9.jpeg',
    alt: 'Ofis ortamında TÜBİTAK BİLGEM Kamu SM Mali Mühür USB cihazını gösteren erkek uzman',
    title: 'Limited ve Anonim Şirketler İçin Mali Mühür',
    caption: 'Kamu SM başvuru takibi, uzaktan PIN oluşturma ve GİB aktivasyonu tek pakette',
    fit: 'contain',
    thumbFit: 'cover',
    isPortraitPhoto: true,
  },
  {
    id: 'mali-muhur-token-closeup',
    src: '/assets/aistudio/malimuhur_6cce069c.png',
    alt: 'Kamu SM TÜBİTAK BİLGEM USB akıllı kart okuyucu token yakın görünüm',
    title: 'Yüksek Güvenlikli USB Akıllı Kart Donanımı',
    caption: 'VKN bazlı kriptografik sertifika, 3 yıl yasal geçerlilik ve tak-çalıştır kullanım',
    fit: 'contain',
  },
];

const PACKAGE_INCLUSIONS = [
  'Kamu SM başvuru ve evrak kontrolü',
  'Ödeme ve üretim süreci uçtan uca takip',
  'Uzaktan PIN belirleme ve sürücü kurulumu',
  'GİB portalı ve e-Defter başlangıç ayarları',
  'Mali müşavirinizle koordineli aktivasyon',
  '3 yıl boyunca ücretsiz teknik destek',
] as const;

const MALI_MUHUR_REQUIRED_DOCS = [
  'Güncel vergi levhası',
  'Şirket yetkilisinin T.C. Kimlik bilgileri',
  'Geçerli imza sirküleri',
  'Aktif kurumsal e-posta adresi',
  'Yetkili cep telefonu numarası',
  'Ticaret sicil bilgileri (MERSİS / VKN)',
] as const;

const CUSTOMER_REVIEWS = [
  {
    name: 'Ahmet E.',
    role: 'Makine İmalat Ltd. Şti. · Konya OSB',
    date: 'Şubat 2026',
    comment:
      'Kamu SM başvuru adımlarında hiç vakit kaybetmedik. Cihaz elimize ulaştığı gün uzaktan bağlanıp PIN ve GİB ayarlarını 15 dakikada bitirdiler.',
  },
  {
    name: 'SMMM Melike Ö.',
    role: 'Mali Müşavir · Selçuklu',
    date: 'Ocak 2026',
    comment:
      'Yeni kurulan limited şirket mükelleflerimizin Mali Mühür ve e-Defter aktivasyonlarında Tallsoft ile çalışıyoruz. Süreç kusursuz ilerliyor.',
  },
  {
    name: 'Serkan Y.',
    role: 'Gıda Dağıtım A.Ş. · Finans Müdürü',
    date: 'Ocak 2026',
    comment:
      'Süresi dolan Mali Mühürümüzü kesinti yaşamadan yeniledik. Eski ve yeni sertifika geçişini mali müşavirimizle koordineli tamamladılar.',
  },
  {
    name: 'Nazan K.',
    role: 'İnşaat & Taahhüt Ltd. Şti.',
    date: 'Aralık 2025',
    comment:
      'Önceki kurulumda Java ve Akis sürücü hatası yüzünden günlerce uğraşmıştık. Tallsoft teknik ekibi tek bağlantıda sorunu çözdü.',
  },
  {
    name: 'Orhan T.',
    role: 'Otomotiv Yedek Parça Ltd. Şti.',
    date: 'Aralık 2025',
    comment:
      'Başvuru evraklarını eksiksiz kontrol edip aynı gün işlem başlattılar. Kurumsal faturalandırma ve iletişim hızları çok iyi.',
  },
  {
    name: 'Gülşah B.',
    role: 'Tekstil İhracat A.Ş.',
    date: 'Kasım 2025',
    comment:
      'Hem e-Fatura hem e-İrsaliye geçişimiz için Mali Mühür kurulumumuzu yaptılar. Yetkili değiştiğinde bile VKN bazlı sorunsuz kullanıyoruz.',
  },
  {
    name: 'Yusuf D.',
    role: 'Tarım Makinaları San. Tic. Ltd.',
    date: 'Kasım 2025',
    comment:
      'Telefonla ulaştığınızda çağrı merkezi beklemeden doğrudan mühendise bağlanıyorsunuz. e-Defter berat gönderimini birlikte test ettik.',
  },
  {
    name: 'Cemil A.',
    role: 'Lojistik ve Depolama A.Ş.',
    date: 'Ekim 2025',
    comment:
      'İki şubemiz için Mali Mühür ve GİB portal yapılandırmasını aynı gün teslim aldık. Şeffaf fiyat ve eksiksiz teknik destek.',
  },
] as const;

function formatCurrencyTL(amount: number): string {
  return `₺${new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export function MaliMuhurPurchaseSection({
  productTitle,
  onBackHome,
  onBackAllProducts,
  onOpenCart,
}: MaliMuhurPurchaseSectionProps) {
  const { getProductPrice, setProductPrice, addToCart, isInCart, totalItemCount } = useCart();

  const unitPrice = getProductPrice('mali-muhur');
  const inCart = isInCart('mali-muhur');

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [reviewsOpen, setReviewsOpen] = useState(false);

  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [priceDraft, setPriceDraft] = useState('');
  const priceInputRef = useRef<HTMLInputElement | null>(null);

  const activePhoto = MALI_MUHUR_PHOTOS[activePhotoIndex] ?? MALI_MUHUR_PHOTOS[0];
  const lineTotal = unitPrice * quantity;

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
        setActivePhotoIndex((prev) => (prev === 0 ? MALI_MUHUR_PHOTOS.length - 1 : prev - 1));
      } else if (event.key === 'ArrowRight') {
        setActivePhotoIndex((prev) => (prev + 1) % MALI_MUHUR_PHOTOS.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen]);

  const startPriceEdit = () => {
    setPriceDraft(String(unitPrice).replace('.', ','));
    setIsEditingPrice(true);
  };

  const savePriceEdit = () => {
    const normalized = priceDraft.trim().replace(/\s+/g, '').replace(/\./g, '').replace(',', '.');
    const parsed = Number(normalized);
    if (Number.isFinite(parsed) && parsed >= 0) {
      setProductPrice('mali-muhur', parsed);
    }
    setIsEditingPrice(false);
  };

  const handleAddToCart = () => {
    addToCart('mali-muhur', productTitle, {
      maliProcessType: 'ilk-basvuru',
      quantity,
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
            <span className="text-slate-600">Mali Mühür</span>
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
                className={`relative flex-1 min-h-[340px] sm:min-h-[450px] bg-gradient-to-b from-[#f8f7ff] via-white to-[#f0efff]/65 flex items-center justify-center overflow-hidden ${
                  activePhoto.fit === 'cover'
                    ? ''
                    : activePhoto.isPortraitPhoto
                      ? 'p-4 sm:p-5'
                      : 'p-6 sm:p-8'
                }`}
              >
                <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#161433] text-white text-xs font-semibold">
                  <span>Tüzel Kişi · 3 Yıl Geçerli</span>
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
                  <ResilientImage
                    src={activePhoto.src}
                    alt={activePhoto.alt}
                    fallbackTitle={activePhoto.title}
                    loading="eager"
                    className={
                      activePhoto.fit === 'cover'
                        ? 'w-full h-full min-h-[340px] sm:min-h-[450px] object-cover'
                        : activePhoto.isPortraitPhoto
                          ? 'max-h-[460px] w-auto object-contain rounded-xl shadow-xs'
                          : 'w-full max-h-[360px] object-contain'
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
                    0{activePhotoIndex + 1} / 0{MALI_MUHUR_PHOTOS.length}
                  </span>
                </div>

                <div
                  role="list"
                  aria-label="Mali Mühür ürün görselleri"
                  className="grid grid-cols-3 gap-2.5"
                >
                  {MALI_MUHUR_PHOTOS.map((photo, idx) => {
                    const isSelected = idx === activePhotoIndex;
                    const useCoverThumb = photo.fit === 'cover' || photo.thumbFit === 'cover';
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setActivePhotoIndex(idx)}
                        aria-label={`${photo.title} görselini seç`}
                        aria-pressed={isSelected}
                        className={`aspect-square rounded-xl bg-[#f8f7ff] border transition-all flex items-center justify-center overflow-hidden ${
                          useCoverThumb ? 'p-0' : 'p-1.5'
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
                            useCoverThumb
                              ? `w-full h-full object-cover ${
                                  photo.isPortraitPhoto ? 'object-[center_20%]' : 'object-center'
                                }`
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
            <div className="w-full bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-7 lg:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                {/* Kicker + Rating Header */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <p className="font-semibold text-[#564fcc]">
                      TÜBİTAK Kamu SM <span aria-hidden="true">·</span> Tüzel Kişi Dijital Kaşesi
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
                    Mali Mühür Başvuru ve Kurulum Paketi (3 Yıllık)
                  </h1>

                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
                    Limited ve anonim şirketlerin e-Fatura, e-Arşiv ve e-Defter geçişlerinde
                    zorunlu olan Mali Mühür sürecini{' '}
                    <strong className="font-semibold text-[#161433]">
                      başvurudan PIN ve GİB kurulumuna kadar
                    </strong>{' '}
                    eksiksiz yönetiyoruz.
                  </p>
                </div>

                {/* Process Type (İlk Başvuru only) */}
                <div>
                  <p className="block text-xs font-semibold text-[#161433] mb-1.5">İşlem Türü</p>
                  <div className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#f8f7ff] border border-[#c4c1ff] rounded-xl text-sm font-semibold text-[#161433] flex items-center">
                    İlk Başvuru — Yeni Mali Mühür & Kurulum Desteği
                  </div>
                </div>

                {/* Pricing Surface */}
                <div className="rounded-xl bg-[#f0efff]/75 border border-[#d3d0ff] p-4 sm:p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#4c45b3]">
                      KDV Dahil <span aria-hidden="true">·</span> İlk Başvuru{' '}
                      <span aria-hidden="true">·</span> Uçtan Uca Kurulum Dahil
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
                          aria-label="Mali Mühür birim fiyatı (TL)"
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
                      <span className="text-xs font-semibold text-[#564fcc]">
                        Aynı Gün Başvuru Başlatma
                      </span>
                    </div>
                  )}

                  {quantity > 1 && !isEditingPrice && (
                    <p className="text-xs font-medium text-slate-600 pt-1 border-t border-[#d3d0ff]/70 tabular-nums">
                      {quantity} Adet Toplam:{' '}
                      <strong className="font-bold text-[#161433]">
                        {formatCurrencyTL(lineTotal)}
                      </strong>
                    </p>
                  )}
                </div>

                {/* 2-Column Package Checklist */}
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 pt-1">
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
                <div className="flex items-stretch gap-3">
                  <div
                    aria-label="Ürün adedi"
                    className="inline-flex items-center justify-between w-[128px] sm:w-[136px] min-h-[50px] rounded-xl border border-[#c4c1ff] bg-[#f8f7ff] overflow-hidden shrink-0"
                  >
                    <button
                      type="button"
                      onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                      aria-label="Adedi azalt"
                      className="w-10 h-full inline-flex items-center justify-center text-[#161433] hover:bg-[#e2e0ff]/70 transition-colors"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <span className="font-mono tabular-nums text-sm font-bold text-[#161433] select-none">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((prev) => Math.min(50, prev + 1))}
                      aria-label="Adedi artır"
                      className="w-10 h-full inline-flex items-center justify-center text-[#161433] hover:bg-[#e2e0ff]/70 transition-colors"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="flex-1 min-h-[50px] px-5 rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{inCart ? 'Sepeti Güncelle · Ödemeye Git' : 'Sepete Ekle'}</span>
                  </button>
                </div>

                <p className="pt-2 text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>GİB Mevzuatına Tam Uyumlu</span>
                  <span aria-hidden="true">·</span>
                  <span>e-Fatura, e-Arşiv, e-Defter ve e-İrsaliye</span>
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
                  TALLSOFT Mali Mühür başvuru ve kurulum hizmeti alan şirketlerin geri bildirimleri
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

        {/* Başvuru İçin Gerekli Evraklar */}
        <section
          id="mali-muhur-gerekli-evraklar"
          aria-labelledby="mali-muhur-required-docs-heading"
          className="mt-8 bg-white border border-[#d3d0ff] rounded-2xl p-5 sm:p-7 space-y-5"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#e2e0ff]">
            <div>
              <p className="text-xs font-semibold text-[#564fcc]">
                Hızlı İşlem ve Aynı Gün Aktivasyon
              </p>
              <h2
                id="mali-muhur-required-docs-heading"
                className="mt-0.5 font-display text-lg sm:text-xl font-bold text-[#161433]"
              >
                Başvuru İçin Gerekli Evraklar
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600">
                Sipariş sonrasında başvurunuzun bekletilmeden tamamlanması için aşağıdaki bilgi ve
                evrakları hazır bulundurmanız yeterlidir.
              </p>
            </div>
            <FileText className="w-5 h-5 text-[#564fcc] shrink-0" aria-hidden="true" />
          </div>

          <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-[#e2e0ff]">
              <h3 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                Mali Mühür
              </h3>
              <span className="text-xs font-medium text-[#564fcc]">
                Limited ve Anonim Şirketler (Tüzel Kişi)
              </span>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {MALI_MUHUR_REQUIRED_DOCS.map((doc) => (
                <li
                  key={doc}
                  className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                >
                  <Check
                    className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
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
                  setActivePhotoIndex((prev) =>
                    prev === 0 ? MALI_MUHUR_PHOTOS.length - 1 : prev - 1,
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
                  setActivePhotoIndex((prev) => (prev + 1) % MALI_MUHUR_PHOTOS.length)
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
