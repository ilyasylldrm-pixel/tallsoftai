import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  HelpCircle,
  Mail,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { EBELGE_FAQ_ITEMS } from '../data/ebelgeFaqData';
import { COMPANY_INFO, FAQ_ITEMS } from '../data/tallsoftData';

interface FaqPageProps {
  onBackHome: () => void;
  onNavigateServices: (filterId?: string) => void;
  onNavigateSupport: () => void;
  onNavigateContact: () => void;
}

type FaqCategoryId =
  | 'all'
  | 'e-imza'
  | 'teslimat-kurulum'
  | 'e-fatura'
  | 'e-irsaliye'
  | 'e-smm'
  | 'e-mustahsil'
  | 'kep-odeme';

interface CategorizedFaqItem {
  id: string;
  category: Exclude<FaqCategoryId, 'all'>;
  categoryLabel: string;
  question: string;
  answer: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
}

const FAQ_CATEGORIES: { id: FaqCategoryId; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'e-imza', label: 'e-İmza' },
  { id: 'teslimat-kurulum', label: 'Teslimat ve Kurulum' },
  { id: 'e-fatura', label: 'e-Fatura ve e-Arşiv' },
  { id: 'e-irsaliye', label: 'e-İrsaliye' },
  { id: 'e-smm', label: 'e-SMM' },
  { id: 'e-mustahsil', label: 'e-Müstahsil' },
  { id: 'kep-odeme', label: 'KEP, Ödeme ve İade' },
];

