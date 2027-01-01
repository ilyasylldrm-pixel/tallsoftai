import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, LogIn, Phone } from 'lucide-react';
import { useCart, type EfaturaKontorId } from '../context/CartContext';
import { COMPANY_INFO, SERVICES } from '../data/tallsoftData';
import { EImzaEditorialGallery } from './EImzaGalleryShowcase';
import { EImzaPurchaseSection } from './EImzaPurchaseSection';
import { EfaturaEditorialSection } from './EfaturaEditorialSection';
import { EfaturaPurchaseSection } from './EfaturaPurchaseSection';
import { EfaturaTabsSection, type EfaturaTabItem } from './EfaturaTabsSection';
import { KepEditorialSection } from './KepEditorialSection';
import { KepPurchaseSection } from './KepPurchaseSection';
import { MaliMuhurEditorialSection } from './MaliMuhurEditorialSection';
import { MaliMuhurPurchaseSection } from './MaliMuhurPurchaseSection';
import { ProductOrderConfigurator } from './ProductOrderConfigurator';
import { ResilientImage } from './ResilientImage';

interface ProductDetailPageProps {
  productId: string;
  onBackHome: () => void;
  onBackAllProducts: () => void;
  onSelectOtherProduct: (productId: string) => void;
  onApplyForProduct: (packageName: string) => void;
  onOpenPortal: () => void;
  onOpenCart: () => void;
  onOpenAbout: () => void;
}

const PRODUCT_WORKFLOWS: Record<
  string,
  { heading: string; steps: { step: string; stage: string; desc: string }[] }
