import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  Pause,
  Pencil,
  Play,
  Receipt,
  ShieldCheck,
  ShoppingCart,
  Sprout,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { SERVICES, TALLSOFT_ASSETS } from '../data/tallsoftData';
import {
  EFATURA_KONTOR_TIERS,
  formatPriceTL,
  getEfaturaKontorPriceKey,
  useCart,
  type EfaturaKontorId,
} from '../context/CartContext';
import { ResilientImage } from './ResilientImage';

interface ProductOrderConfiguratorProps {
  productId: string;
  productTitle: string;
  onOpenCart: () => void;
  selectedEBelgeId?: EBelgeProductDetail['id'];
  onSelectEBelgeId?: (id: EBelgeProductDetail['id']) => void;
}

interface OrderSidebarVisual {
  id: string;
  src: string;
  alt: string;
  secondarySrc?: string;
  secondaryAlt?: string;
  title: string;
  caption: string;
  imageClass?: string;
  stageBgClass?: string;
}

const ORDER_SIDEBAR_VISUALS: Record<string, OrderSidebarVisual[]> = {
  'e-imza': [
    {
      id: 'order-eimza-1',
      src: '/assets/aistudio/1_c4eca886.png',
      alt: 'ARK İMZA Connect2Sign orijinal ürün kutusu ve ARKSIGNER beyaz USB e-İmza cihazı',
      title: 'Orijinal ARK İMZA Connect2Sign Kutu İçeriği',
      caption: 'BTK onaylı nitelikli elektronik sertifika ve USB token donanımı tek kutuda',
      imageClass: 'object-contain',
      stageBgClass: 'bg-white',
    },
    {
      id: 'order-eimza-2',
      src: '/assets/aistudio/2_393474fb.png',
      alt: 'Mavi durum ışıklı beyaz ARKSIGNER USB e-İmza akıllı kart cihazı',
      title: 'Kompakt ve Güvenli ARKSIGNER USB Token',
      caption: '5070 sayılı kanuna tam uyumlu, tak-çalıştır yüksek güvenlikli akıllı kart donanımı',
      imageClass: 'object-contain',
      stageBgClass: 'bg-white',
    },
  ],
  'e-fatura': [
    {
      id: 'order-efatura-1',
      src: TALLSOFT_ASSETS.efaturaBelge,
      alt: 'TALLSOFT e-BELGE e-Fatura, e-Arşiv ve e-İrsaliye çözümleri',
      title: 'GİB Uyumlu e-Belge Platformu',
      caption: 'e-Fatura, e-Arşiv, e-İrsaliye ve e-SMM süreçleriniz tek panelde',
      imageClass: 'object-contain p-6 sm:p-8',
    },
  ],
  'mali-muhur': [
    {
      id: 'order-malimuhur-1',
      src: TALLSOFT_ASSETS.maliMuhurToken,
      alt: 'Kamu SM TÜBİTAK BİLGEM Mali Mühür USB cihazı',
      title: 'Tüzel Kişi Mali Mühür Desteği',
      caption: 'Kamu SM başvuru takibi, PIN oluşturma ve GİB portalı başlangıç ayarları',
      imageClass: 'object-contain p-6 sm:p-8',
    },
  ],
  kep: [
    {
      id: 'order-kep-1',
      src: TALLSOFT_ASSETS.kepLogo,
      alt: 'Kayıtlı Elektronik Posta (K.E.P.) resmi iletişim görseli',
      title: 'BTK Yetkili KEP Altyapısı',
      caption: 'Gönderim, iletim ve okunma zamanı yasal delil niteliğinde resmi iletişim',
      imageClass: 'object-contain p-6 sm:p-8',
    },
  ],
};

interface EBelgeProductDetail {
  id: 'e-fatura' | 'e-irsaliye' | 'e-smm' | 'e-mustahsil';
  label: string;
  fullName: string;
  shortTag: string;
  image: string;
  imageAlt: string;
  secondaryImage?: string;
  secondaryImageAlt?: string;
  whatIsIt: string;
  whoUsesIt?: string;
  requirement?: string;
  features: string[];
  advantageCards?: { title: string; description: string }[];
}

