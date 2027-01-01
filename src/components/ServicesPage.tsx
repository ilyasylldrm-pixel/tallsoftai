import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Phone, ShoppingCart } from 'lucide-react';
import { COMPANY_INFO, SERVICES } from '../data/tallsoftData';
import { useAdminStore } from '../context/AdminStoreContext';
import { formatPriceTL, useCart } from '../context/CartContext';
import { EImzaGalleryShowcase } from './EImzaGalleryShowcase';
import { ResilientImage } from './ResilientImage';

interface ServicesPageProps {
  initialFilterId?: string;
  onBackHome: () => void;
  onSelectProductPage: (productId: string) => void;
  onApplyForService: (packageName: string) => void;
  onOpenCart: () => void;
}

const FILTER_TABS = [
  { id: 'all', label: 'Tüm Ürünler' },
  { id: 'e-imza', label: 'E İMZA' },
  { id: 'e-fatura', label: 'E FATURA' },
  { id: 'mali-muhur', label: 'MALİ MÜHÜR' },
  { id: 'kep', label: 'KEP' },
];

const COMPATIBILITY_ITEMS = [
  {
    title: 'İşletim Sistemleri',
    value: 'Windows 10 / 11 · macOS · Linux (Pardus)',
    note: 'Tüm güncel tarayıcılar ve sürücülerle tam uyum',
  },
  {
    title: 'Kamu ve Resmi Portallar',
    value: 'UYAP · MERSİS · EKAP · GİB · e-Devlet',
    note: 'e-Reçete, e-Okul ve kurumsal belge sistemleri dahil',
  },
  {
    title: 'Teslimat ve Aktivasyon',
    value: '15 Dk Elden Teslim · 81 İl Aynı Gün Kargo',
    note: 'Selçuklu / Konya merkez ofis veya adrese gönderim',
  },
  {
    title: 'Satış Sonrası Destek',
    value: 'Ücretsiz İlk Kurulum · Doğrudan Uzman Hattı',
    note: 'Telefon, WhatsApp ve uzaktan bağlantı ile anlık çözüm',
  },
];

const EFATURA_WORKFLOW = [
  { step: '01', stage: 'Belge Oluşturma', desc: 'Web veya mobil panelden e-Fatura, e-Arşiv, e-İrsaliye ve e-SMM kesimi' },
  { step: '02', stage: 'Anlık GİB İletimi', desc: 'Gelir İdaresi Başkanlığı standartlarına uygun otomatik doğrulama' },
  { step: '03', stage: 'Muhasebe Entegrasyonu', desc: 'ERP ve mali müşavir programlarına tek tıkla XML / Excel aktarım' },
  { step: '04', stage: '10 Yıl Dijital Arşiv', desc: 'Yasal zorunluluklara tam uyumlu yedekli bulut saklama altyapısı' },
];

const PRODUCT_ORDER_META: Record<
  string,
  { options: string; payment: string; billing: string }
> = {
  'e-imza': {
    options: '1, 2 veya 3 Yıl · Yeni Başvuru / Yenileme · Adet & Kargo Seçimi',
    payment: 'Kredi Kartı (Online Link) · Havale / EFT · Konya Ofiste Ödeme',
    billing: 'Bireysel veya Kurumsal Fatura',
  },
  'e-fatura': {
    options: '500 / 2.500 / 10.000+ Kontör · e-Fatura, e-Arşiv, e-İrsaliye, e-SMM',
    payment: 'Kredi Kartı (Online Link) · Havale / EFT · Konya Ofiste Ödeme',
    billing: 'Şahıs veya Kurumsal Şirket Faturası',
  },
  'mali-muhur': {
    options: 'İlk Başvuru / Yenileme · 3 Yıl Geçerlilik · Uzaktan Kurulum Desteği',
    payment: 'Banka Havalesi / EFT · Kredi Kartı · Konya Ofiste Ödeme',
    billing: 'Kurumsal (Limited / A.Ş.) Fatura',
  },
  kep: {
    options: 'Bireysel / Kurumsal KEP · 1, 2 veya 3 Yıl · İleti Paketi Seçimi',
    payment: 'Kredi Kartı (Online Link) · Havale / EFT · Konya Ofiste Ödeme',
    billing: 'Bireysel veya Kurumsal Fatura',
  },
};

