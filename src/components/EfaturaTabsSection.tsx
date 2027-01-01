import { useState } from 'react';
import {
  CalendarClock,
  Check,
  FileSpreadsheet,
  FileText,
  Receipt,
  ShieldCheck,
  Sprout,
  Truck,
  Users,
} from 'lucide-react';
import { EfaturaGuideContent } from './EfaturaGuideContent';
import { EirsaliyeGuideContent } from './EirsaliyeGuideContent';
import { EmustahsilGuideContent } from './EmustahsilGuideContent';
import { EsmmGuideContent } from './EsmmGuideContent';
import { ResilientImage } from './ResilientImage';

export interface EfaturaTabItem {
  id: 'e-fatura' | 'e-irsaliye' | 'e-smm' | 'e-mustahsil';
  tabLabel: string;
  subtitle: string;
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

const EFATURA_TABS: EfaturaTabItem[] = [
  {
    id: 'e-fatura',
    tabLabel: 'e-Fatura / e-Arşiv Fatura',
    subtitle: 'Elektronik Fatura ve e-Arşiv Fatura Sistemi',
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
    tabLabel: 'e-İrsaliye',
    subtitle: 'TALLSOFT e-İrsaliye ile Sevkiyat Süreçlerinizi Dijitalleştirin',
    image: '/assets/aistudio/_RSAL_YE_a5c240b5.png',
    imageAlt: 'TALL SOFT e-İRSALİYE resmi ürün görseli',
    whatIsIt:
      'TALLSOFT e-İrsaliye, sevk irsaliyelerinizi tamamen elektronik ortamda oluşturmanıza, yönetmenize ve alıcıya saniyeler içinde iletmenize olanak tanır. e-İrsaliye sistemi sayesinde, sevkiyat süreçlerinde hız, doğruluk ve mevzuata tam uyum elde edersiniz. Alıcıya anlık olarak iletilen dijital irsaliyeler, hatalı ürün, iade veya ret gibi durumlarda hızlı geri bildirim sağlar ve mutabakat süreçlerini kolaylaştırır. Böylece, kaybolan evraklar, yeniden gönderim maliyetleri veya manuel işlem hataları ortadan kalkar. TALLSOFT e-İrsaliye ile işletmenizin sevkiyat süreçlerini dijitalleştirerek zamandan tasarruf edin, verimliliğinizi artırın.',
    features: [],
  },
  {
    id: 'e-smm',
    tabLabel: 'Elektronik Serbest Meslek Makbuzu',
    subtitle:
      'TALLSOFT e-SMM ile makbuzlarınızı elektronik ortamda kolayca oluşturun, GİB’e otomatik raporlayın!',
    image: '/assets/aistudio/SMM_7ab4ae2b.png',
    imageAlt: 'TALL SOFT e-SMM resmi ürün görseli',
    whatIsIt:
      'TALLSOFT e-Serbest Meslek Makbuzu, mesleki faaliyetlerinize ait makbuzları elektronik ortamda düzenlemenizi, güvenli bir şekilde saklamanızı ve GİB’e kolayca raporlamanızı sağlar. Kağıt, zaman ve iş gücü kaybını ortadan kaldırarak süreçlerinizi daha verimli hale getirir. Hızlı işlem, mevzuata tam uyum ve kullanıcı dostu arayüzüyle TALLSOFT e-SMM, serbest meslek sahiplerine pratik, ekonomik ve güvenilir bir çözüm sunar.',
    features: [],
  },
  {
    id: 'e-mustahsil',
    tabLabel: 'Elektronik Müstahsil Makbuzu',
    subtitle: 'e-Müstahsil Makbuzu Ne Demek?',
    image: '/assets/aistudio/M_STAHS_L_2f878bf4.png',
    imageAlt: 'TALL SOFT e-MÜSTAHSİL resmi ürün görseli',
    whatIsIt:
      'e-Müstahsil Makbuzu (e-MM); birinci ve ikinci sınıf tüccarlar ile kazancı basit usulde tespit edilenlerin ve defter tutmak zorunda olan çiftçilerin, vergi mükellefi olmayan çiftçilerden (müstahsillerden) satın aldıkları tarımsal veya hayvansal ürünler karşılığında düzenlemek zorunda oldukları müstahsil makbuzunun elektronik ortamda oluşturulması, imzalanması, korunması ve ibraz edilmesi sürecini kapsayan dijital belgedir. Gelir İdaresi Başkanlığı (GİB) tarafından belirlenen standartlara uygun olarak dijital dünyada hayat bulan bu belge, kâğıt ortamındaki müstahsil makbuzu ile tamamen aynı hukuki geçerliliğe sahiptir. e-Müstahsil Makbuzu, tarım sektöründeki ticari faaliyetlerin kayıt altına alınmasını kolaylaştırırken, vergi takibini de şeffaf hale getirir.',
    features: [],
  },
];

const TAB_ICONS: Record<EfaturaTabItem['id'], typeof FileText> = {
  'e-fatura': FileText,
  'e-irsaliye': Truck,
  'e-smm': Receipt,
  'e-mustahsil': Sprout,
};

interface EfaturaTabsSectionProps {
  activeTabId?: EfaturaTabItem['id'];
  onSelectTab?: (id: EfaturaTabItem['id']) => void;
}

export function EfaturaTabsSection({
  activeTabId: controlledTabId,
  onSelectTab,
}: EfaturaTabsSectionProps = {}) {
  const [internalTabId, setInternalTabId] = useState<EfaturaTabItem['id']>('e-fatura');
  const activeTabId = controlledTabId ?? internalTabId;
  const handleSelectTab = (id: EfaturaTabItem['id']) => {
    setInternalTabId(id);
    onSelectTab?.(id);
  };
  const activeTab = EFATURA_TABS.find((t) => t.id === activeTabId) ?? EFATURA_TABS[0];

  return (
    <section
      id="ebelge-sekmeleri"
      className="py-12 sm:py-16 bg-[#f8f7ff] border-t border-[#e2e0ff]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="bg-white border border-[#d3d0ff] rounded-2xl overflow-hidden shadow-xs">
          {/* Horizontal Side-by-Side Tabs Bar */}
          <div
            role="tablist"
            aria-label="e-Belge ürünleri"
            className="flex overflow-x-auto lg:grid lg:grid-cols-4 bg-[#f0efff]/80 border-b border-[#d3d0ff] divide-x divide-[#d3d0ff]"
          >
            {EFATURA_TABS.map((tab) => {
              const Icon = TAB_ICONS[tab.id];
              const isSelected = tab.id === activeTab.id;
              return (
                <button
                  key={tab.id}
                  id={`ebelge-tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  aria-controls={`ebelge-panel-${tab.id}`}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`relative shrink-0 lg:shrink px-4 sm:px-5 py-4 min-h-[58px] text-left lg:text-center flex items-center lg:justify-center gap-2.5 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#564fcc] ${
                    isSelected
                      ? 'bg-white text-[#161433]'
                      : 'text-slate-600 hover:bg-white/60 hover:text-[#161433]'
                  }`}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[3px] bg-[#564fcc]"
                    />
                  )}
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isSelected ? 'text-[#564fcc]' : 'text-[#564fcc]/70'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="font-display text-xs sm:text-sm font-bold leading-snug whitespace-nowrap lg:whitespace-normal">
                    {tab.tabLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Tab Panel */}
          <div
            id={`ebelge-panel-${activeTab.id}`}
            role="tabpanel"
            aria-labelledby={`ebelge-tab-${activeTab.id}`}
            className="p-6 sm:p-8 lg:p-10 space-y-6"
          >
            {/* Header + Official Visual */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center pb-6 border-b border-[#e2e0ff]">
              <div className="lg:col-span-7 space-y-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#564fcc]">
                  <FileSpreadsheet className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{activeTab.subtitle}</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433]">
                  {activeTab.tabLabel}
                </h2>
                <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700">
                  {activeTab.whatIsIt}
                </p>
                <div className="inline-flex items-start gap-2.5 rounded-xl bg-[#f0efff] border border-[#c4c1ff] px-4 py-3 text-xs sm:text-sm text-[#161433]">
                  <CalendarClock
                    className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p>
                      <strong className="font-bold text-[#4c45b3]">Kullanım Süresi 2 Yıldır: </strong>
                      e-Fatura / e-Arşiv, e-İrsaliye, e-SMM ve e-Müstahsil kontör paketleri
                      aktivasyon tarihinden itibaren <strong className="font-bold">2 yıl</strong>{' '}
                      boyunca geçerlidir.
                    </p>
                    <p>
                      <strong className="font-bold text-[#4c45b3]">Kombinasyon Avantajı: </strong>
                      Kontör paketiniz{' '}
                      <strong className="font-bold">
                        e-Fatura / e-Arşiv ve e-İrsaliye kombinasyonu
                      </strong>{' '}
                      şeklinde tek panel ve tek kontör havuzunda birlikte kullanılabilir.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#d3d0ff] bg-white p-5 sm:p-6 min-h-[190px] flex items-center justify-center">
                  {activeTab.secondaryImage ? (
                    <div className="w-full grid grid-cols-2 items-center divide-x divide-[#e2e0ff]">
                      <div className="flex items-center justify-center p-2 sm:p-3">
                        <ResilientImage
                          src={activeTab.image}
                          alt={activeTab.imageAlt}
                          fallbackTitle={activeTab.tabLabel}
                          loading="eager"
                          className="w-full max-h-[145px] object-contain"
                        />
                      </div>
                      <div className="flex items-center justify-center p-2 sm:p-3">
                        <ResilientImage
                          src={activeTab.secondaryImage}
                          alt={activeTab.secondaryImageAlt || activeTab.tabLabel}
                          fallbackTitle={activeTab.tabLabel}
                          loading="eager"
                          className="w-full max-h-[145px] object-contain"
                        />
                      </div>
                    </div>
                  ) : (
                    <ResilientImage
                      src={activeTab.image}
                      alt={activeTab.imageAlt}
                      fallbackTitle={activeTab.tabLabel}
                      loading="eager"
                      className="w-full max-h-[155px] object-contain"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Who Uses It & Signature Requirement (for e-İrsaliye, e-SMM, e-Müstahsil) */}
            {(activeTab.whoUsesIt || activeTab.requirement) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeTab.whoUsesIt && (
                  <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#161433]">
                      <Users className="w-4 h-4 text-[#564fcc] shrink-0" aria-hidden="true" />
                      <span>Kimler Kullanır?</span>
                    </div>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600">
                      {activeTab.whoUsesIt}
                    </p>
                  </div>
                )}

                {activeTab.requirement && (
                  <div className="rounded-xl bg-[#f0efff]/75 border border-[#d3d0ff] p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#4c45b3]">
                      <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Gerekli İmza Aracı</span>
                    </div>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#161433]">
                      {activeTab.requirement}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Key Features */}
            {activeTab.features.length > 0 && (
              <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-5 sm:p-6">
                <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
                  Öne Çıkan Özellikler ve Avantajlar
                </h3>
                <ul className="mt-3.5 space-y-2.5">
                  {activeTab.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                    >
                      <Check
                        className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Detailed Advantage Cards (e-Fatura / e-Arşiv Fatura) */}
            {activeTab.advantageCards && activeTab.advantageCards.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {activeTab.advantageCards.map((card) => (
                  <div
                    key={card.title}
                    className="rounded-xl bg-white border border-[#e2e0ff] hover:border-[#c4c1ff] p-4 sm:p-5 transition-colors"
                  >
                    <h3 className="font-display text-sm font-bold text-[#161433]">{card.title}</h3>
                    <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-slate-600">
                      {card.description}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Comprehensive e-Fatura Application Guide & 2027 Compliance Content */}
            {activeTab.id === 'e-fatura' && <EfaturaGuideContent />}

            {/* Comprehensive e-İrsaliye Guide, 2026-2027 Compliance & İDİS Content */}
            {activeTab.id === 'e-irsaliye' && <EirsaliyeGuideContent />}

            {/* Comprehensive e-SMM Guide, Comparison Table & Compliance Content */}
            {activeTab.id === 'e-smm' && <EsmmGuideContent />}

            {/* Comprehensive e-Müstahsil Makbuzu Guide, Comparison Table & Compliance Content */}
            {activeTab.id === 'e-mustahsil' && <EmustahsilGuideContent />}
          </div>
        </div>
      </div>
    </section>
  );
}