> = {
  'e-imza': {
    heading: 'e-İmza Süre ve Aktivasyon Seçenekleri',
    steps: [
      {
        step: '01',
        stage: '1, 2 veya 3 Yıllık Sertifika',
        desc: 'Yeni başvuru ve mevcut akıllı kart yenileme seçenekleri, BTK onaylı Arkİmza altyapısı',
      },
      {
        step: '02',
        stage: 'e-Devlet Kimlik Doğrulama',
        desc: 'Kağıt evrak ve noter zahmeti olmadan dakikalar içinde çevrim içi kimlik onayı',
      },
      {
        step: '03',
        stage: '15 Dk Ofis veya Aynı Gün Kargo',
        desc: 'Konya Selçuklu merkez ofisten elden teslim ya da 81 ile sigortalı kargo',
      },
      {
        step: '04',
        stage: 'Ücretsiz Uzaktan Kurulum',
        desc: 'Windows, macOS, Java, UYAP, MERSİS, EKAP ve PDF imzalama kurulumu dahil',
      },
    ],
  },
  'e-fatura': {
    heading: 'e-Fatura ve e-Arşiv Operasyon Akışı',
    steps: [
      {
        step: '01',
        stage: 'Belge Oluşturma',
        desc: 'Web veya mobil panelden e-Fatura, e-Arşiv, e-İrsaliye ve e-SMM düzenleme',
      },
      {
        step: '02',
        stage: 'Anlık GİB İletimi',
        desc: 'Gelir İdaresi Başkanlığı standartlarına uygun otomatik doğrulama ve gönderim',
      },
      {
        step: '03',
        stage: 'Muhasebe Entegrasyonu',
        desc: 'ERP ve mali müşavir programlarına tek tıkla XML / Excel aktarım desteği',
      },
      {
        step: '04',
        stage: '10 Yıl Dijital Arşiv',
        desc: 'Yasal zorunluluklara tam uyumlu yedekli bulut saklama altyapısı',
      },
    ],
  },
  'mali-muhur': {
    heading: 'Mali Mühür Başvuru ve Kurulum Adımları',
    steps: [
      {
        step: '01',
        stage: 'Tüzel Kişi Ön Hazırlık',
        desc: 'Vergi kimlik numarası, ticaret sicil ve yetkili kişi bilgilerinin eksiksiz kontrolü',
      },
      {
        step: '02',
        stage: 'Kamu SM Başvuru Takibi',
        desc: 'Başvuru kaydı, ödeme adımı ve üretim durumunun uzman ekibimizle takibi',
      },
      {
        step: '03',
        stage: 'PIN ve Sürücü Kurulumu',
        desc: 'Mali Mühür cihazı tesliminde uzaktan bağlantı ile PIN belirleme ve sürücü kurulumu',
      },
      {
        step: '04',
        stage: 'GİB & e-Defter Aktivasyonu',
        desc: 'e-Fatura, e-Arşiv ve e-Defter portal bağlantılarının kullanıma hazır hale getirilmesi',
      },
    ],
  },
  kep: {
    heading: 'KEP (Kayıtlı Elektronik Posta) Aktivasyon Akışı',
    steps: [
      {
        step: '01',
        stage: 'Bireysel veya Kurumsal Başvuru',
        desc: 'İhtiyacınıza uygun KEP hesap türünün ve ileti hacminin belirlenmesi',
      },
      {
        step: '02',
        stage: 'Kimlik ve Evrak Doğrulama',
        desc: 'T.C. Kimlik, imza sirküleri ve şirket evraklarının BTK standartlarında kontrolü',
      },
      {
        step: '03',
        stage: 'e-İmza ile Hesap Eşleştirme',
        desc: 'KEP hesabınızın e-İmza sertifikanızla güvenle eşleştirilmesi ve yetkilendirilmesi',
      },
      {
        step: '04',
        stage: 'Yasal Delilli İlk Gönderim',
        desc: 'Gönderim, teslim ve okunma zaman damgalı resmi tebligat ve yazışma testi',
      },
    ],
  },
  'teknik-destek': {
    heading: 'Teknik Kurulum ve Yazılım Destek Kapsamı',
    steps: [
      {
        step: '01',
        stage: 'Doğrudan Uzman Bağlantısı',
        desc: 'Çağrı merkezi beklemesi olmadan telefon veya WhatsApp üzerinden mühendis erişimi',
      },
      {
        step: '02',
        stage: 'Sürücü ve Portal Ayarları',
        desc: 'Akis, ArkSigner, Java, UYAP, MERSİS ve e-Devlet tarayıcı yapılandırması',
      },
      {
        step: '03',
        stage: 'Toplu Yenileme ve Takip',
        desc: 'Çoklu personel e-İmza envanteri ve süre bitimi öncesi hatırlatma yönetimi',
      },
      {
        step: '04',
        stage: 'Özel Yazılım ve Entegrasyon',
        desc: 'İşletmenize özel ERP köprüleri, web arayüzleri ve otomasyon çözümleri',
      },
    ],
  },
};

const QUICK_SWITCH_PRODUCTS = [
  { id: 'e-imza', label: 'E İMZA', subtitle: 'BTK Onaylı Elektronik İmza' },
  { id: 'e-fatura', label: 'E FATURA', subtitle: 'e-Fatura, e-Arşiv ve Portal' },
  { id: 'mali-muhur', label: 'MALİ MÜHÜR', subtitle: 'Tüzel Kişi Kurulum Desteği' },
  { id: 'kep', label: 'KEP', subtitle: 'Kayıtlı Elektronik Posta' },
] as const;