export function ServicesPage({
  initialFilterId = 'all',
  onBackHome,
  onSelectProductPage,
  onApplyForService,
  onOpenCart,
}: ServicesPageProps) {
  const { addToCart, getProductPrice, isInCart } = useCart();
  const { customActiveProducts } = useAdminStore();
  const [activeFilter, setActiveFilter] = useState<string>(initialFilterId);

  useEffect(() => {
    setActiveFilter(initialFilterId);
  }, [initialFilterId]);

  const productServices = SERVICES.filter((service) => service.id !== 'teknik-destek');
  const filteredServices =
    activeFilter === 'all'
      ? productServices
      : productServices.filter((service) => service.id === activeFilter);

  return (
    <div className="bg-white">
      {/* Page Header & Filter Bar */}
      <section className="border-b border-[#e2e0ff] bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 pb-10 sm:pt-8 sm:pb-12 lg:pt-10 lg:pb-16">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 font-medium text-[#161433] hover:text-[#564fcc] transition-colors py-1"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Ana Sayfa</span>
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-slate-600">Ürünler</span>
          </div>

          <div className="mt-5 sm:mt-6 max-w-3xl">
            <p className="text-sm font-medium text-[#564fcc]">
              TALLSOFT · Kurumsal E-Dönüşüm ve Yazılım Ürünleri
            </p>
            <h1 className="mt-2.5 sm:mt-3 font-display text-[clamp(1.75rem,3.6vw,3.25rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#161433]">
              E-dönüşüm ve kurumsal yazılım ürünlerimiz.
            </h1>
            <p className="mt-3.5 sm:mt-4 text-[15px] sm:text-[17px] leading-[1.68] text-slate-600">
              BTK onaylı e-İmza sertifikalarından GİB uyumlu e-Fatura altyapısına, Mali Mühür
              danışmanlığından satış sonrası uzaktan teknik kuruluma kadar tüm ürün kapsamımızı
              ve başvuru gereksinimlerini inceleyin.
            </p>
          </div>

          {/* Interactive Service Filter Tabs */}
          <div
            role="tablist"
            aria-label="Ürün kategorileri"
            className="mt-6 sm:mt-8 w-full sm:w-fit mx-auto flex flex-wrap items-center justify-center gap-1 p-1 bg-[#f0efff] border border-[#e2e0ff] rounded-xl"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    if (tab.id === 'all') {
                      setActiveFilter('all');
                    } else {
                      onSelectProductPage(tab.id);
                    }
                  }}
                  className={`flex-1 sm:flex-initial text-center px-3 sm:px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white text-[#161433] shadow-xs'
                      : 'text-[#2b2866]/80 hover:text-[#161433]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Detailed Services Editorial List */}
      <section className="py-10 sm:py-12 lg:py-20 bg-[#f0efff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-6 sm:space-y-10">
          {filteredServices.map((service) => (
            <article
              key={service.id}
              className="bg-white border border-[#d3d0ff] rounded-2xl overflow-hidden"
            >
              <div className="p-5 sm:p-8 lg:p-10">
                {/* Top Metadata Line */}
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 sm:pb-5 border-b border-[#e2e0ff]">
                  <p className="text-xs sm:text-sm font-medium text-[#564fcc]">
                    {service.kicker}
                  </p>
                  <span className="font-mono tabular-nums text-xs text-slate-500">
                    {service.slaLabel}
                  </span>
                </div>

                {/* Main Split */}
                <div className="mt-6 sm:mt-7 grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-12 items-start">
                  <div className="lg:col-span-7">
                    <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold tracking-[-0.02em] text-[#161433]">
                      {service.number} {service.title}
                    </h2>
                    <p className="mt-3.5 sm:mt-4 text-[15px] sm:text-base leading-[1.7] text-slate-600">
                      {service.detailDescription}
                    </p>

                    <div className="mt-6 sm:mt-7">
                      <h3 className="text-sm font-semibold text-[#161433]">
                        Ürün Kapsamı ve Avantajlar
                      </h3>
                      <ul className="mt-3.5 space-y-3">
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

                    {/* Special Workflow Breakdown for E-Fatura */}
                    {service.id === 'e-fatura' && (
                      <div className="mt-7 sm:mt-8 border-t border-b border-[#e2e0ff] divide-y divide-[#e2e0ff]">
                        {EFATURA_WORKFLOW.map((row) => (
                          <div
                            key={row.step}
                            className="py-3.5 grid grid-cols-12 items-baseline gap-x-2 gap-y-1 sm:gap-3 text-sm"
                          >
                            <span className="col-span-2 sm:col-span-1 font-mono tabular-nums text-xs font-medium text-[#564fcc]">
                              {row.step}
                            </span>
                            <span className="col-span-10 sm:col-span-4 font-semibold text-[#161433]">
                              {row.stage}
                            </span>
                            <span className="col-span-10 col-start-3 sm:col-span-7 sm:col-start-auto text-slate-600 text-xs sm:text-sm">
                              {row.desc}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right Info & Visual Column */}
                  <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
                    {service.id === 'e-imza' ? (
                      <EImzaGalleryShowcase variant="card" />
                    ) : (
                      service.image && (
                        <div
                          className={`overflow-hidden rounded-xl border border-[#d3d0ff] aspect-[4/3] ${
                            service.imageFit === 'contain'
                              ? 'bg-gradient-to-b from-white via-[#f8f7ff] to-[#f0efff] flex items-center justify-center p-5 sm:p-6'
                              : 'bg-[#e2e0ff]'
                          }`}
                        >
                          <ResilientImage
                            src={service.image}
                            alt={service.imageAlt || service.title}
                            fallbackTitle={service.title}
                            className={
                              service.imageFit === 'contain'
                                ? 'w-full h-full max-h-[240px] object-contain drop-shadow-xs'
                                : 'w-full h-full object-cover'
                            }
                          />
                        </div>
                      )
                    )}

                    <div className="bg-[#f0efff] border border-[#d3d0ff] rounded-xl p-5 sm:p-6">
                      <h3 className="text-sm font-semibold text-[#161433]">
                        Başvuru İçin Gerekenler
                      </h3>
                      <ul className="mt-3.5 space-y-2.5">
                        {service.requirements.map((req) => (
                          <li
                            key={req}
                            className="flex items-start gap-2.5 text-sm text-slate-700"
                          >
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

                      <div className="mt-5 pt-5 border-t border-[#d3d0ff]">
                        <p className="text-xs font-semibold text-[#161433]">
                          Teslimat ve Kurulum Süreci
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                          {service.deliveryNote}
                        </p>
                      </div>

                      {PRODUCT_ORDER_META[service.id] && (
                        <div className="mt-5 pt-5 border-t border-[#d3d0ff] space-y-2 text-xs text-slate-600">
                          <p className="font-semibold text-[#161433]">
                            Sipariş ve Ödeme Parametreleri
                          </p>
                          <p>
                            <span className="font-medium text-[#2b2866]">Seçenekler: </span>
                            {PRODUCT_ORDER_META[service.id].options}
                          </p>
                          <p>
                            <span className="font-medium text-[#2b2866]">Ödeme: </span>
                            {PRODUCT_ORDER_META[service.id].payment}
                          </p>
                          <p>
                            <span className="font-medium text-[#2b2866]">Faturalandırma: </span>
                            {PRODUCT_ORDER_META[service.id].billing}
                          </p>
                        </div>
                      )}

                      <div className="mt-6 flex flex-col gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(service.id, service.title);
                            onOpenCart();
                          }}
                          className={`w-full inline-flex items-center justify-between gap-2 px-5 py-3 min-h-[46px] text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap ${
                            isInCart(service.id)
                              ? 'bg-[#161433] hover:bg-[#0b0a19] text-white'
                              : 'bg-[#564fcc] hover:bg-[#4c45b3] text-white'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>
                              {isInCart(service.id) ? 'Sepette · Ödemeye Git' : 'Sepete Ekle'}
                            </span>
                          </span>
                          <span className="font-mono tabular-nums text-xs sm:text-sm text-[#e2e0ff]">
                            {formatPriceTL(getProductPrice(service.id))}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectProductPage(service.id)}
                          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-sm font-medium text-[#161433] bg-white border border-[#c4c1ff] hover:border-[#6c63ff] hover:text-[#564fcc] rounded-lg transition-colors duration-150 whitespace-nowrap"
                        >
                          <span>Ürün Detayı ve Açıklama</span>
                          <ArrowRight className="w-4 h-4 shrink-0 text-[#564fcc]" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onApplyForService(service.defaultPackageName)}
                          className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] text-xs font-medium text-slate-600 hover:text-[#564fcc] transition-colors whitespace-nowrap"
                        >
                          <span>Hızlı İletişim ve Başvuru</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}

          {activeFilter === 'all' && customActiveProducts.length > 0 && (
            <div className="pt-4 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#564fcc]">Yeni Eklenen Çözümler</p>
                  <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
                    Diğer TALLSOFT Ürün ve Paketleri
                  </h2>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {customActiveProducts.length} aktif ürün
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {customActiveProducts.map((product) => {
                  const inCart = isInCart(product.id);
                  return (
                    <article
                      key={product.id}
                      className="bg-white border border-[#d3d0ff] rounded-2xl overflow-hidden flex flex-col"
                    >
                      <div className="aspect-[4/3] bg-gradient-to-b from-white via-[#f8f7ff] to-[#f0efff] border-b border-[#e2e0ff] flex items-center justify-center p-5">
                        <ResilientImage
                          src={product.imageSrc}
                          alt={product.title}
                          fallbackTitle={product.title}
                          className="w-full h-full max-h-[200px] object-contain"
                        />
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#564fcc]">{product.category}</span>
                          <span className="font-mono tabular-nums text-slate-500">
                            {product.sku}
                          </span>
                        </div>
                        <h3 className="mt-2 font-display text-lg font-bold text-[#161433]">
                          {product.title}
                        </h3>
                        {product.summary && (
                          <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                            {product.summary}
                          </p>
                        )}
                        {product.deliveryNote && (
                          <p className="mt-3 pt-3 border-t border-[#f0efff] text-xs text-slate-500">
                            {product.deliveryNote}
                          </p>
                        )}
                        <div className="mt-4 pt-3 border-t border-[#e2e0ff] flex items-center justify-between gap-3">
                          <span className="font-mono tabular-nums text-lg font-bold text-[#161433]">
                            {formatPriceTL(product.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              addToCart(product.id, product.title, {
                                unitPrice: product.price,
                                imageSrc: product.imageSrc,
                              });
                              onOpenCart();
                            }}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                              inCart
                                ? 'bg-[#161433] hover:bg-[#0b0a19] text-white'
                                : 'bg-[#564fcc] hover:bg-[#4c45b3] text-white'
                            }`}
                          >
                            <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{inCart ? 'Sepete Git' : 'Sepete Ekle'}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Technical Compatibility Band */}
      <section className="bg-[#161433] text-white py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#b6b1ff] tracking-[0.01em]">
              Teknik Altyapı ve Uyumluluk
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-white">
              Kullandığınız tüm resmi sistemlerle doğrudan uyumlu.
            </h2>
          </div>

          <div className="mt-8 sm:mt-10 pt-7 sm:pt-8 border-t border-[#2b2866] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {COMPATIBILITY_ITEMS.map((item) => (
              <div key={item.title}>
                <p className="text-xs font-medium text-[#b6b1ff]">{item.title}</p>
                <p className="mt-2 font-display text-base font-semibold text-white">
                  {item.value}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#d3d0ff] tracking-[0.01em]">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Direct Conversion Footer CTA */}
      <section className="py-12 sm:py-14 bg-white border-t border-[#e2e0ff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433]">
              Hangi paketin size uygun olduğundan emin değil misiniz?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Uzman ekibimiz işletmenizin yapısına göre en doğru e-İmza veya e-Fatura çözümünü aynı
              gün planlasın.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => onApplyForService(SERVICES[0].defaultPackageName)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-sm font-medium text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>İletişim ve Konum Sayfası</span>
              <ArrowRight className="w-4 h-4 shrink-0 text-[#c4c1ff]" aria-hidden="true" />
            </button>

            <a
              href={COMPANY_INFO.phoneHref}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] text-sm font-medium text-[#161433] border border-[#c4c1ff] hover:border-[#6c63ff] hover:bg-[#f0efff] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="w-4 h-4 text-[#564fcc] shrink-0" aria-hidden="true" />
              <span className="font-mono tabular-nums">{COMPANY_INFO.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
