import { ArrowLeft, ArrowRight, Check, MapPin, Phone, Truck } from 'lucide-react';
import { COMPANY_INFO, PROCESS_STEPS } from '../data/tallsoftData';

interface ProcessPageProps {
  onBackHome: () => void;
  onNavigateServices: () => void;
  onNavigateContact: () => void;
}

const DELIVERY_MODES = [
  {
    id: 'konya-ofis',
    kicker: 'Konya Selçuklu Merkez Ofis',
    title: '15 Dakikada Elden Teslim ve Anında Kurulum',
    duration: '15 Dk',
    icon: MapPin,
    summary:
      'Hazım Uluşahin İş Merkezi’ndeki ofisimize kimliğinizle gelerek başvurunuzu yerinde tamamlayabilir, cihazınızı bilgisayarınızda veya ofisimizde test ederek hemen teslim alabilirsiniz.',
    points: [
      'Randevu beklemeden mesai saatleri içinde hızlı işlem',
      'e-Devlet kimlik doğrulama adımında birebir rehberlik',
      'USB token teslimi ve PIN tanımlama işlemlerinin anında tamamlanması',
      'İsteğe bağlı dizüstü bilgisayarınızda yerinde sürücü ve UYAP testi',
    ],
  },
  {
    id: 'turkiye-kargo',
    kicker: '81 İl · Türkiye Geneli',
    title: 'Aynı Gün Kargo ve Ücretsiz Uzaktan Kurulum',
    duration: 'Aynı Gün',
    icon: Truck,
    summary:
      'Konya dışındaki tüm il ve ilçelerden telefon veya WhatsApp üzerinden başvurunuzu başlatın; e-Devlet onayınız sonrası cihazınızı aynı iş günü sigortalı kargo ile adresinize gönderelim.',
    points: [
      'Kağıt evrak veya noter onayı gerektirmeyen dijital başvuru akışı',
      'Aynı iş günü kargo çıkışı ve kargo takip paylaşımı',
      'Teslimat sonrası AnyDesk veya TeamViewer ile ücretsiz uzaktan kurulum',
      'Windows, macOS, Java, UYAP, MERSİS ve PDF imzalama testi dahil',
    ],
  },
] as const;

const REQUIRED_DOCS = [
  {
    id: 'bireysel',
    title: 'Bireysel Kullanıcılar ve Şahıs Firmaları',
    subtitle: 'e-İmza yeni başvuru, yenileme ve şahıs e-Fatura geçişi',
    items: [
      'Geçerli T.C. Kimlik Kartı veya nüfus cüzdanı bilgileri',
      'Aktif e-Devlet şifresi (hızlı dijital kimlik onayı için)',
      'Kişiye ait aktif cep telefonu numarası ve e-posta adresi',
      'e-Fatura geçişi için güncel vergi levhası bilgileri',
    ],
  },
  {
    id: 'kurumsal',
    title: 'Limited ve Anonim Şirketler',
    subtitle: 'Mali Mühür, KEP, kurumsal e-Fatura ve toplu e-İmza süreçleri',
    items: [
      'Şirket vergi kimlik numarası ve ticaret sicil bilgileri',
      'Yetkili kişiye ait kimlik bilgileri ve imza sirküleri',
      'Şirket unvanı, MERSİS numarası ve resmi tebligat adresi',
      'e-Dönüşüm entegrasyonu için mevcut muhasebe / ERP bilgisi',
    ],
  },
] as const;