const ALL_FAQ_ITEMS: CategorizedFaqItem[] = [
  {
    id: FAQ_ITEMS[0].id,
    category: 'e-imza',
    categoryLabel: 'e-İmza',
    question: FAQ_ITEMS[0].question,
    answer: FAQ_ITEMS[0].answer,
  },
  {
    id: FAQ_ITEMS[1].id,
    category: 'teslimat-kurulum',
    categoryLabel: 'Teslimat ve Kurulum',
    question: FAQ_ITEMS[1].question,
    answer: FAQ_ITEMS[1].answer,
  },
  {
    id: FAQ_ITEMS[2].id,
    category: 'teslimat-kurulum',
    categoryLabel: 'Teslimat ve Kurulum',
    question: FAQ_ITEMS[2].question,
    answer: FAQ_ITEMS[2].answer,
  },
  {
    id: FAQ_ITEMS[3].id,
    category: 'teslimat-kurulum',
    categoryLabel: 'Teslimat ve Kurulum',
    question: FAQ_ITEMS[3].question,
    answer: FAQ_ITEMS[3].answer,
  },
  {
    id: FAQ_ITEMS[4].id,
    category: 'e-fatura',
    categoryLabel: 'e-Fatura ve e-Arşiv',
    question: FAQ_ITEMS[4].question,
    answer: FAQ_ITEMS[4].answer,
  },
  {
    id: FAQ_ITEMS[5].id,
    category: 'e-imza',
    categoryLabel: 'e-İmza',
    question: FAQ_ITEMS[5].question,
    answer: FAQ_ITEMS[5].answer,
  },
  {
    id: 'faq-eimza-basvuru',
    category: 'e-imza',
    categoryLabel: 'e-İmza',
    question: 'e-İmza başvurusu için hangi belgeler gereklidir?',
    answer:
      'Bireysel ve kurumsal e-İmza başvurularında yalnızca geçerli T.C. Kimlik Kartı (veya nüfus cüzdanı) yeterlidir. Online başvuru sonrası kimlik doğrulama işlemi e-Devlet üzerinden dakikalar içinde gerçekleştirilir; ayrıca noter onayı veya fiziksel evrak kargolama gerekmez.',
  },
  {
    id: 'faq-eimza-kullanim',
    category: 'e-imza',
    categoryLabel: 'e-İmza',
    question: 'Arkİmza e-İmza hangi resmi kurum ve platformlarda geçerlidir?',
    answer:
      'BTK onaylı nitelikli elektronik sertifikanızı e-Devlet, UYAP, MERSİS, EKAP, GİB e-Fatura/e-Arşiv, İnteraktif Vergi Dairesi, KEP, Ticaret Sicili, SGK, Çevre ve Şehircilik Bakanlığı sistemleri ve PDF belge imzalama süreçlerinin tamamında güvenle kullanabilirsiniz.',
  },
  {
    id: 'faq-eimza-pin',
    category: 'e-imza',
    categoryLabel: 'e-İmza',
    question: 'e-İmza PIN kodumu unutursam veya kilitlenirse ne yapmalıyım?',
    answer:
      'PIN kodunu üç kez hatalı girdiğinizde güvenlik amacıyla kartınız kilitlenir. Bu durumda teknik destek ekibimizle iletişime geçerek kimlik doğrulaması sonrası PUK veya yeni PIN tanımlama adımlarında ücretsiz yönlendirme alabilirsiniz.',
  },
  {
    id: 'faq-void-guvenlik',
    category: 'teslimat-kurulum',
    categoryLabel: 'Teslimat ve Kurulum',
    question: 'Kargo ile gönderilen e-İmza paketinin güvenliği nasıl sağlanıyor?',
    answer:
      'Tüm e-İmza USB token gönderimleri seri numaralı, açıldığında üzerinde kalıcı "VOID" izi bırakan yüksek güvenlikli mühür bantlarıyla paketlenir. Paketi teslim alırken güvenlik bandının sağlam olduğunu kontrol edebilir, hasarlı paketlerde tutanak tutturarak bize hemen bildirebilirsiniz.',
  },
  {
    id: 'faq-mac-uyum',
    category: 'teslimat-kurulum',
    categoryLabel: 'Teslimat ve Kurulum',
    question: 'e-İmza cihazı hem Windows hem de macOS bilgisayarlarda çalışır mı?',
    answer:
      'Evet. USB akıllı kart okuyucumuz güncel Windows ve macOS işletim sistemleriyle tam uyumludur. Cihazınız elinize ulaştığında teknik ekibimiz uzaktan bağlantı ile gerekli sürücü, Akis/Java ve tarayıcı ayarlarını ücretsiz olarak tamamlar.',
  },
  {
    id: 'faq-efatura-gecis',
    category: 'e-fatura',
    categoryLabel: 'e-Fatura ve e-Arşiv',
    question: 'e-Fatura ve e-Arşiv geçişi ne kadar sürer?',
    answer:
      'Aktif bir e-İmza (şahıs şirketleri için) veya Mali Mühür (tüzel kişiler için) mevcutsa GİB aktivasyonu ve TALLSOFT e-Fatura portal kurulumu genellikle aynı iş günü içinde tamamlanır. Mevcut muhasebe veya ERP yazılımınız varsa entegrasyon sürecinde de yanınızdayız.',
  },
  {
    id: 'faq-efatura-kontor',
    category: 'e-fatura',
    categoryLabel: 'e-Fatura ve e-Arşiv',
    question:
      'e-Fatura / e-Arşiv, e-İrsaliye, e-SMM ve e-Müstahsil kontörlerinin kullanım süresi ne kadardır ve kombinasyon olarak kullanılabilir mi?',
    answer:
      'e-Fatura / e-Arşiv, e-İrsaliye, e-SMM ve e-Müstahsil kontör paketlerinin kullanım süresi 2 yıldır. Satın aldığınız kontörler yıl sonunda yanmaz; aktivasyon tarihinden itibaren iki yıl boyunca kullanabilir, dilerseniz e-Fatura / e-Arşiv ve e-İrsaliye kombinasyonu şeklinde tek kontör havuzunda birlikte değerlendirebilirsiniz.',
  },
  {
    id: 'faq-kep-nedir',
    category: 'kep-odeme',
    categoryLabel: 'KEP, Ödeme ve İade',
    question: 'KEP (Kayıtlı Elektronik Posta) adresi kimler için zorunludur?',
    answer:
      'Anonim, limited ve sermayesi paylara bölünmüş komandit şirketler ile kamu kurumları, avukatlar, arabulucular ve belirli meslek grupları için KEP adresi yasal tebligat ve resmi yazışma süreçlerinde zorunludur. KEP başvurusu ve e-İmza eşleştirme işlemleri ofisimizden veya uzaktan tamamlanabilir.',
  },
  {
    id: 'faq-odeme-fatura',
    category: 'kep-odeme',
    categoryLabel: 'KEP, Ödeme ve İade',
    question: 'Ödeme seçenekleri ve faturalandırma nasıl yapılıyor?',
    answer:
      'Siparişlerinizi banka havalesi / EFT veya güvenli ödeme yöntemleriyle tamamlayabilirsiniz. Tüm ürün ve hizmetlerimiz için bireysel veya kurumsal vergi bilgilerinize uygun resmi e-Fatura / e-Arşiv faturanız aynı gün düzenlenerek e-posta adresinize iletilir.',
  },
  {
    id: 'faq-iade-iptal',
    category: 'kep-odeme',
    categoryLabel: 'KEP, Ödeme ve İade',
    question: 'Sipariş iptali veya iade süreci nasıl işler?',
    answer:
      'Kişiye özel nitelikli elektronik sertifika üretimi ve aktivasyonu başlatılmamış siparişlerde iptal ve iade talebinizi destek@tallsoft.com.tr veya telefon hattımız üzerinden iletebilirsiniz. Detaylı koşullar Geri İade Politikası sayfamızda yer almaktadır.',
  },
  ...EBELGE_FAQ_ITEMS,
];