const EFATURA_EBELGE_ITEMS: EBelgeProductDetail[] = [
  {
    id: 'e-fatura',
    label: 'e-Fatura / e-Arşiv Fatura',
    fullName: 'Elektronik Fatura ve e-Arşiv Fatura Sistemi',
    shortTag: 'GİB onaylı dijital fatura ve e-Arşiv',
    image: '/assets/aistudio/FATURA_e75e3ea7.png',
    imageAlt: 'TALL SOFT e-FATURA resmi ürün görseli',
    secondaryImage: '/assets/aistudio/AR__V_05eb86fd.png',
    secondaryImageAlt: 'TALL SOFT e-ARŞİV FATURA resmi ürün görseli',
    whatIsIt:
      'Format ve standardı GİB tarafından belirlenen, bir faturada bulunması gereken bilgileri içeren, satıcı ve alıcı arasındaki gönderiminin Gelir İdaresi Başkanlığı üzerinden gerçekleştirildiği elektronik belgeye e-Fatura denir. e-Fatura mükelleflerinin, birbirlerine sattıkları mallar ve ifa ettikleri hizmetler için düzenledikleri faturaları elektronik fatura olarak düzenlemeleri zorunludur.',
    features: [
      'e-Fatura ile faturalarınızı dijital ortamda hızlıca kesebilir, iş süreçlerinizi hızlandırarak şirketinizin verimliliğini arttırabilirsiniz.',
      "e-Fatura'ya geçerek kağıt kullanımının önüne geçerek kargo masraflarından kurtulur ve doğaya da katkıda bulunursunuz.",
      'Dakikalar içinde e-Fatura oluşturup müşterilerinize anında iletebilirsiniz.',
      'e-Fatura kullanarak geriye dönük faturalara çok hızlı ulaşabilirsiniz. İstediğiniz kadar faturayı anında bulursunuz.',
      "e-Fatura'lar mevzuat gereği çok farklı sistemlerde güvenle saklanır, bu nedenle kaybolmaz.",
    ],
    advantageCards: [
      {
        title: 'Kullanıcı Dostu Arayüz',
        description:
          "TALLSOFT Portal'ın kullanıcı dostu arayüzü ile tüm e-Fatura işlemlerinizi tek portalden, tüm cihazlardan kolayca yönetin.",
      },
      {
        title: 'Uygun Fiyat',
        description:
          "TALLSOFT ile e-Fatura'ya geçmek için kurulum, güncelleme, entegrasyon, eğitim vb. maliyetlere katlanmak zorunda kalmayın.",
      },
      {
        title: 'Güvenilir Kesintisiz Hizmet',
        description:
          'Güçlü teknik altyapısı sayesinde hız problemleri yaşamadan güvenli bir şekilde kesintisiz kullanın.',
      },
      {
        title: '7/24 Hızlı ve Tam Destek',
        description:
          'İhtiyacınız olduğunda, beklemeden uzman ekiplerimizden 7/24 ücretsiz destek alın.',
      },
      {
        title: 'Taahhütsüz Kullanım',
        description:
          'Hesap açma, kapama, cayma bedeli olmadan taahhütsüz olarak kullanın. İstediğiniz zaman hesabınızı kapatın.',
      },
      {
        title: 'Mevzuata Uygunluk',
        description:
          'GİB tarafından sürekli yenilenen mevzuatsal değişiklikler doğrultusunda eş zamanlı olarak güncellenir.',
      },
      {
        title: 'Güvenli Veri Saklama',
        description:
          'TALLSOFT e-Fatura, fatura verilerinizi güvenli bir şekilde saklar. Bu sayede, faturalarınıza her zaman erişebilir ve gerektiğinde kolayca görüntüleyebilirsiniz.',
      },
      {
        title: 'Müşteri Memnuniyeti',
        description:
          'TALLSOFT e-Fatura kullanarak müşteri memnuniyetini artırabilir, iş süreçlerinizi geliştirebilir ve müşterilerinizle daha sağlam bir ilişki kurabilirsiniz.',
      },
    ],
  },
  {
    id: 'e-irsaliye',
    label: 'e-İrsaliye',
    fullName: 'Elektronik Sevk İrsaliyesi',
    shortTag: 'Dijital mal sevkiyat belgesi',
    image: '/assets/aistudio/_RSAL_YE_a5c240b5.png',
    imageAlt: 'TALL SOFT e-İRSALİYE resmi ürün görseli',
    whatIsIt:
      'e-İrsaliye, mal hareketlerinin elektronik ortamda düzenli olarak izlenmesi amacıyla GİB standartlarına göre düzenlenen ve kâğıt sevk irsaliyesi ile aynı hukuki niteliğe sahip dijital belgedir.',
    whoUsesIt:
      'e-Fatura uygulamasına kayıtlı olup belirli ciro sınırını aşan firmalar, demir-çelik, maden, akaryakıt, şeker ve gübre sektörlerindeki işletmeler ile depo/lojistik akışını dijitalleştirmek isteyen tüm işletmeler.',
    requirement:
      'Aktif e-Fatura aboneliği ile birlikte şahıs firmalarında e-İmza, tüzel kişilerde Mali Mühür.',
    features: [
      'Sevkiyat öncesinde alıcıya dijital olarak iletilir; kabul, kısmi kabul veya ret yanıtları anında alınır.',
      'Yol denetimlerinde mobil ekrandan veya QR kodlu özet çıktı üzerinden hızlı doğrulama sağlar.',
      'Tek tıkla e-Fatura’ya dönüştürülerek hatalı faturalandırmanın ve zaman kaybının önüne geçer.',
      'Şube, depo ve araç bazlı mal sevkiyat süreçlerinde uçtan uca izlenebilirlik sunar.',
    ],
  },
  {
    id: 'e-smm',
    label: 'e-SMM',
    fullName: 'Elektronik Serbest Meslek Makbuzu',
    shortTag: 'Serbest meslek dijital makbuzu',
    image: '/assets/aistudio/SMM_7ab4ae2b.png',
    imageAlt: 'TALL SOFT e-SMM resmi ürün görseli',
    whatIsIt:
      'e-SMM, serbest meslek erbaplarının mesleki faaliyetlerine ilişkin tahsilatları için düzenledikleri kâğıt serbest meslek makbuzunun GİB standartlarında elektronik ortamda oluşturulan ve aynı hukuki geçerliliğe sahip dijital hâlidir.',
    whoUsesIt:
      'Avukatlar, serbest muhasebeci mali müşavirler (SMMM / YMM), doktorlar, diş hekimleri, mimarlar, mühendisler, danışmanlar ve vergi mükellefiyeti bulunan tüm serbest meslek erbapları.',
    requirement:
      'Başvuru ve aktivasyon için serbest meslek erbabı adına düzenlenmiş bireysel e-İmza.',
    features: [
      'Gelir vergisi stopajı ve KDV tutarlarını otomatik hesaplayarak işlem hatalarını önler.',
      'Düzenlenen makbuz müşteriye e-posta, SMS veya WhatsApp üzerinden saniyeler içinde ulaştırılır.',
      'Kâğıt makbuz basımı, noter tasdiki ve fiziksel koçan saklama yükünü tamamen kaldırır.',
      'Aylık gelir ve kesinti raporları muhasebe süreçlerine düzenli olarak aktarılır.',
    ],
  },
  {
    id: 'e-mustahsil',
    label: 'e-Müstahsil',
    fullName: 'Elektronik Müstahsil Makbuzu (e-MM)',
    shortTag: 'Üretici ve çiftçi alım belgesi',
    image: '/assets/aistudio/M_STAHS_L_2f878bf4.png',
    imageAlt: 'TALL SOFT e-MÜSTAHSİL resmi ürün görseli',
    whatIsIt:
      'e-Müstahsil (e-MM), gerçek usulde vergiye tabi olmayan çiftçi ve üreticilerden yapılan tarım ve hayvancılık ürünü alımlarında fatura yerine geçen kâğıt müstahsil makbuzunun, GİB standartlarına uygun elektronik ortamda düzenlenen resmî dijital belgesidir.',
    whoUsesIt:
      'e-Fatura kapsamındaki ve çiftçilerden doğrudan ürün alımı yapan tarım kooperatifleri, hal tüccarları, toptancılar, gıda işleme tesisleri ve tarımsal ticaret işletmeleri.',
    requirement:
      'Şahıs işletmeleri için e-İmza, limited ve anonim şirketler için Mali Mühür.',
    features: [
      'Çiftçi alımlarında stopaj, borsa tescil ve yasal kesintileri otomatik olarak hesaplar.',
      'Elektronik ortamda düzenlenip GİB’e raporlanır; üreticiye ıslak imzalı çıktı veya dijital kopya verilebilir.',
      'Hasat ve alım dönemlerinde yüksek hacimli belgeleri hızlıca düzenleme ve tek panelde izleme imkânı sunar.',
      'Tüm alım kayıtlarını 10 yıl boyunca güvenli dijital arşivde saklayarak denetime hazır tutar.',
    ],
  },
];