export function ProcessPage({
  onBackHome,
  onNavigateServices,
  onNavigateContact,
}: ProcessPageProps) {
  return (
    <div className="bg-white">
      {/* Page Header & Breadcrumb */}
      <section className="border-b border-[#e2e0ff] bg-gradient-to-b from-[#f0efff]/70 via-[#f0efff]/35 to-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 pb-10 sm:pt-8 sm:pb-12 lg:pt-10 lg:pb-16">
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
            <span className="text-slate-600">Süreç</span>
          </div>

          <div className="mt-5 sm:mt-6 max-w-3xl">
            <p className="text-sm font-medium text-[#564fcc]">
              TALLSOFT · Nasıl Çalışıyoruz
            </p>
            <h1 className="mt-2.5 sm:mt-3 font-display text-[clamp(1.75rem,3.6vw,3.15rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#161433] text-balance">
              Dört adımda bürokrasi olmadan kurulum.
            </h1>
            <p className="mt-3.5 sm:mt-4 text-[15px] sm:text-[17px] leading-[1.68] text-slate-600">
              e-Devlet destekli dijital onay ve doğrudan uzman kurulumuyla günlerce beklemeden
              e-İmza, e-Fatura, KEP ve Mali Mühür işlemlerinize başlayın.
            </p>
          </div>

          {/* 4-Step Duration Summary Bar */}
          <div className="mt-8 sm:mt-10 pt-7 sm:pt-8 border-t border-[#e2e0ff] grid grid-cols-2 lg:grid-cols-4 gap-y-6 sm:gap-y-8 gap-x-4 sm:gap-x-6 lg:gap-x-10">
            {PROCESS_STEPS.map((step) => (
              <div key={step.number} className="flex flex-col">
                <span className="font-mono tabular-nums text-xl sm:text-2xl font-medium tracking-tight text-[#4c45b3]">
                  {step.duration}
                </span>
                <span className="mt-1.5 text-xs sm:text-sm font-semibold text-[#161433]">
                  {step.number} {step.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core "Nasıl Çalışıyoruz" 4-Step Activation Section */}
      <section className="bg-[#161433] text-white py-12 sm:py-16 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#b6b1ff] tracking-[0.01em]">
              Nasıl Çalışıyoruz
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.02em] text-white text-balance">
              Başvurudan ilk imzalı belgeye kadar adım adım süreç.
            </h2>
            <p className="mt-3 sm:mt-4 text-[15px] sm:text-base leading-relaxed text-[#e2e0ff]/80 tracking-[0.01em]">
              Tüm aşamalarda doğrudan teknik uzmanlarımızla ilerler, karmaşık yazılım ve sürücü
              detaylarıyla vakit kaybetmezsiniz.
            </p>
          </div>

          <ol className="mt-9 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 border-t border-[#2b2866] pt-8 sm:pt-10">
            {PROCESS_STEPS.map((step) => (
              <li
                key={step.number}
                className="bg-[#201e4c]/75 border border-[#363280] rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3 pb-3.5 sm:pb-4 border-b border-[#363280]">
                    <span className="font-mono tabular-nums text-lg font-medium text-[#a7a1ff]">
                      {step.number}
                    </span>
                    <span className="font-mono tabular-nums text-xs text-[#d3d0ff]">
                      {step.duration}
                    </span>
                  </div>
                  <h3 className="mt-4 sm:mt-5 font-display text-base sm:text-lg font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#e2e0ff]/85 tracking-[0.01em]">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Delivery Channels: Konya Office vs 81 Provinces */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#564fcc]">Teslimat ve Kurulum Seçenekleri</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433] text-balance">
              Konya ofisimizden elden teslim veya 81 ile aynı gün gönderim.
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
              Bulunduğunuz şehre göre size en hızlı yöntemi seçin; her iki seçenekte de kurulum ve
              ilk test teknik ekibimiz tarafından ücretsiz tamamlanır.
            </p>
          </div>

          <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {DELIVERY_MODES.map((mode) => {
              const Icon = mode.icon;
              return (
                <article
                  key={mode.id}
                  className="bg-[#f0efff]/55 border border-[#d3d0ff] rounded-2xl p-6 sm:p-8 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#d3d0ff]">
                      <div className="flex items-center gap-2.5 text-sm font-medium text-[#564fcc]">
                        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{mode.kicker}</span>
                      </div>
                      <span className="font-mono tabular-nums text-xs font-semibold text-[#161433]">
                        {mode.duration}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-xl sm:text-2xl font-bold tracking-[-0.015em] text-[#161433]">
                      {mode.title}
                    </h3>
                    <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-slate-600">
                      {mode.summary}
                    </p>

                    <ul className="mt-5 sm:mt-6 space-y-2.5">
                      {mode.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm text-slate-700"
                        >
                          <Check
                            className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Required Information Checklist */}
          <div className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-[#e2e0ff]">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#564fcc]">Başvuru Hazırlığı</p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433]">
                Başlarken hazır bulundurmanız gereken bilgiler.
              </h2>
            </div>

            <div className="mt-7 sm:mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
              {REQUIRED_DOCS.map((group) => (
                <div
                  key={group.id}
                  className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-7"
                >
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
                    {group.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-slate-500">{group.subtitle}</p>

                  <ul className="mt-5 pt-5 border-t border-[#e2e0ff] space-y-3">
                    {group.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <span
                          className="font-mono text-xs text-[#564fcc] mt-0.5 shrink-0"
                          aria-hidden="true"
                        >
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Action CTA */}
      <section className="py-12 sm:py-14 bg-[#f0efff] border-t border-[#e2e0ff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433]">
              Başvuru sürecinizi dakikalar içinde başlatın.
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Uzman ekibimiz telefon, WhatsApp veya Konya merkez ofisimiz üzerinden işleminizi
              aynı gün tamamlasın.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onNavigateContact}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-sm font-medium text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>İletişim ve Konum Bilgileri</span>
              <ArrowRight className="w-4 h-4 shrink-0 text-[#c4c1ff]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onNavigateServices}
              className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3.5 min-h-[48px] text-sm font-medium text-[#161433] bg-white border border-[#c4c1ff] hover:border-[#6c63ff] hover:text-[#564fcc] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Ürünleri İncele
            </button>

            <a
              href={COMPANY_INFO.phoneHref}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] text-sm font-medium text-[#161433] bg-white border border-[#c4c1ff] hover:border-[#6c63ff] rounded-lg transition-colors whitespace-nowrap shrink-0"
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
