import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Pause, Play, X } from 'lucide-react';
import { EIMZA_GALLERY, type EImzaGalleryItem } from '../data/tallsoftData';
import { ResilientImage } from './ResilientImage';

interface EImzaGalleryShowcaseProps {
  variant?: 'hero' | 'card' | 'banner';
}

const SLIDE_INTERVAL_MS = 4500;

function getSurfaceClasses(item: EImzaGalleryItem) {
  return item.surface === 'light'
    ? 'bg-gradient-to-b from-white via-[#f8f7ff] to-[#f0efff]'
    : 'bg-[#0b0a19]';
}

function getImageClasses(item: EImzaGalleryItem) {
  const fitClass = item.fit === 'cover' ? 'object-cover object-center' : 'object-contain';
  const padding = item.paddingClass ? item.paddingClass : '';
  return `w-full h-full ${fitClass} ${padding}`.trim();
}

export function EImzaGalleryShowcase({ variant = 'hero' }: EImzaGalleryShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const slideCount = EIMZA_GALLERY.length;
  const activeItem = EIMZA_GALLERY[activeIndex] ?? EIMZA_GALLERY[0];

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev === 0 ? slideCount - 1 : prev - 1));
  }, [slideCount]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  useEffect(() => {
    if (isPaused || isHoveredOrFocused || lightboxOpen || prefersReducedMotion) return;
    const timer = window.setInterval(handleNext, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [handleNext, isHoveredOrFocused, isPaused, lightboxOpen, prefersReducedMotion]);

  useEffect(() => {
    if (!lightboxOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
      } else if (event.key === 'ArrowLeft') {
        handlePrev();
      } else if (event.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, lightboxOpen]);

  const handleSliderKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    }
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(delta) > 42) {
      if (delta > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="e-İmza fotoğraf sliderı"
      tabIndex={0}
      onKeyDown={handleSliderKeyDown}
      onMouseEnter={() => setIsHoveredOrFocused(true)}
      onMouseLeave={() => setIsHoveredOrFocused(false)}
      onFocus={() => setIsHoveredOrFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsHoveredOrFocused(false);
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-full flex flex-col gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6c63ff] rounded-2xl"
    >
      {/* Main Sliding Frame */}
      <div className="overflow-hidden rounded-2xl border border-[#d3d0ff] bg-white shadow-xs">
        <div
          className={`relative w-full ${
            variant === 'banner'
              ? 'h-[260px] sm:h-[380px] lg:h-[460px]'
              : variant === 'hero'
                ? 'aspect-[4/3]'
                : 'aspect-[16/11]'
          } overflow-hidden`}
        >
          {/* Horizontal Sliding Track */}
          <div
            className="flex h-full w-full transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${activeIndex * 100}%)` }}
          >
            {EIMZA_GALLERY.map((item, idx) => (
              <div
                key={item.id}
                aria-hidden={idx !== activeIndex}
                className={`w-full h-full shrink-0 ${getSurfaceClasses(item)}`}
              >
                <ResilientImage
                  src={item.src}
                  alt={item.alt}
                  fallbackTitle={item.title}
                  loading={idx === 0 && variant === 'hero' ? 'eager' : 'lazy'}
                  className={getImageClasses(item)}
                />
              </div>
            ))}
          </div>

          {/* Top-right expand button */}
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Görseli büyük önizlemede aç"
            className="absolute top-3 right-3 z-10 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#161433]/80 hover:bg-[#161433] text-white border border-white/15 backdrop-blur-xs transition-colors"
          >
            <Expand className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Left / Right Slider Navigation Arrows */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Önceki e-İmza fotoğrafı"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#161433]/75 hover:bg-[#161433] text-white border border-white/15 backdrop-blur-xs transition-colors"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Sonraki e-İmza fotoğrafı"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#161433]/75 hover:bg-[#161433] text-white border border-white/15 backdrop-blur-xs transition-colors"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Slide Dot Indicators Overlay */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#161433]/65 backdrop-blur-xs border border-white/15">
            {EIMZA_GALLERY.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`${idx + 1}. fotoğrafa geç: ${item.title}`}
                  className="p-0.5 flex items-center"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-200 ${
                      isSelected ? 'w-6 bg-white' : 'w-1.5 bg-white/45 hover:bg-white/75'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Caption & Slider Controls Bar */}
        <div className="px-4 py-3 border-t border-[#e2e0ff] bg-white flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-[#161433] truncate">
              {activeItem.title}
            </p>
            <p className="text-xs text-slate-600 truncate mt-0.5">{activeItem.caption}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono tabular-nums text-xs font-medium text-[#564fcc]">
              0{activeIndex + 1} / 0{slideCount}
            </span>
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? 'Slider oynatmayı başlat' : 'Slider oynatmayı duraklat'}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#d3d0ff] bg-[#f0efff]/60 hover:bg-[#e2e0ff] text-[#4c45b3] transition-colors"
            >
              {isPaused ? (
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-[#0b0a19]/90 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl bg-white rounded-2xl border border-[#363280] overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#e2e0ff]">
              <div className="min-w-0">
                <p className="font-display text-sm sm:text-base font-bold text-[#161433] truncate">
                  {activeItem.title}
                </p>
                <p className="text-xs text-slate-500 truncate">{activeItem.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Önizlemeyi kapat"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#d3d0ff] text-[#161433] hover:bg-[#f0efff] transition-colors shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div
              className={`relative w-full aspect-[16/10] max-h-[70vh] ${getSurfaceClasses(
                activeItem,
              )} flex items-center justify-center`}
            >
              <ResilientImage
                src={activeItem.src}
                alt={activeItem.alt}
                fallbackTitle={activeItem.title}
                loading="eager"
                className="w-full h-full object-contain p-3 sm:p-5"
              />

              <button
                type="button"
                onClick={handlePrev}
                aria-label="Önceki görsel"
                className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#161433]/85 hover:bg-[#161433] text-white border border-white/15 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Sonraki görsel"
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#161433]/85 hover:bg-[#161433] text-white border border-white/15 transition-colors"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="px-5 py-3 bg-[#f0efff]/70 border-t border-[#e2e0ff] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto">
                {EIMZA_GALLERY.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={item.title}
                    className={`w-12 h-9 rounded-md overflow-hidden border shrink-0 transition-all ${getSurfaceClasses(
                      item,
                    )} ${
                      idx === activeIndex
                        ? 'border-[#564fcc] ring-2 ring-[#6c63ff]/40'
                        : 'border-[#d3d0ff] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <ResilientImage
                      src={item.src}
                      alt={item.alt}
                      fallbackTitle={item.title}
                      className={
                        item.surface === 'light'
                          ? 'w-full h-full object-contain p-0.5'
                          : 'w-full h-full object-cover'
                      }
                    />
                  </button>
                ))}
              </div>
              <span className="font-mono tabular-nums text-xs font-semibold text-[#564fcc] shrink-0">
                0{activeIndex + 1} / 0{slideCount}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface EImzaEditorialGalleryProps {
  onAddToCart?: () => void;
  onOpenAbout?: () => void;
  onSelectMaliMuhur?: () => void;
}

const PACKAGE_INCLUSIONS = [
  { item: 'Nitelikli elektronik sertifika (3 yıl)', status: 'Dahil', included: true },
  { item: 'Akıllı kart okuyucu / USB token', status: 'Dahil', included: true },
  { item: 'Kurulum ve sürücü yükleme', status: 'Dahil, ücretsiz', included: true },
  { item: 'Aktivasyon desteği', status: 'Dahil, ücretsiz', included: true },
  { item: '3 yıl boyunca teknik destek', status: 'Dahil, ücretsiz', included: true },
  { item: 'Kargo', status: 'Hariç (₺250), ertesi gün', included: false },
] as const;

const WHY_TALLSOFT_ITEMS = [
  {
    title: 'Kurulumu biz yapıyoruz.',
    text: 'Sağlayıcıların çoğu sertifikayı gönderir, kurulumu size bırakır. Sürücü yükleme, sertifika tanıtma ve PIN belirleme adımlarında takılırsanız servis çağırmanız gerekir (piyasada 200-500 TL). Bizde bu adımların hepsi ücretsiz destek kapsamında.',
  },
  {
    title: 'Ertesi gün teslim.',
    text: 'Online ödeme sonrası kargoya aynı gün veriyoruz. Konya içindeyseniz ofisimizden elden teslim alabilirsiniz.',
  },
  {
    title: 'Online ödeme.',
    text: 'Kredi kartı ile ödeyebilirsiniz. Örneğin PTT kanalında yalnızca şubeden nakit ödeme kabul edilir.',
  },
  {
    title: 'Tek fiyat.',
    text: 'Kart okuyucu, kurulum veya destek için sonradan ek ücret çıkmaz.',
  },
] as const;

const EIMZA_FEATURES = [
  {
    label: 'Yasal geçerlilik',
    value: '5070 sayılı kanun kapsamında ıslak imza ile eşdeğer',
  },
  {
    label: 'Geçerlilik süresi',
    value: '3 yıl (1 ve 2 yıllık seçenekler için bize ulaşın)',
  },
  {
    label: 'Dosya uyumluluğu',
    value: 'PDF, Word, Excel, JPEG ve PNG',
  },
  {
    label: 'Bağlantı',
    value: 'USB, dizüstü ve masaüstü bilgisayarlarda ek donanım gerektirmez',
  },
  {
    label: 'Gösterge',
    value: 'Cihaz üzerindeki ışık, kartın aktif olduğunu gösterir',
  },
  {
    label: 'Uygulama',
    value: 'Mobil ve masaüstü imzalama uygulamaları, ek yazılım lisansı gerekmez',
  },
  {
    label: 'Altyapı uyumu',
    value: 'EKAP, UYAP, MEDULA, GİB ve e-Devlet dahil yaygın kamu sistemlerinde çalışır',
  },
] as const;

const WHO_SHOULD_BUY = [
  {
    group: 'Kamu ihalesine girenler',
    detail: 'EKAP üzerinden teklif vermek için zorunlu.',
    tag: 'EKAP İçin E-İmza',
  },
  {
    group: 'Avukatlar',
    detail: 'UYAP’ta dava açma ve evrak sunma işlemlerinde gerekli.',
    tag: 'UYAP İçin E-İmza',
  },
  {
    group: 'Hekim ve eczacılar',
    detail: 'MEDULA ve e-reçete süreçlerinde.',
    tag: 'E-Reçete İçin E-İmza',
  },
  {
    group: 'Şahıs şirketi sahipleri',
    detail: 'E-fatura, e-defter ve resmi başvurular için.',
    tag: 'Şahıs Şirketi İçin E-İmza',
  },
  {
    group: 'A.Ş. ve Ltd. Şti. yöneticileri',
    detail: 'MERSİS, KEP ve e-tebligat işlemlerinde.',
    tag: 'Kurumsal Şirketler İçin E-İmza',
  },
  {
    group: 'E-ticaret işletmeleri',
    detail: 'ETBİS kaydı ve sözleşme süreçlerinde.',
    tag: 'E-Ticaret İçin E-İmza',
  },
  {
    group: 'Mimarlar',
    detail: 'Belediye e-ruhsat, mimari proje onayları ve oda işlemlerinde.',
    tag: 'Mimarlar İçin E-İmza',
  },
  {
    group: 'Mühendisler',
    detail: 'Yapı denetim, proje imzalama, teknik rapor ve TMMOB süreçlerinde.',
    tag: 'Mühendisler İçin E-İmza',
  },
] as const;

const APPLICATION_STEPS = [
  {
    step: '01',
    title: 'Sipariş verin.',
    desc: 'Sepete ekleyip kredi kartı ile online ödeme yapın.',
  },
  {
    step: '02',
    title: 'Bilgilerinizi iletin.',
    desc: 'Başvuru için T.C. kimlik numaranız ve iletişim bilgileriniz yeterli.',
  },
  {
    step: '03',
    title: 'Kimliğinizi e-Devlet ile doğrulayın.',
    desc: 'Ofise veya notere gitmenize gerek yok, doğrulama uzaktan tamamlanır.',
  },
  {
    step: '04',
    title: 'SMS onayı verin.',
    desc: 'Telefonunuza gelen kodla başvurunuzu onaylayın.',
  },
  {
    step: '05',
    title: 'Teslim alın.',
    desc: 'Ertesi gün kargo veya Konya ofisimizden elden teslim.',
  },
  {
    step: '06',
    title: 'Kurulumu birlikte yapalım.',
    desc: 'Bizi arayın, sürücü kurulumundan PIN belirlemeye kadar adımları ücretsiz olarak birlikte tamamlayalım.',
  },
] as const;

const SETUP_RESOURCES = [
  'E-İmza Kurulumu Nasıl Yapılır?',
  'Sürücü Yükleme Rehberi',
  'E-İmza Aktivasyonu',
  'PIN Kodu Belirleme ve Değiştirme',
  'PDF’e E-İmza Nasıl Atılır?',
] as const;

const THINGS_TO_KNOW = [
  {
    title: 'Fiyata KDV dahildir.',
    desc: 'Sepette ek vergi çıkmaz.',
  },
  {
    title: 'Sertifika kişiye özeldir.',
    desc: 'Başkasına devredilemez, şirket adına alınsa dahi imza yetkilisi gerçek kişi adına düzenlenir.',
  },
  {
    title: 'Süre dolmadan yenileyin.',
    desc: 'Geçerlilik bitiminde imzalama yetkiniz durur. Süreç için: E-İmza Yenileme ve E-İmza Süresi Kaç Yıl?',
  },
  {
    title: 'PIN’inizi unutmayın.',
    desc: 'Arka arkaya hatalı giriş kartı bloke eder. Çözüm: PIN Bloke Kaldırma',
  },
  {
    title: 'Kaybolursa hemen bildirin.',
    desc: 'Sertifikanın kötüye kullanılmaması için derhal iptal edilmesi gerekir. Detay: E-İmza Kayboldu veya Çalındı',
  },
  {
    title: 'Kart okuyucu sertifikadan bağımsızdır.',
    desc: 'Yenilemede aynı okuyucuyu kullanabilirsiniz, tekrar donanım almanız gerekmez.',
  },
] as const;

const EIMZA_FAQS = [
  {
    q: 'E-imza ne kadar sürede elime geçer?',
    a: 'Online ödemenizi ve e-Devlet doğrulamanızı tamamladıktan sonra siparişinizi aynı gün kargoya veriyoruz, ertesi gün adresinizde oluyor. Konya içindeyseniz ofisimizden elden teslim alabilirsiniz.',
  },
  {
    q: 'Paket elime açılmadan mı ulaşıyor?',
    a: 'Evet. Paketiniz kargoya verilmeden önce numaralı, açıldığında iz bırakan bir güvenlik bandıyla mühürlenir. Bant sağlamsa paket yolda açılmamıştır.',
  },
  {
    q: 'Fiyata neler dahil?',
    a: '₺2.500 fiyatına 3 yıllık nitelikli elektronik sertifika, akıllı kart okuyucu, kurulum, aktivasyon, 3 yıl teknik destek dahildir. KDV dahildir. Kargo ücreti (₺250) ödeme adımında ayrıca eklenir; bunun dışında sonradan ek ücret çıkmaz.',
  },
  {
    q: 'Kart okuyucuyu ayrıca almam gerekir mi?',
    a: 'Hayır, paketimize dahil. Bazı sağlayıcılarda mini token veya kart okuyucu ayrı satılır ve toplam maliyeti 500-800 TL artırır.',
  },
  {
    q: 'E-imza yasal olarak ıslak imza yerine geçer mi?',
    a: 'Evet. 5070 sayılı Elektronik İmza Kanunu’na göre nitelikli elektronik imza, ıslak imza ile aynı hukuki sonucu doğurur. Kanunun istisna tuttuğu işlemler vardır (örneğin teminat sözleşmeleri ve resmi şekle tabi bazı işlemler).',
  },
  {
    q: 'Şirketim için mi kendi adıma mı almalıyım?',
    a: 'E-imza her zaman gerçek kişi adına düzenlenir. Şirket işlemlerinde imza yetkilisi kendi adına aldığı e-imzayı kullanır. Tüzel kişi adına fatura ve beyanname imzalamak içinse mali mühür gerekir.',
  },
  {
    q: 'Kurulumu yapamazsam ne olur?',
    a: 'Bizi arayın, birlikte yapalım. Kurulum, sürücü yükleme, aktivasyon ve PIN belirleme adımları ücretsiz destek kapsamında.',
  },
  {
    q: 'Kredi kartı ile ödeyebilir miyim?',
    a: 'Evet, siparişinizi online olarak kredi kartıyla tamamlayabilirsiniz.',
  },
  {
    q: '1 veya 2 yıllık seçenek var mı?',
    a: 'Var, bizimle iletişime geçmeniz yeterli. Ancak birim maliyet açısından 3 yıllık paket belirgin şekilde avantajlı. Karşılaştırma için: E-İmza Fiyatları 2026.',
  },
  {
    q: 'Süresi dolunca ne oluyor?',
    a: 'Geçerlilik bitiminde imza atamazsınız, yenileme başvurusu yapmanız gerekir. Yenilemede kart okuyucuyu tekrar almanıza gerek yoktur. Detay: E-İmza Yenileme.',
  },
  {
    q: 'Hangi sistemlerde kullanabilirim?',
    a: 'EKAP, UYAP, MEDULA, GİB, e-Devlet ve KEP başta olmak üzere nitelikli elektronik imza kabul eden tüm sistemlerde kullanabilirsiniz. Ayrıca PDF, Word ve Excel dosyalarını imzalayabilirsiniz.',
  },
  {
    q: 'Sertifika kim tarafından üretiliyor?',
    a: 'Sertifikalar, BTK onaylı elektronik sertifika hizmet sağlayıcısı Arkİmza tarafından üretilir. Tallsoft, Arkİmza’nın yetkili satıcısı olarak satış, kurulum ve destek hizmeti verir.',
  },
  {
    q: 'Konya dışındayım, sorun olur mu?',
    a: 'Hayır. Başvuru ve kimlik doğrulama tamamen online yapılır, e-imzanız kargoyla Türkiye’nin her yerine ulaşır. Kurulum desteğini de uzaktan veriyoruz. Konya’daki müşterilerimiz için ayrıca ofisten elden teslim seçeneği var.',
  },
] as const;

const SEALED_DELIVERY_VISUALS: EImzaGalleryItem[] = [
  {
    id: 'void-muhurlu-paket',
    src: '/assets/aistudio/e-imza-guvenlik-bandi-muhurlu-paket_468c323d.webp',
    alt: 'VOID güvenlik bandı ve hologram etiketle mühürlenmiş e-imza paketi',
    title: 'VOID güvenlik bandı ve hologram etiketle mühürlenmiş e-imza paketi',
    caption: 'Mühürlü paket. Temsili görseldir.',
    surface: 'light',
    fit: 'cover',
  },
  {
    id: 'void-bandi-izi',
    src: '/assets/aistudio/e-imza-guvenlik-bandi-void-izi_6cc845d1.webp',
    alt: 'Güvenlik bandı açıldığında kutu üzerinde kalan VOID izi',
    title: 'Güvenlik bandı açıldığında kutu üzerinde kalan VOID izi',
    caption: 'Bant açıldığında kalan VOID izi. Temsili görseldir.',
    surface: 'light',
    fit: 'cover',
  },
];

const EDITORIAL_VISUALS: EImzaGalleryItem[] = [...SEALED_DELIVERY_VISUALS, ...EIMZA_GALLERY];

export function EImzaEditorialGallery({
  onAddToCart,
  onOpenAbout,
  onSelectMaliMuhur,
}: EImzaEditorialGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [openFaqIndices, setOpenFaqIndices] = useState<number[]>([0, 1, 2]);
  const selectedItem = selectedIndex !== null ? EDITORIAL_VISUALS[selectedIndex] : null;

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedIndex(null);
      } else if (event.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : prev === 0 ? EDITORIAL_VISUALS.length - 1 : prev - 1,
        );
      } else if (event.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : prev === EDITORIAL_VISUALS.length - 1 ? 0 : prev + 1,
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex]);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx],
    );
  };

  const renderInlineFigure = (
    visualIdx: number,
    captionTitle?: string,
    captionSub?: string,
    aspectClass = 'aspect-[16/10]',
  ) => {
    const item = EDITORIAL_VISUALS[visualIdx];
    if (!item) return null;
    return (
      <figure className="group bg-white border border-[#d3d0ff] hover:border-[#6c63ff] rounded-2xl overflow-hidden transition-colors flex flex-col">
        <button
          type="button"
          onClick={() => setSelectedIndex(visualIdx)}
          aria-label={`Görseli büyüt: ${captionTitle || item.title}`}
          className={`relative w-full ${aspectClass} overflow-hidden text-left ${getSurfaceClasses(
            item,
          )}`}
        >
          <ResilientImage
            src={item.src}
            alt={captionTitle || item.alt}
            fallbackTitle={captionTitle || item.title}
            className={`${getImageClasses(
              item,
            )} group-hover:scale-[1.02] transition-transform duration-300`}
          />
          <span className="absolute top-3 right-3 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#161433]/75 text-white opacity-0 group-hover:opacity-100 transition-opacity">
            <Expand className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </button>
        <figcaption className="px-4 py-3 border-t border-[#e2e0ff] bg-white">
          <p className="font-display text-xs sm:text-sm font-bold text-[#161433]">
            {captionTitle || item.title}
          </p>
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500">
            {captionSub || item.caption}
          </p>
        </figcaption>
      </figure>
    );
  };

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-[#f8f7ff] border-t border-[#e2e0ff]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-10 sm:space-y-12">
        {/* 1. TOP: Mühürlü ve numaralı teslimat (uses the two uploaded VOID security band photos) */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-semibold text-[#564fcc]">
              Güvenli Paketleme · 6 Haneli VOID Mührü
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433]">
              Mühürlü ve numaralı teslimat
            </h2>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-700">
              E-imza paketiniz, kargoya verilmeden önce ofisimizde 6 haneli numaralı VOID güvenlik
              bandı ve hologramlı güvenlik etiketiyle mühürlenir. Bu etiketler açıldığında iz
              bırakır ve yerine yeniden yapıştırılamaz; böylece paketin size ulaşana kadar
              açılmadığını kendiniz görebilirsiniz. Teslim alırken bandı kontrol edin; bant açılmış
              ya da zarar görmüşse paketi açmadan bizi arayın.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {renderInlineFigure(
              0,
              'VOID güvenlik bandı ve hologram etiketle mühürlenmiş e-imza paketi',
              'Mühürlü paket. Temsili görseldir.',
              'aspect-[16/9]',
            )}
            {renderInlineFigure(
              1,
              'Güvenlik bandı açıldığında kutu üzerinde kalan VOID izi',
              'Bant açıldığında kalan VOID izi. Temsili görseldir.',
              'aspect-[16/9]',
            )}
          </div>
        </article>

        {/* 2. Intro & Fiyat ve Paket İçeriği */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs sm:text-sm font-semibold text-[#564fcc]">
                Detaylı Ürün Açıklaması · 3 Yıllık Arkİmza Paketi
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433] leading-tight">
                Nitelikli elektronik imza sertifikası, akıllı kart okuyucu, ücretsiz kurulum ve
                teknik destek dahil tek fiyat: <span className="text-[#564fcc]">₺2.500</span>
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-slate-700">
                Nitelikli elektronik imza sertifikası, akıllı kart okuyucu, ücretsiz kurulum ve
                teknik destek dahil tek fiyat: <strong>₺2.500 (KDV dahil, 3 yıl geçerli)</strong>.
                Başvurunuzu online yapın, e-Devlet ile kimliğinizi doğrulayın, e-imzanız ertesi gün
                kargoyla adresinizde olsun. Konya’daysanız ofisimizden elden de teslim
                alabilirsiniz.
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-slate-700">
                Tallsoft, BTK onaylı elektronik sertifika hizmet sağlayıcısı (ESHS) Arkİmza’nın
                yetkili satıcısıdır. Sattığımız sertifika, 5070 sayılı Elektronik İmza Kanunu
                kapsamında ıslak imza ile aynı hukuki geçerliliğe sahiptir.
              </p>
            </div>

            <div className="lg:col-span-5">
              {renderInlineFigure(
                2,
                'ARKSIGNER USB Token Donanımı Dahil',
                '3 yıllık nitelikli sertifika ve akıllı kart okuyucu tek pakette',
              )}
            </div>
          </div>

          {/* Fiyat ve Paket İçeriği */}
          <div className="pt-8 border-t border-[#e2e0ff] space-y-5">
            <div className="max-w-3xl">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Fiyat ve Paket İçeriği
              </h3>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-600">
                E-imza fiyatlarını karşılaştırırken en sık yapılan hata, yalnızca sertifika bedeline
                bakmaktır. E-imzayı kullanabilmek için üç şeye ihtiyacınız var: sertifika, kart
                okuyucu donanımı ve kurulum. Bizim paketimizde üçü de dahil, ek ödeme çıkmaz.
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#d3d0ff]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f0efff] text-[#161433] text-xs sm:text-sm">
                    <th className="py-3.5 px-4 sm:px-5 font-bold">Pakete dahil olanlar</th>
                    <th className="py-3.5 px-4 sm:px-5 font-bold text-right sm:text-left">Durum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e0ff] text-xs sm:text-sm bg-white">
                  {PACKAGE_INCLUSIONS.map((row) => (
                    <tr key={row.item}>
                      <td className="py-3 px-4 sm:px-5 font-medium text-[#161433]">{row.item}</td>
                      <td className="py-3 px-4 sm:px-5 text-right sm:text-left">
                        <span
                          className={`inline-block font-semibold ${
                            row.included ? 'text-[#4c45b3]' : 'text-slate-600'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl bg-[#f0efff]/70 border border-[#d3d0ff] p-4 sm:p-5 space-y-3 text-xs sm:text-sm leading-relaxed text-slate-700">
              <p>
                Aynı kapsamdaki 3 yıllık paketlerin güncel 2026 fiyatları:{' '}
                <strong className="text-[#161433]">PTT 3.500,00 ₺</strong>,{' '}
                <strong className="text-[#161433]">E-İmza TR 3.999,00 ₺</strong>,{' '}
                <strong className="text-[#161433]">E-Tuğra 4.600,00 ₺</strong>,{' '}
                <strong className="text-[#161433]">TÜRKTRUST 4.900,00 ₺</strong>. Sağlayıcı
                bazında detaylı kıyaslama, gizli maliyet kalemleri ve 1 ile 2 yıllık paket fiyatları
                için <strong className="text-[#4c45b3]">E-İmza Fiyatları 2026</strong>{' '}
                karşılaştırmamıza göz atabilirsiniz.
              </p>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="font-medium text-[#161433]">
                  Sepete ekleyerek başvurunuzu birkaç dakikada tamamlayabilirsiniz.
                </p>
                {onAddToCart && (
                  <button
                    type="button"
                    onClick={onAddToCart}
                    className="inline-flex items-center justify-center px-4 py-2 min-h-[40px] rounded-lg bg-[#564fcc] hover:bg-[#4c45b3] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    Sepete Ekle (₺2.500)
                  </button>
                )}
              </div>
            </div>
          </div>
        </article>

        {/* 3. Neden Tallsoft? (uses gallery images 5 & 2 -> indices 7 & 4) */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
                  Neden Tallsoft?
                </h3>
                <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                  Fiyat farkı tek başına yeterli bir gerekçe değil. Asıl fark, kutuyu açtıktan sonra
                  başlıyor.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {WHY_TALLSOFT_ITEMS.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 space-y-1.5"
                  >
                    <h4 className="font-display text-sm sm:text-base font-bold text-[#161433]">
                      {item.title}
                    </h4>
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-600">{item.text}</p>
                  </div>
                ))}
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-slate-700 pt-2 border-t border-[#e2e0ff]">
                Tall Soft, 2017’den beri Konya merkezli faaliyet gösteren, Konya Esnaf ve
                Sanatkarlar Odası’na kayıtlı (Sicil No: 179189) bir işletmedir. Sattığımız
                sertifikalar BTK onaylı ESHS Arkİmza tarafından üretilir. İşletme bilgilerimizi{' '}
                {onOpenAbout ? (
                  <button
                    type="button"
                    onClick={onOpenAbout}
                    className="font-semibold text-[#564fcc] hover:text-[#161433] underline underline-offset-2"
                  >
                    Hakkımızda sayfamızdan
                  </button>
                ) : (
                  <strong className="text-[#4c45b3]">Hakkımızda sayfamızdan</strong>
                )}{' '}
                doğrulayabilirsiniz.
              </p>
            </div>

            <div className="lg:col-span-5 space-y-5">
              {renderInlineFigure(
                7,
                'Cihaz, Altyapı ve Yazılımda Tek Muhatap',
                'Kurulum, aktivasyon ve 3 yıl boyunca ücretsiz teknik destek tek merkezde',
              )}
              {renderInlineFigure(
                4,
                '15 Dakikada Aktivasyon ve Kurulum',
                'Konya ofisimizden elden teslim veya 81 ile aynı gün kargo ve uzaktan kurulum',
              )}
            </div>
          </div>
        </article>

        {/* 4. Özellikler & Kimler Almalı? (uses gallery images 4 & 3 -> indices 6 & 5) */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
            <div className="lg:col-span-7 space-y-4">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Özellikler
              </h3>
              <dl className="divide-y divide-[#e2e0ff] border-t border-b border-[#e2e0ff]">
                {EIMZA_FEATURES.map((feat) => (
                  <div
                    key={feat.label}
                    className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-3 text-xs sm:text-sm"
                  >
                    <dt className="sm:col-span-4 font-bold text-[#161433]">{feat.label}:</dt>
                    <dd className="sm:col-span-8 text-slate-600">{feat.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-5 space-y-5">
              {renderInlineFigure(
                6,
                'PDF, Word, Excel ve Kamu Sistemleriyle Tam Uyum',
                'EKAP, UYAP, MEDULA, GİB ve e-Devlet süreçlerinde kesintisiz imzalama',
              )}
              {renderInlineFigure(
                5,
                'Yüksek Güvenlikli Akıllı Kart Altyapısı',
                '5070 sayılı kanuna tam uyumlu, 7/24 kullanıma hazır donanım',
              )}
            </div>
          </div>

          <div className="pt-8 border-t border-[#e2e0ff] space-y-5">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Kimler Almalı?
              </h3>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                E-imza artık yalnızca kurumsal bir ihtiyaç değil. En sık karşılaştığımız kullanım
                senaryoları:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {WHO_SHOULD_BUY.map((item) => (
                <div
                  key={item.group}
                  className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 flex flex-col justify-between gap-2"
                >
                  <div>
                    <h4 className="font-display text-sm font-bold text-[#161433]">{item.group}</h4>
                    <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-600">
                      {item.detail}
                    </p>
                  </div>
                  <p className="text-[11px] font-semibold text-[#564fcc]">Detay: {item.tag}</p>
                </div>
              ))}
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-slate-700 bg-[#f0efff]/65 border border-[#d3d0ff] rounded-xl p-4">
              Tüzel kişi adına fatura ve beyanname imzalamanız gerekiyorsa e-imza değil{' '}
              {onSelectMaliMuhur ? (
                <button
                  type="button"
                  onClick={onSelectMaliMuhur}
                  className="font-semibold text-[#564fcc] hover:text-[#161433] underline underline-offset-2"
                >
                  mali mühür
                </button>
              ) : (
                <strong>mali mühür</strong>
              )}{' '}
              gerekir. İkisi arasındaki farkı{' '}
              <strong className="text-[#161433]">E-İmza ile Mali Mühür Farkı</strong> yazımızda
              açıkladık.
            </p>
          </div>
        </article>

        {/* 5. Başvuru Adımları, Kurulum ve Aktivasyon & Bilinmesi Gerekenler (uses gallery image 1 -> index 3) */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
            <div className="lg:col-span-7 space-y-5">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Başvuru Adımları
              </h3>

              <ol className="space-y-3">
                {APPLICATION_STEPS.map((item) => (
                  <li
                    key={item.step}
                    className="flex items-start gap-3.5 rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-3.5 sm:p-4"
                  >
                    <span className="font-mono text-xs font-bold text-white bg-[#564fcc] rounded-lg px-2 py-1 shrink-0 mt-0.5">
                      {item.step}
                    </span>
                    <div className="text-xs sm:text-sm leading-relaxed text-slate-600">
                      <strong className="text-[#161433]">{item.title}</strong> {item.desc}
                    </div>
                  </li>
                ))}
              </ol>

              <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                Başvuru sürecinin tamamını adım adım anlattığımız{' '}
                <strong className="text-[#161433]">E-İmza Başvurusu Nasıl Yapılır?</strong>{' '}
                rehberimize de bakabilirsiniz. E-Devlet üzerinden başvurunun nasıl işlediğini merak
                ediyorsanız: <strong className="text-[#161433]">E-Devlet Üzerinden E-İmza</strong>.
              </p>
              <p className="text-sm font-bold text-[#4c45b3]">
                Siparişinizi bugün verirseniz e-imzanız yarın elinizde olur.
              </p>
            </div>

            <div className="lg:col-span-5 space-y-5">
              {renderInlineFigure(
                3,
                'Kolay Kurulum, Aktivasyon ve Sertifika Yenileme',
                'Sürücü yükleme, PIN belirleme ve aktivasyon adımlarında ücretsiz uzman desteği',
              )}

              <div className="rounded-2xl bg-[#f0efff]/75 border border-[#d3d0ff] p-5 space-y-3">
                <h4 className="font-display text-base sm:text-lg font-bold text-[#161433]">
                  Kurulum ve Aktivasyon
                </h4>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                  İlk kez e-imza alanların en çok zorlandığı aşama kurulum. Kart okuyucunun
                  tanınmaması, sürücünün yüklenmemesi veya sertifikanın görünmemesi sık karşılaşılan
                  durumlar. Bu adımların hepsinde ücretsiz destek veriyoruz, ancak kendiniz
                  ilerlemek isterseniz hazır kaynaklarımız var:
                </p>
                <ul className="space-y-2 pt-1">
                  {SETUP_RESOURCES.map((res) => (
                    <li
                      key={res}
                      className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#4c45b3]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#564fcc] shrink-0" />
                      <span>{res}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Bilinmesi Gerekenler */}
          <div className="pt-8 border-t border-[#e2e0ff] space-y-4">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#161433]">
                Bilinmesi Gerekenler
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Satın almadan önce netleşmesinde fayda olan noktalar:
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {THINGS_TO_KNOW.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 text-xs sm:text-sm leading-relaxed text-slate-600"
                >
                  <p className="font-bold text-[#161433]">{item.title}</p>
                  <p className="mt-1">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* 6. Sıkça Sorulan Sorular */}
        <article className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-5">
          <div>
            <p className="text-xs font-semibold text-[#564fcc]">Merak Edilenler</p>
            <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#161433]">
              Sıkça Sorulan Sorular
            </h3>
          </div>

          <div className="divide-y divide-[#e2e0ff] border-t border-b border-[#e2e0ff]">
            {EIMZA_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndices.includes(idx);
              return (
                <div key={faq.q} className="py-3.5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex items-center justify-between gap-4 text-left py-1"
                  >
                    <span className="font-display text-sm sm:text-base font-bold text-[#161433]">
                      {faq.q}
                    </span>
                    <span className="font-mono text-lg font-semibold text-[#564fcc] shrink-0">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-2 pr-6 text-xs sm:text-sm leading-relaxed text-slate-600">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </article>
      </div>

      {/* Lightbox Modal for inline images */}
      {selectedItem && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
          onClick={() => setSelectedIndex(null)}
          className="fixed inset-0 z-50 bg-[#0b0a19]/90 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl bg-white rounded-2xl border border-[#363280] overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#e2e0ff]">
              <div className="min-w-0">
                <p className="font-display text-sm sm:text-base font-bold text-[#161433] truncate">
                  {selectedItem.title}
                </p>
                <p className="text-xs text-slate-500 truncate">{selectedItem.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Görseli kapat"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#d3d0ff] text-[#161433] hover:bg-[#f0efff] transition-colors shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div
              className={`relative w-full aspect-[16/10] max-h-[72vh] ${getSurfaceClasses(
                selectedItem,
              )} flex items-center justify-center`}
            >
              <ResilientImage
                src={selectedItem.src}
                alt={selectedItem.alt}
                fallbackTitle={selectedItem.title}
                loading="eager"
                className="w-full h-full object-contain p-3 sm:p-5"
              />
              <button
                type="button"
                onClick={() =>
                  setSelectedIndex(
                    selectedIndex === 0 ? EDITORIAL_VISUALS.length - 1 : selectedIndex - 1,
                  )
                }
                aria-label="Önceki görsel"
                className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#161433]/85 hover:bg-[#161433] text-white border border-white/15 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setSelectedIndex(
                    selectedIndex === EDITORIAL_VISUALS.length - 1 ? 0 : selectedIndex + 1,
                  )
                }
                aria-label="Sonraki görsel"
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#161433]/85 hover:bg-[#161433] text-white border border-white/15 transition-colors"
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