export function FaqPage({
  onBackHome,
  onNavigateServices,
  onNavigateSupport,
  onNavigateContact,
}: FaqPageProps) {
  const [activeCategory, setActiveCategory] = useState<FaqCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openIds, setOpenIds] = useState<string[]>([ALL_FAQ_ITEMS[0].id]);

  const filteredFaqs = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return ALL_FAQ_ITEMS.filter((item) => {
      const matchesCategory =
        activeCategory === 'all' || item.category === activeCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        item.question.toLocaleLowerCase('tr-TR').includes(normalizedQuery) ||
        item.answer.toLocaleLowerCase('tr-TR').includes(normalizedQuery) ||
        item.categoryLabel.toLocaleLowerCase('tr-TR').includes(normalizedQuery) ||
        (item.paragraphs?.some((p) => p.toLocaleLowerCase('tr-TR').includes(normalizedQuery)) ??
          false) ||
        (item.bullets?.some((b) => b.toLocaleLowerCase('tr-TR').includes(normalizedQuery)) ?? false)
      );
    });
  }, [activeCategory, searchQuery]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const allVisibleOpen =
    filteredFaqs.length > 0 && filteredFaqs.every((item) => openIds.includes(item.id));

  const handleToggleAll = () => {
    if (allVisibleOpen) {
      setOpenIds([]);
    } else {
      setOpenIds(filteredFaqs.map((item) => item.id));
    }
  };

  return (
    <div className="bg-white">
      {/* Page Header & Breadcrumb */}
      <section className="border-b border-[#e2e0ff] bg-gradient-to-b from-[#f0efff]/70 via-[#f0efff]/35 to-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 pb-10 sm:pt-8 sm:pb-12 lg:pt-10 lg:pb-14">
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
            <span className="text-slate-600">S.S.S</span>
          </div>

          <div className="mt-5 sm:mt-6 max-w-3xl">
            <p className="text-sm font-medium text-[#564fcc]">
              TALLSOFT · Bilgi Merkezi · Sıkça Sorulan Sorular
            </p>
            <h1 className="mt-2.5 sm:mt-3 font-display text-[clamp(1.75rem,3.6vw,3.15rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#161433] text-balance">
              e-İmza, e-Fatura ve kurulum süreçleri hakkında merak edilenler.
            </h1>
            <p className="mt-3.5 sm:mt-4 text-[15px] sm:text-[17px] leading-[1.68] text-slate-600">
              Başvuru belgeleri, aynı gün Konya elden teslimat, 81 ile mühürlü kargo, ücretsiz
              uzaktan kurulum ve e-Dönüşüm süreçleriyle ilgili en sık sorulan soruların yanıtlarını
              bir araya getirdik.
            </p>
          </div>

          {/* Search & Category Controls */}
          <div className="mt-7 sm:mt-8 flex flex-col gap-4">
            <div className="relative max-w-2xl">
              <Search
                className="w-4 h-4 text-[#564fcc] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Soru veya konu ara (örn. e-Fatura, 2027, e-İrsaliye, İDİS, e-SMM, e-Müstahsil, e-İmza)..."
                aria-label="Sıkça sorulan sorularda ara"
                className="w-full h-12 pl-11 pr-10 rounded-xl bg-white border border-[#d3d0ff] text-sm sm:text-[15px] text-[#161433] placeholder:text-slate-400 focus:outline-none focus:border-[#564fcc] focus:ring-2 focus:ring-[#6c63ff]/20 transition-colors shadow-[0_4px_16px_rgba(22,20,51,0.04)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Aramayı temizle"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#161433] transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {FAQ_CATEGORIES.map((category) => {
                const isSelected = activeCategory === category.id;
                const count =
                  category.id === 'all'
                    ? ALL_FAQ_ITEMS.length
                    : ALL_FAQ_ITEMS.filter((item) => item.category === category.id).length;

                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setActiveCategory(category.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold border transition-colors ${
                      isSelected
                        ? 'bg-[#161433] text-white border-[#161433]'
                        : 'bg-white text-[#201e4c] border-[#d3d0ff] hover:bg-[#f0efff] hover:text-[#564fcc]'
                    }`}
                  >
                    <span>{category.label}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded ${
                        isSelected
                          ? 'bg-white/15 text-[#e2e0ff]'
                          : 'bg-[#f0efff] text-[#564fcc]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main FAQ Accordion & Support Sidebar */}
      <section className="py-10 sm:py-14 lg:py-16 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* FAQ List Column */}
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#e2e0ff]">
                <p className="text-sm text-slate-600">
                  <span className="font-mono font-semibold text-[#161433] tabular-nums">
                    {filteredFaqs.length}
                  </span>{' '}
                  soru listeleniyor
                </p>

                {filteredFaqs.length > 0 && (
                  <button
                    type="button"
                    onClick={handleToggleAll}
                    className="text-xs sm:text-sm font-semibold text-[#564fcc] hover:text-[#161433] transition-colors"
                  >
                    {allVisibleOpen ? 'Tüm Yanıtları Kapat' : 'Tüm Yanıtları Aç'}
                  </button>
                )}
              </div>

              {filteredFaqs.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-[#d3d0ff] bg-[#f8f8ff] p-8 sm:p-10 text-center">
                  <HelpCircle
                    className="w-8 h-8 text-[#564fcc] mx-auto"
                    aria-hidden="true"
                  />
                  <h2 className="mt-3 font-display text-lg font-bold text-[#161433]">
                    Aramanızla eşleşen bir soru bulunamadı
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                    Farklı anahtar kelimeler deneyebilir veya doğrudan uzman ekibimizle iletişime
                    geçerek anında bilgi alabilirsiniz.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setActiveCategory('all');
                      }}
                      className="px-4 py-2.5 rounded-lg border border-[#d3d0ff] bg-white text-sm font-semibold text-[#161433] hover:bg-[#f0efff] transition-colors"
                    >
                      Filtreyi Sıfırla
                    </button>
                    <button
                      type="button"
                      onClick={onNavigateContact}
                      className="px-4 py-2.5 rounded-lg bg-[#564fcc] hover:bg-[#4c45b3] text-sm font-semibold text-white transition-colors"
                    >
                      Bize Sorun
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 divide-y divide-[#e2e0ff] border-b border-[#e2e0ff]">
                  {filteredFaqs.map((item, idx) => {
                    const isOpen = openIds.includes(item.id);
                    const numberLabel = String(idx + 1).padStart(2, '0');
                    return (
                      <div key={item.id} className="py-1">
                        <button
                          type="button"
                          onClick={() => toggleItem(item.id)}
                          aria-expanded={isOpen}
                          aria-controls={`faq-panel-${item.id}`}
                          className="w-full py-4 sm:py-5 flex items-start justify-between gap-4 text-left group"
                        >
                          <div className="flex items-start gap-3 sm:gap-4 min-w-0">
                            <span className="font-mono text-xs sm:text-sm font-semibold text-[#6c63ff] pt-1 shrink-0 tabular-nums">
                              {numberLabel}.
                            </span>
                            <div className="min-w-0">
                              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#564fcc]">
                                {item.categoryLabel}
                              </span>
                              <span className="mt-1 block font-display text-[16px] sm:text-[18px] font-semibold leading-snug text-[#161433] group-hover:text-[#564fcc] transition-colors">
                                {item.question}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`mt-1 inline-flex items-center justify-center w-8 h-8 rounded-lg border shrink-0 transition-colors ${
                              isOpen
                                ? 'bg-[#564fcc] border-[#564fcc] text-white'
                                : 'bg-[#f8f8ff] border-[#d3d0ff] text-[#564fcc] group-hover:bg-[#f0efff]'
                            }`}
                            aria-hidden="true"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </span>
                        </button>

                        {isOpen && (
                          <div
                            id={`faq-panel-${item.id}`}
                            className="pb-5 pl-8 sm:pl-10 pr-2 sm:pr-6 space-y-3.5"
                          >
                            {item.paragraphs && item.paragraphs.length > 0 ? (
                              <div className="space-y-2.5">
                                {item.paragraphs.map((paragraph) => (
                                  <p
                                    key={paragraph}
                                    className="text-[14.5px] sm:text-[15.5px] leading-[1.72] text-slate-600"
                                  >
                                    {paragraph}
                                  </p>
                                ))}
                              </div>
                            ) : (
                              <p className="text-[14.5px] sm:text-[15.5px] leading-[1.72] text-slate-600">
                                {item.answer}
                              </p>
                            )}

                            {item.bullets && item.bullets.length > 0 && (
                              <ul className="space-y-2 rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4">
                                {item.bullets.map((bullet) => (
                                  <li
                                    key={bullet}
                                    className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-slate-700"
                                  >
                                    <Check
                                      className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span>{bullet}</span>
                                  </li>
                                ))}
                              </ul>
                            )}

                            {item.table && (
                              <div className="overflow-x-auto rounded-xl border border-[#e2e0ff]">
                                <table className="w-full text-left border-collapse min-w-[520px]">
                                  <thead>
                                    <tr className="bg-[#f0efff] border-b border-[#d3d0ff] text-xs font-semibold text-[#161433]">
                                      {item.table.headers.map((header) => (
                                        <th key={header} className="py-2.5 px-3.5">
                                          {header}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-[#e2e0ff] text-xs sm:text-[13px] text-slate-700">
                                    {item.table.rows.map((row) => (
                                      <tr
                                        key={row[0]}
                                        className="bg-white hover:bg-[#f8f7ff]/70 transition-colors"
                                      >
                                        {row.map((cell, cellIdx) => (
                                          <td
                                            key={`${row[0]}-${cellIdx}`}
                                            className={`py-3 px-3.5 leading-relaxed align-top ${
                                              cellIdx === 0
                                                ? 'font-semibold text-[#161433] whitespace-nowrap'
                                                : ''
                                            }`}
                                          >
                                            {cell}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sticky Support & Quick Links Column */}
            <aside className="lg:col-span-4 lg:sticky lg:top-8 space-y-5">
              <div className="rounded-2xl border border-[#d3d0ff] bg-[#161433] text-white p-6 sm:p-7 shadow-[0_14px_34px_rgba(22,20,51,0.14)]">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#c4c1ff]">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Doğrudan Uzman Desteği</span>
                </div>
                <h2 className="mt-3 font-display text-xl sm:text-2xl font-bold leading-snug text-white">
                  Aradığınız yanıtı bulamadınız mı?
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#e2e0ff]/85">
                  Çağrı merkezi kuyruğu olmadan Konya Selçuklu merkez ekibimizle doğrudan
                  görüşebilir, kurulum veya başvuru sorularınızı dakikalar içinde çözebilirsiniz.
                </p>

                <div className="mt-5 pt-5 border-t border-white/15 space-y-3 text-sm">
                  <a
                    href={COMPANY_INFO.phoneHref}
                    className="flex items-center gap-3 text-white hover:text-[#c4c1ff] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#a7a1ff] shrink-0" aria-hidden="true" />
                    <span className="font-mono font-semibold tabular-nums">
                      {COMPANY_INFO.phoneDisplay}
                    </span>
                  </a>
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    className="flex items-center gap-3 text-[#e2e0ff] hover:text-white transition-colors break-all"
                  >
                    <Mail className="w-4 h-4 text-[#a7a1ff] shrink-0" aria-hidden="true" />
                    <span>{COMPANY_INFO.email}</span>
                  </a>
                  <div className="flex items-start gap-3 text-xs text-[#c4c1ff]/90">
                    <Clock className="w-4 h-4 text-[#a7a1ff] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{COMPANY_INFO.workingHours}</span>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={onNavigateContact}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#6c63ff] hover:bg-[#564fcc] text-white text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>İletişim ve Başvuru Formu</span>
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateSupport}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-semibold transition-colors"
                  >
                    <span>Teknik Destek Sayfası</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[#d3d0ff] bg-[#f8f8ff] p-5 sm:p-6">
                <h3 className="font-display text-base font-bold text-[#161433]">
                  Hızlı Ürün Bağlantıları
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Güncel paket kapsamlarını ve sipariş detaylarını doğrudan ürün sayfalarımızdan
                  inceleyebilirsiniz.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {[
                    { id: 'e-imza', label: 'e-İmza' },
                    { id: 'e-fatura', label: 'e-Fatura' },
                    { id: 'mali-muhur', label: 'Mali Mühür' },
                    { id: 'kep', label: 'KEP' },
                  ].map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => onNavigateServices(product.id)}
                      className="inline-flex items-center justify-between px-3 py-2.5 rounded-lg bg-white border border-[#d3d0ff] text-xs sm:text-sm font-semibold text-[#161433] hover:border-[#564fcc] hover:text-[#564fcc] transition-colors"
                    >
                      <span>{product.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#6c63ff]" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