export function ProductDetailPage({
  productId,
  onBackHome,
  onBackAllProducts,
  onSelectOtherProduct,
  onApplyForProduct,
  onOpenPortal,
  onOpenCart,
  onOpenAbout,
}: ProductDetailPageProps) {
  const { addToCart } = useCart();
  const [selectedEBelgeId, setSelectedEBelgeId] = useState<EfaturaTabItem['id']>('e-fatura');
  const [selectedKontorId, setSelectedKontorId] = useState<EfaturaKontorId>('100');
  const service = SERVICES.find((s) => s.id === productId) ?? SERVICES[0];
  const workflow = PRODUCT_WORKFLOWS[service.id] ?? PRODUCT_WORKFLOWS['e-imza'];
  const otherProducts = QUICK_SWITCH_PRODUCTS.filter((item) => item.id !== service.id);

  useEffect(() => {
    setSelectedEBelgeId('e-fatura');
    setSelectedKontorId('100');
  }, [productId]);

  const hasRedesignedProductLayout =
    service.id === 'e-imza' ||
    service.id === 'e-fatura' ||
    service.id === 'mali-muhur' ||
    service.id === 'kep';

  return (
    <div className="bg-white">
      {/* Page Header & Breadcrumb (or Cohesive TALLSOFT Purchase Hero for e-İmza / e-Fatura / Mali Mühür / KEP) */}
      {service.id === 'e-imza' ? (
        <EImzaPurchaseSection
          productTitle={service.title}
          onBackHome={onBackHome}
          onBackAllProducts={onBackAllProducts}
          onOpenCart={onOpenCart}
        />
      ) : service.id === 'e-fatura' ? (
        <EfaturaPurchaseSection
          productTitle={service.title}
          selectedEBelgeId={selectedEBelgeId}
          onSelectEBelgeId={setSelectedEBelgeId}
          selectedKontorId={selectedKontorId}
          onSelectKontorId={setSelectedKontorId}
          onBackHome={onBackHome}
          onBackAllProducts={onBackAllProducts}
          onOpenCart={onOpenCart}
        />
      ) : service.id === 'mali-muhur' ? (
        <MaliMuhurPurchaseSection
          productTitle={service.title}
          onBackHome={onBackHome}
          onBackAllProducts={onBackAllProducts}
          onOpenCart={onOpenCart}
        />
      ) : service.id === 'kep' ? (
        <KepPurchaseSection
          productTitle={service.title}
          onBackHome={onBackHome}
          onBackAllProducts={onBackAllProducts}
          onOpenCart={onOpenCart}
        />
      ) : (
        <section className="border-b border-[#e2e0ff] bg-gradient-to-b from-[#f0efff]/75 via-[#f0efff]/35 to-white">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 pb-10 sm:pt-8 sm:pb-12 lg:pt-10 lg:pb-16">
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
              <span className="text-slate-600">{service.title}</span>
            </nav>

            <div className="mt-6 sm:mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Left Narrative Column */}
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-[#564fcc] flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{service.kicker}</span>
                    <span aria-hidden="true" className="text-[#a7a1ff]">
                      ·
                    </span>
                    <span className="font-mono tabular-nums text-slate-500">{service.slaLabel}</span>
                  </p>

                  <h1 className="mt-3 font-display text-[clamp(1.75rem,3.6vw,3.15rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#161433] text-balance">
                    {service.title}
                  </h1>

                  <p className="mt-4 text-[15px] sm:text-[17px] leading-[1.68] text-slate-600 max-w-[62ch]">
                    {service.detailDescription}
                  </p>

                  <div className="mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        const orderSection = document.getElementById('siparis-odeme');
                        if (orderSection) {
                          orderSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        } else {
                          onApplyForProduct(service.defaultPackageName);
                        }
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-sm sm:text-[15px] font-medium text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Sipariş ve Ödeme Oluştur</span>
                      <ArrowRight className="w-4 h-4 shrink-0 text-[#c4c1ff]" aria-hidden="true" />
                    </button>

                    {service.id === 'e-fatura' && (
                      <a
                        href="https://fatura.tallsoft.com.tr/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] text-sm sm:text-[15px] font-medium text-white bg-[#201e4c] hover:bg-[#161433] rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <LogIn className="w-4 h-4 shrink-0 text-[#c4c1ff]" aria-hidden="true" />
                        <span>e-Fatura Portalına Giriş</span>
                      </a>
                    )}

                    <a
                      href={COMPANY_INFO.phoneHref}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] text-sm sm:text-[15px] font-medium text-[#161433] bg-white border border-[#c4c1ff] hover:border-[#6c63ff] hover:bg-[#f0efff] rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <Phone className="w-4 h-4 text-[#564fcc] shrink-0" aria-hidden="true" />
                      <span className="font-mono tabular-nums">{COMPANY_INFO.phoneDisplay}</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Right Visual or Quick Summary Card */}
              <div className="lg:col-span-5 flex">
                {service.image ? (
                  <div
                    className={`w-full overflow-hidden rounded-2xl border border-[#d3d0ff] aspect-[4/3] lg:aspect-auto lg:min-h-[300px] ${
                      service.imageFit === 'contain'
                        ? 'bg-gradient-to-b from-white via-[#f8f7ff] to-[#f0efff] flex items-center justify-center p-6 sm:p-8'
                        : 'bg-[#e2e0ff]'
                    }`}
                  >
                    <ResilientImage
                      src={service.image}
                      alt={service.imageAlt || service.title}
                      fallbackTitle={service.title}
                      loading="eager"
                      className={
                        service.imageFit === 'contain'
                          ? 'w-full h-full max-h-[280px] object-contain drop-shadow-sm'
                          : 'w-full h-full object-cover'
                      }
                    />
                  </div>
                ) : (
                  <div className="w-full bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#564fcc]">Öne Çıkan Kapsam</p>
                      <h2 className="mt-2 font-display text-lg sm:text-xl font-bold text-[#161433]">
                        {service.summary}
                      </h2>
                    </div>
                    <div className="mt-6 pt-5 border-t border-[#e2e0ff]">
                      <p className="text-xs font-semibold text-[#161433]">Teslimat ve Destek</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {service.deliveryNote}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Product Showcase, Editable Price & Add to Cart (for Teknik Destek and other generic products) */}
      {!hasRedesignedProductLayout && (
        <ProductOrderConfigurator
          productId={service.id}
          productTitle={service.title}
          onOpenCart={onOpenCart}
          selectedEBelgeId={selectedEBelgeId}
          onSelectEBelgeId={setSelectedEBelgeId}
        />
      )}

      {/* Horizontal Tabbed e-Belge Section & Matching Editorial Blocks on e-Fatura page */}
      {service.id === 'e-fatura' && (
        <>
          <EfaturaTabsSection activeTabId={selectedEBelgeId} onSelectTab={setSelectedEBelgeId} />
          <EfaturaEditorialSection
            onOpenAbout={onOpenAbout}
            onSelectEimza={() => onSelectOtherProduct('e-imza')}
            onSelectMaliMuhur={() => onSelectOtherProduct('mali-muhur')}
          />
        </>
      )}

      {/* Detailed Mali Mühür Editorial Section matching e-İmza layout */}
      {service.id === 'mali-muhur' && (
        <MaliMuhurEditorialSection
          onAddToCart={() => {
            addToCart('mali-muhur', service.title);
            onOpenCart();
          }}
          onOpenAbout={onOpenAbout}
          onSelectEimza={() => onSelectOtherProduct('e-imza')}
          onSelectEfatura={() => onSelectOtherProduct('e-fatura')}
        />
      )}

      {/* Detailed KEP Editorial Section matching e-İmza layout */}
      {service.id === 'kep' && (
        <KepEditorialSection
          onOpenAbout={onOpenAbout}
          onSelectEimza={() => onSelectOtherProduct('e-imza')}
          onSelectMaliMuhur={() => onSelectOtherProduct('mali-muhur')}
        />
      )}

      {/* Detailed Arkİmza Editorial Description with Integrated Visuals */}
      {service.id === 'e-imza' && (
        <EImzaEditorialGallery
          onAddToCart={() => {
            addToCart('e-imza', service.title);
            onOpenCart();
          }}
          onOpenAbout={onOpenAbout}
          onSelectMaliMuhur={() => onSelectOtherProduct('mali-muhur')}
        />
      )}

      {/* Other Products Navigation Strip (hidden on redesigned product pages) */}
      {!hasRedesignedProductLayout && (
        <section className="py-10 sm:py-12 bg-white border-t border-[#e2e0ff]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#564fcc]">Diğer Ürünlerimiz</p>
                <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#161433]">
                  İlgili diğer e-dönüşüm çözümlerini inceleyin.
                </h2>
              </div>
              <button
                type="button"
                onClick={onBackAllProducts}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#564fcc] hover:text-[#161433] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                <span>Tüm Ürünler Sayfası</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {otherProducts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectOtherProduct(item.id)}
                  className="text-left bg-[#f0efff]/60 hover:bg-[#f0efff] border border-[#d3d0ff] hover:border-[#6c63ff] rounded-xl p-5 flex items-center justify-between gap-3 transition-colors group"
                >
                  <div>
                    <p className="font-display text-base font-bold text-[#161433] group-hover:text-[#564fcc] transition-colors">
                      {item.label}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">{item.subtitle}</p>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 text-[#564fcc] shrink-0 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Main Details, Workflow & Requirements (shown on non-redesigned product pages) */}
      {!hasRedesignedProductLayout && (
        <section className="py-12 sm:py-16 lg:py-20 bg-[#f0efff] border-t border-[#e2e0ff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-10 items-start">
          {/* Left: Scope + Workflow + Options */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8">
            <div className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8">
              <p className="text-xs sm:text-sm font-medium text-[#564fcc]">
                Ürün Kapsamı ve Avantajlar
              </p>
              <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
                TALLSOFT güvencesiyle eksiksiz kurulum.
              </h2>

              <ul className="mt-5 sm:mt-6 space-y-3.5">
                {service.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm sm:text-[15px] text-slate-700"
                  >
                    <Check
                      className="w-4 h-4 text-[#564fcc] mt-1 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Workflow Breakdown */}
            <div className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8">
              <h2 className="font-display text-lg sm:text-xl font-bold tracking-[-0.015em] text-[#161433]">
                {workflow.heading}
              </h2>

              <div className="mt-5 border-t border-b border-[#e2e0ff] divide-y divide-[#e2e0ff]">
                {workflow.steps.map((row) => (
                  <div
                    key={row.step}
                    className="py-4 grid grid-cols-12 items-baseline gap-x-2 gap-y-1 sm:gap-3 text-sm"
                  >
                    <span className="col-span-2 sm:col-span-1 font-mono tabular-nums text-xs font-semibold text-[#564fcc]">
                      {row.step}
                    </span>
                    <span className="col-span-10 sm:col-span-4 font-semibold text-[#161433]">
                      {row.stage}
                    </span>
                    <span className="col-span-10 col-start-3 sm:col-span-7 sm:col-start-auto text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {row.desc}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Requirements & Delivery Card */}
          <aside className="lg:col-span-5 bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
              Başvuru İçin Gerekenler
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
              İşleminizin aynı gün sonuçlanması için gerekli temel bilgiler
            </p>

            <ul className="mt-5 pt-5 border-t border-[#e2e0ff] space-y-3">
              {service.requirements.map((req) => (
                <li key={req} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <span
                    className="font-mono text-xs text-[#564fcc] mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    —
                  </span>
                  <span>{req}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 pt-5 border-t border-[#e2e0ff]">
              <p className="text-xs font-semibold text-[#161433]">Teslimat ve Kurulum Süreci</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {service.deliveryNote}
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-[#e2e0ff] space-y-3">
              <button
                type="button"
                onClick={() => onApplyForProduct(service.defaultPackageName)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] text-sm font-medium text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap"
              >
                <span>İletişim ve Başvuru Bilgileri</span>
                <ArrowRight className="w-4 h-4 shrink-0 text-[#c4c1ff]" aria-hidden="true" />
              </button>
              <a
                href={COMPANY_INFO.phoneHref}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-medium text-[#161433] border border-[#c4c1ff] hover:border-[#6c63ff] hover:bg-[#f0efff] rounded-lg transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-[#564fcc] shrink-0" aria-hidden="true" />
                <span className="font-mono tabular-nums">{COMPANY_INFO.phoneDisplay}</span>
              </a>
            </div>
          </aside>
        </div>
      </section>
      )}
    </div>
  );
}