const EBELGE_ICONS: Record<EBelgeProductDetail['id'], typeof FileText> = {
  'e-fatura': FileText,
  'e-irsaliye': Truck,
  'e-smm': Receipt,
  'e-mustahsil': Sprout,
};

export function ProductOrderConfigurator({
  productId,
  productTitle,
  onOpenCart,
  selectedEBelgeId,
  onSelectEBelgeId,
}: ProductOrderConfiguratorProps) {
  const { getProductPrice, setProductPrice, addToCart, isInCart, totalItemCount } = useCart();

  // Kontör barem & e-Belge listbox state (for e-fatura page)
  const [internalEBelgeOption, setInternalEBelgeOption] =
    useState<EBelgeProductDetail['id']>('e-fatura');
  const selectedEBelgeOption = selectedEBelgeId ?? internalEBelgeOption;
  const setSelectedEBelgeOption = (id: EBelgeProductDetail['id']) => {
    setInternalEBelgeOption(id);
    onSelectEBelgeId?.(id);
  };
  const [selectedKontorId, setSelectedKontorId] = useState<EfaturaKontorId>('100');

  const activePriceKey =
    productId === 'e-fatura' ? getEfaturaKontorPriceKey(selectedKontorId) : productId;
  const unitPrice = getProductPrice(activePriceKey);
  const inCart = isInCart(productId);
  const serviceInfo = SERVICES.find((s) => s.id === productId);

  // Interactive e-Belge sub-product detail state (for e-fatura page)
  const [activeEBelgeId, setActiveEBelgeId] = useState<EBelgeProductDetail['id'] | null>(null);
  const eBelgeDetailRef = useRef<HTMLDivElement | null>(null);

  const activeEBelge = activeEBelgeId
    ? EFATURA_EBELGE_ITEMS.find((item) => item.id === activeEBelgeId) ?? null
    : null;

  const selectedEBelgeItem =
    EFATURA_EBELGE_ITEMS.find((item) => item.id === selectedEBelgeOption) ??
    EFATURA_EBELGE_ITEMS[0];

  // Visual slider state
  const baseSidebarVisuals = ORDER_SIDEBAR_VISUALS[productId] ?? ORDER_SIDEBAR_VISUALS['e-imza'];
  const visualEBelge = activeEBelge ?? selectedEBelgeItem;
  const sidebarVisuals: OrderSidebarVisual[] =
    productId === 'e-fatura' && visualEBelge
      ? [
          {
            id: `order-ebelge-${visualEBelge.id}`,
            src: visualEBelge.image,
            alt: visualEBelge.imageAlt,
            secondarySrc: visualEBelge.secondaryImage,
            secondaryAlt: visualEBelge.secondaryImageAlt,
            title: `TALLSOFT ${visualEBelge.label}`,
            caption: visualEBelge.fullName,
            imageClass: 'object-contain p-6 sm:p-8',
            stageBgClass: 'bg-white',
          },
        ]
      : baseSidebarVisuals;
  const [activeVisualIndex, setActiveVisualIndex] = useState(0);
  const [isVisualPaused, setIsVisualPaused] = useState(false);
  const [isVisualHovered, setIsVisualHovered] = useState(false);
  const visualTouchStartX = useRef<number | null>(null);

  // Inline editable price state
  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [priceDraft, setPriceDraft] = useState('');
  const priceInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setActiveVisualIndex(0);
    setIsEditingPrice(false);
    setActiveEBelgeId(null);
    setInternalEBelgeOption('e-fatura');
    setSelectedKontorId('100');
  }, [productId]);

  useEffect(() => {
    if (selectedEBelgeId && activeEBelgeId !== null && activeEBelgeId !== selectedEBelgeId) {
      setActiveEBelgeId(selectedEBelgeId);
    }
  }, [selectedEBelgeId]);

  const handleSelectEBelge = (id: EBelgeProductDetail['id']) => {
    setActiveVisualIndex(0);
    setSelectedEBelgeOption(id);
    setActiveEBelgeId((prev) => (prev === id ? null : id));
  };

  useEffect(() => {
    if (isEditingPrice) {
      priceInputRef.current?.focus();
      priceInputRef.current?.select();
    }
  }, [isEditingPrice]);

  useEffect(() => {
    if (sidebarVisuals.length <= 1 || isVisualPaused || isVisualHovered) return;
    const timer = window.setInterval(() => {
      setActiveVisualIndex((prev) => (prev + 1) % sidebarVisuals.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [sidebarVisuals.length, isVisualPaused, isVisualHovered]);

  const activeVisual = sidebarVisuals[activeVisualIndex] ?? sidebarVisuals[0];
  const handlePrevVisual = () => {
    setActiveVisualIndex((prev) => (prev === 0 ? sidebarVisuals.length - 1 : prev - 1));
  };
  const handleNextVisual = () => {
    setActiveVisualIndex((prev) => (prev + 1) % sidebarVisuals.length);
  };

  const startPriceEdit = () => {
    setPriceDraft(String(unitPrice).replace('.', ','));
    setIsEditingPrice(true);
  };

  const cancelPriceEdit = () => {
    setIsEditingPrice(false);
  };

  const savePriceEdit = () => {
    const normalized = priceDraft.trim().replace(/\s+/g, '').replace(/\./g, '').replace(',', '.');
    const parsed = Number(normalized);
    if (Number.isFinite(parsed) && parsed >= 0) {
      setProductPrice(activePriceKey, parsed);
    }
    setIsEditingPrice(false);
  };

  const handleAddAndGoToCheckout = () => {
    if (productId === 'e-fatura') {
      const selectedModules =
        selectedEBelgeOption === 'e-fatura'
          ? ['e-Fatura', 'e-Arşiv']
          : selectedEBelgeOption === 'e-irsaliye'
            ? ['e-İrsaliye']
            : selectedEBelgeOption === 'e-smm'
              ? ['e-SMM']
              : ['e-Müstahsil'];

      addToCart(productId, productTitle, {
        efaturaKontor: selectedKontorId,
        efaturaModules: selectedModules,
        imageSrc: selectedEBelgeItem.image,
        unitPrice,
      });
    } else {
      addToCart(productId, productTitle);
    }
    onOpenCart();
  };

  return (
    <section
      id="siparis-odeme"
      className="py-12 sm:py-16 lg:py-20 bg-white border-t border-[#e2e0ff]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          {productId === 'e-imza' ? (
            <div className="w-full flex-1">
              <p className="text-xs sm:text-sm font-semibold text-[#564fcc]">
                BTK Onaylı Arkİmza · KDV Dahil Her Şey Dahil Paket
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-bold tracking-[-0.02em] text-[#161433] leading-tight">
                Üç Yıllık e-İmza{' '}
                <span className="text-[#564fcc] tabular-nums whitespace-nowrap">
                  {new Intl.NumberFormat('tr-TR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }).format(unitPrice)}{' '}
                  TL
                </span>
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-700">
                3 yıl geçerli nitelikli elektronik imza sertifikası, akıllı kart okuyucu USB
                donanımı, ücretsiz kurulum ve 3 yıl boyunca teknik destek KDV dahil tek fiyatta
                sunulur. Online başvurunuzu ve e-Devlet kimlik doğrulamanızı dakikalar içinde
                tamamlayın; paketiniz aynı gün kargoya verilsin ya da Konya ofisimizden elden
                teslim alın. Ek donanım veya servis ücreti ödemeden EKAP, UYAP, GİB, MEDULA ve
                e-Devlet dahil tüm sistemlerde güvenle kullanmaya başlayın.
              </p>
            </div>
          ) : (
            <div className="max-w-3xl">
              <p className="text-xs sm:text-sm font-medium text-[#564fcc]">
                Ürün Bilgisi ve Hızlı Sipariş
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433]">
                {productTitle} ürününü sepete ekleyin, ödemeyi tek ekranda tamamlayın.
              </h2>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-600">
                Ürünü sepete eklediğinizde sipariş parametreleri, adres ve fatura bilgileri, anlık
                sipariş özeti ve ödeme yöntemleri Sepetim ekranında otomatik olarak açılır.
              </p>
            </div>
          )}

          {totalItemCount > 0 && (
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#f0efff] hover:bg-[#e2e0ff] border border-[#c4c1ff] text-xs sm:text-sm font-semibold text-[#4c45b3] transition-colors whitespace-nowrap self-start sm:self-auto shrink-0"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Sepetim ({totalItemCount})</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-9 items-stretch">
          {/* Left: Product Description Card */}
          {productId === 'e-imza' ? (
            <div className="lg:col-span-7 bg-white border border-[#d3d0ff] rounded-2xl p-5 sm:p-6 lg:p-7 space-y-4">
              <div className="pb-3.5 border-b border-[#e2e0ff]">
                <p className="text-xs font-semibold text-[#564fcc]">Ürün Açıklaması</p>
                <h3 className="mt-1 font-display text-lg sm:text-xl font-bold text-[#161433]">
                  Arkİmza Elektronik İmza Çözümü
                </h3>
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                ArkSigner tarafından üretilmiş 5070 Sayılı e-İmza Kanunu’na tam uyumlu elektronik
                imza çözümüdür. Tamamen yerli olanaklar kullanılarak Türk mühendisler tarafından
                üretilen elektronik imza sertifikasının yanı sıra e-Mühür ve Zaman Damgası da
                sağlayan Arkİmza, kullanıcılarına kusursuz ve bütüncül bir imzalama deneyimi sunar.
                Windows, Mac OS, Linux ya da Pardus gibi tüm işletim sistemlerinde e-İmzanızı
                aktive edin.
              </p>

              <div className="px-4 py-2.5 rounded-xl bg-[#f0efff] border border-[#d3d0ff] text-xs sm:text-sm font-semibold text-[#4c45b3]">
                JAVA bağımsız e-İmza altyapılarında kolayca belge imzalayın
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-3.5">
                  <h4 className="font-display text-sm font-bold text-[#161433]">
                    Arkİmza nedir?
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Kişiye özel olarak üretilen kriptografik kodlardan oluşan Arkİmza belgelerin
                    elektronik ortamda yasal olarak imzalanmasını sağlayan dijital bir araçtır.
                  </p>
                </div>

                <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-3.5">
                  <h4 className="font-display text-sm font-bold text-[#161433]">
                    Arkİmza Güvenli midir?
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Elektronik imza sertifikası kişiye özel üretilir ve PIN bilgisi ile yalnızca
                    ait olduğu kişinin kullanımına açılır.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-3.5 sm:p-4">
                <h4 className="font-display text-sm font-bold text-[#161433]">
                  Arkİmza Nerelerde Kullanılabilir?
                </h4>
                <p className="mt-1 text-xs text-slate-600">
                  e-İmza ile imzalanabilen belgeler şunlardır:
                </p>
                <p className="mt-1.5 text-xs sm:text-[13px] font-medium text-[#161433] leading-relaxed">
                  Banka talimatları, Sigorta poliçeleri, Elektronik reçeteler, Tüm elektronik
                  sözleşmeler, İnsan kaynakları dokümanları, Muhasebe ve finans belgeleri
                </p>
              </div>

              <p className="pt-2 border-t border-[#e2e0ff] text-xs sm:text-sm font-semibold text-[#161433]">
                Türkiye’nin her şeyiyle yerli BTK Yetkili Elektronik Servis Hizmet Sağlayıcısı
                ArkSigner kalitesi ile.
              </p>
            </div>
          ) : (
            <div
              className={`${
                productId === 'e-fatura' ? 'lg:col-span-12' : 'lg:col-span-7'
              } bg-white border border-[#d3d0ff] rounded-2xl p-5 sm:p-6 lg:p-7 space-y-4`}
            >
              <div className="pb-3.5 border-b border-[#e2e0ff]">
                <p className="text-xs font-semibold text-[#564fcc]">Ürün Açıklaması</p>
                <h3 className="mt-1 font-display text-lg sm:text-xl font-bold text-[#161433]">
                  {productTitle}
                </h3>
              </div>

              {productId === 'e-fatura' && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {EFATURA_EBELGE_ITEMS.map((item) => {
                      const Icon = EBELGE_ICONS[item.id];
                      const isSelected = activeEBelgeId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-expanded={isSelected}
                          aria-controls={`ebelge-detail-${item.id}`}
                          onClick={() => handleSelectEBelge(item.id)}
                          className={`text-left rounded-xl border px-3 py-2.5 transition-all duration-150 flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'bg-[#161433] border-[#161433] text-white shadow-xs'
                              : 'bg-[#f8f7ff] border-[#d3d0ff] text-[#161433] hover:bg-[#f0efff] hover:border-[#6c63ff]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                isSelected ? 'text-[#c4c1ff]' : 'text-[#564fcc]'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="font-display text-xs sm:text-sm font-bold leading-snug">
                              {item.label}
                            </span>
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                              isSelected ? 'rotate-180 text-[#c4c1ff]' : 'text-[#564fcc]'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>

                  {activeEBelge && (
                    <div
                      ref={eBelgeDetailRef}
                      id={`ebelge-detail-${activeEBelge.id}`}
                      className="rounded-xl border border-[#c4c1ff] bg-[#f8f7ff] p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#d3d0ff]">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#564fcc]">
                            {activeEBelge.label} · Ürün Bilgisi
                          </p>
                          <h4 className="mt-1 font-display text-base sm:text-lg font-bold text-[#161433]">
                            {activeEBelge.fullName}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveEBelgeId(null)}
                          aria-label="Ürün detayını kapat"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-[#f0efff] border border-[#d3d0ff] text-[11px] font-semibold text-[#161433] transition-colors shrink-0"
                        >
                          <X className="w-3 h-3" aria-hidden="true" />
                          <span>Kapat</span>
                        </button>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#564fcc]">
                          <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{activeEBelge.label} Nedir?</span>
                        </div>
                        <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-700">
                          {activeEBelge.whatIsIt}
                        </p>
                      </div>

                      {(activeEBelge.whoUsesIt || activeEBelge.requirement) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {activeEBelge.whoUsesIt && (
                            <div className="rounded-lg bg-white border border-[#e2e0ff] p-3.5">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#161433]">
                                <Users className="w-3.5 h-3.5 text-[#564fcc] shrink-0" aria-hidden="true" />
                                <span>Kimler Kullanır?</span>
                              </div>
                              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                {activeEBelge.whoUsesIt}
                              </p>
                            </div>
                          )}

                          {activeEBelge.requirement && (
                            <div className="rounded-lg bg-[#f0efff]/80 border border-[#d3d0ff] p-3.5">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4c45b3]">
                                <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span>Gerekli İmza Aracı</span>
                              </div>
                              <p className="mt-1.5 text-xs leading-relaxed text-[#161433]">
                                {activeEBelge.requirement}
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {activeEBelge.features.length > 0 && (
                        <div className="rounded-lg bg-white border border-[#e2e0ff] p-3.5 sm:p-4">
                          <h5 className="font-display text-xs sm:text-sm font-bold text-[#161433]">
                            Öne Çıkan Özellikler ve Avantajlar
                          </h5>
                          <ul className="mt-2.5 space-y-2">
                            {activeEBelge.features.map((feature) => (
                              <li
                                key={feature}
                                className="flex items-start gap-2 text-xs sm:text-[13px] leading-relaxed text-slate-700"
                              >
                                <Check
                                  className="w-3.5 h-3.5 text-[#564fcc] mt-0.5 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>{feature}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {activeEBelge.advantageCards && activeEBelge.advantageCards.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {activeEBelge.advantageCards.map((card) => (
                            <div
                              key={card.title}
                              className="rounded-lg bg-white border border-[#e2e0ff] p-3.5 sm:p-4"
                            >
                              <h5 className="font-display text-xs sm:text-sm font-bold text-[#161433]">
                                {card.title}
                              </h5>
                              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                {card.description}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                {serviceInfo?.detailDescription || serviceInfo?.summary}
              </p>

              {serviceInfo && (
                <ul className="space-y-2.5 pt-1">
                  {serviceInfo.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                    >
                      <Check className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {productId === 'mali-muhur' && (
                <div className="rounded-xl bg-[#f8f7ff] border border-[#d3d0ff] p-4 sm:p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#161433]">
                    <FileText className="w-4 h-4 text-[#564fcc] shrink-0" aria-hidden="true" />
                    <h4 className="font-display">Gerekli Evraklar</h4>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      'Vergi levhası',
                      'Kimlik Bilgileri',
                      'İmza Sirküleri',
                      'Mail Adresi',
                      'Telefon Numarası',
                    ].map((doc) => (
                      <li
                        key={doc}
                        className="flex items-center gap-2 text-xs sm:text-sm text-slate-700"
                      >
                        <Check className="w-4 h-4 text-[#564fcc] shrink-0" aria-hidden="true" />
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {serviceInfo?.deliveryNote && (
                <div className="px-4 py-3 rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-[#161433]">Teslimat ve Kurulum: </span>
                  {serviceInfo.deliveryNote}
                </div>
              )}
            </div>
          )}

          {/* Product Visual Slider & Sepete Ekle + Editable Price (below Ürün Açıklaması on e-fatura) */}
          <div
            className={
              productId === 'e-fatura'
                ? 'lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch'
                : 'lg:col-span-5 flex flex-col gap-4 h-full'
            }
          >
            <div
              role="region"
              aria-roledescription={sidebarVisuals.length > 1 ? 'carousel' : undefined}
              aria-label={`${productTitle} görsel sliderı`}
              onMouseEnter={() => setIsVisualHovered(true)}
              onMouseLeave={() => setIsVisualHovered(false)}
              onTouchStart={(e) => {
                visualTouchStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (visualTouchStartX.current === null || sidebarVisuals.length <= 1) return;
                const endX = e.changedTouches[0]?.clientX ?? visualTouchStartX.current;
                const delta = visualTouchStartX.current - endX;
                visualTouchStartX.current = null;
                if (Math.abs(delta) > 40) {
                  if (delta > 0) handleNextVisual();
                  else handlePrevVisual();
                }
              }}
              className={`${
                productId === 'e-fatura' ? 'lg:col-span-6' : ''
              } bg-white border border-[#d3d0ff] rounded-2xl overflow-hidden flex flex-col`}
            >
              {/* Uniform Sliding Stage */}
              <div className="relative h-[220px] sm:h-[260px] lg:h-[290px] bg-white overflow-hidden">
                <div
                  className="flex h-full w-full transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(-${activeVisualIndex * 100}%)` }}
                >
                  {sidebarVisuals.map((visual, idx) => (
                    <div
                      key={visual.id}
                      aria-hidden={idx !== activeVisualIndex}
                      className={`w-full h-full shrink-0 flex items-center justify-center p-4 sm:p-5 ${
                        visual.stageBgClass ??
                        'bg-gradient-to-b from-white via-[#f8f7ff] to-[#f0efff]'
                      }`}
                    >
                      {visual.secondarySrc ? (
                        <div className="w-full h-full grid grid-cols-2 items-center divide-x divide-[#e2e0ff]">
                          <div className="w-full h-full flex items-center justify-center p-2 sm:p-4">
                            <ResilientImage
                              src={visual.src}
                              alt={visual.alt}
                              fallbackTitle={visual.title}
                              loading={idx === 0 ? 'eager' : 'lazy'}
                              className="w-full h-full max-h-[190px] sm:max-h-[220px] object-contain"
                            />
                          </div>
                          <div className="w-full h-full flex items-center justify-center p-2 sm:p-4">
                            <ResilientImage
                              src={visual.secondarySrc}
                              alt={visual.secondaryAlt || visual.title}
                              fallbackTitle={visual.title}
                              loading={idx === 0 ? 'eager' : 'lazy'}
                              className="w-full h-full max-h-[190px] sm:max-h-[220px] object-contain"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ResilientImage
                            src={visual.src}
                            alt={visual.alt}
                            fallbackTitle={visual.title}
                            loading={idx === 0 ? 'eager' : 'lazy'}
                            className={`w-full h-full ${visual.imageClass ?? 'object-contain'}`}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {sidebarVisuals.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevVisual}
                      aria-label="Önceki ürün görseli"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#161433]/75 hover:bg-[#161433] text-white border border-white/15 backdrop-blur-xs transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextVisual}
                      aria-label="Sonraki ürün görseli"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#161433]/75 hover:bg-[#161433] text-white border border-white/15 backdrop-blur-xs transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#161433]/70 backdrop-blur-xs border border-white/15">
                      {sidebarVisuals.map((visual, idx) => {
                        const isSelected = idx === activeVisualIndex;
                        return (
                          <button
                            key={visual.id}
                            type="button"
                            onClick={() => setActiveVisualIndex(idx)}
                            aria-label={`${idx + 1}. görsele geç: ${visual.title}`}
                            className="p-0.5 flex items-center"
                          >
                            <span
                              className={`block h-1.5 rounded-full transition-all duration-200 ${
                                isSelected ? 'w-5 bg-white' : 'w-1.5 bg-white/45 hover:bg-white/80'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              {/* Caption & Controls Bar */}
              <div className="px-3.5 py-2.5 border-t border-[#e2e0ff] bg-white flex items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <p className="font-display text-xs sm:text-sm font-bold text-[#161433] truncate">
                    {activeVisual.title}
                  </p>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-slate-600 truncate">
                    {activeVisual.caption}
                  </p>
                </div>

                {sidebarVisuals.length > 1 && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono tabular-nums text-[11px] font-semibold text-[#564fcc]">
                      0{activeVisualIndex + 1} / 0{sidebarVisuals.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsVisualPaused((prev) => !prev)}
                      aria-label={isVisualPaused ? 'Sliderı oynat' : 'Sliderı duraklat'}
                      className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[#d3d0ff] bg-[#f0efff]/60 hover:bg-[#e2e0ff] text-[#4c45b3] transition-colors"
                    >
                      {isVisualPaused ? (
                        <Play className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <Pause className="w-3 h-3" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                )}
              </div>

            </div>

            {/* Sepete Ekle + Editable Price Box */}
            <div
              className={`${
                productId === 'e-fatura' ? 'lg:col-span-6' : 'flex-1'
              } flex flex-col justify-between gap-4 bg-[#f0efff]/75 border border-[#d3d0ff] rounded-2xl p-5 sm:p-6`}
            >
              {productId === 'e-fatura' && (
                <div className="space-y-3 pb-4 border-b border-[#d3d0ff]/70">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="efatura-ebelge-listbox"
                        className="block text-xs sm:text-sm font-semibold text-[#564fcc] mb-1.5"
                      >
                        e-Belge Türü
                      </label>
                      <div className="relative">
                        <select
                          id="efatura-ebelge-listbox"
                          value={selectedEBelgeOption}
                          onChange={(e) => {
                            const nextId = e.target.value as EBelgeProductDetail['id'];
                            setSelectedEBelgeOption(nextId);
                            setActiveVisualIndex(0);
                            if (activeEBelgeId !== null) {
                              setActiveEBelgeId(nextId);
                            }
                          }}
                          className="w-full appearance-none pl-3.5 pr-9 py-2.5 min-h-[44px] bg-white border border-[#c4c1ff] hover:border-[#6c63ff] focus:outline-none focus:border-[#564fcc] focus:ring-2 focus:ring-[#6c63ff]/25 rounded-xl text-sm font-semibold text-[#161433] transition-colors cursor-pointer"
                        >
                          <option value="e-fatura">e-Fatura e-Arşiv</option>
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
                        htmlFor="efatura-kontor-barem"
                        className="block text-xs sm:text-sm font-semibold text-[#564fcc] mb-1.5"
                      >
                        Kontör Paketi (Barem)
                      </label>
                      <div className="relative">
                        <select
                          id="efatura-kontor-barem"
                          value={selectedKontorId}
                          onChange={(e) => {
                            setSelectedKontorId(e.target.value as EfaturaKontorId);
                            setIsEditingPrice(false);
                          }}
                          className="w-full appearance-none pl-3.5 pr-9 py-2.5 min-h-[44px] bg-white border border-[#c4c1ff] hover:border-[#6c63ff] focus:outline-none focus:border-[#564fcc] focus:ring-2 focus:ring-[#6c63ff]/25 rounded-xl text-sm font-semibold text-[#161433] transition-colors cursor-pointer"
                        >
                          {EFATURA_KONTOR_TIERS.map((tier) => (
                            <option key={tier.id} value={tier.id}>
                              {tier.label}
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

                  <div className="flex items-start gap-2.5 rounded-xl bg-white border border-[#c4c1ff] px-3.5 py-2.5">
                    <CalendarClock
                      className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div className="space-y-1 text-xs sm:text-[13px] leading-snug text-[#161433]">
                      <p>
                        <span className="font-bold text-[#4c45b3]">2 Yıl Kullanım Süresi: </span>
                        e-Fatura / e-Arşiv, e-İrsaliye, e-SMM ve e-Müstahsil kontör paketlerinin
                        kullanım süresi <strong className="font-bold">2 yıldır</strong>.
                      </p>
                      <p>
                        <span className="font-bold text-[#4c45b3]">Kombinasyon Kullanımı: </span>
                        Dilerseniz{' '}
                        <strong className="font-bold">
                          e-Fatura / e-Arşiv ve e-İrsaliye kombinasyonu
                        </strong>{' '}
                        şeklinde tek kontör paketi üzerinden birlikte kullanabilirsiniz.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col justify-between gap-4 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-[#564fcc]">Ürün Fiyatı</p>
                    <p className="text-xs text-slate-500">
                      {productId === 'e-fatura'
                        ? 'KDV Dahil · 2 Yıl Kullanım Süresi'
                        : 'KDV Dahil · Birim Fiyat'}
                    </p>
                  </div>

                  {!isEditingPrice && (
                    <button
                      type="button"
                      onClick={startPriceEdit}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-white hover:bg-[#e2e0ff]/70 border border-[#c4c1ff] text-xs font-semibold text-[#4c45b3] transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Düzenle</span>
                    </button>
                  )}
                </div>

                {isEditingPrice ? (
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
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
                            cancelPriceEdit();
                          }
                        }}
                        aria-label="Ürün fiyatı (TL)"
                        placeholder="Örn. 2450"
                        className="w-full pl-3.5 pr-9 py-2.5 min-h-[44px] bg-white border border-[#564fcc] focus:outline-none focus:ring-2 focus:ring-[#6c63ff]/30 rounded-xl font-display text-lg font-bold tabular-nums text-[#161433]"
                      />
                      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-display text-base font-bold text-[#564fcc]">
                        ₺
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={savePriceEdit}
                      aria-label="Fiyatı kaydet"
                      className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] text-white transition-colors shrink-0"
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={cancelPriceEdit}
                      aria-label="Düzenlemeyi iptal et"
                      className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white hover:bg-[#e2e0ff]/60 border border-[#c4c1ff] text-[#161433] transition-colors shrink-0"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 flex-wrap pt-2">
                    <div className="text-left">
                      <button
                        type="button"
                        onClick={startPriceEdit}
                        title="Fiyatı düzenlemek için tıklayın"
                        className="text-left group inline-flex items-baseline gap-1.5"
                      >
                        <span className="font-display text-4xl sm:text-[2.75rem] lg:text-5xl font-bold leading-none tracking-tight tabular-nums text-[#161433] group-hover:text-[#564fcc] transition-colors">
                          {formatPriceTL(unitPrice)}
                        </span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddAndGoToCheckout}
                      className={`ml-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                        inCart
                          ? 'bg-[#161433] hover:bg-[#0b0a19] text-white'
                          : 'bg-[#564fcc] hover:bg-[#4c45b3] text-white'
                      }`}
                    >
                      {inCart ? (
                        <>
                          <Check className="w-4 h-4 shrink-0 text-[#c4c1ff]" aria-hidden="true" />
                          <span>Sepette · Ödemeye Git</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Sepete Ekle</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
