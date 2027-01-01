import { ArrowLeft, ArrowRight, Check, Headphones, MessageCircle, Monitor, Phone } from 'lucide-react';
import { COMPANY_INFO, SERVICES } from '../data/tallsoftData';

interface TechnicalSupportPageProps {
  onBackHome: () => void;
  onNavigateServices: () => void;
  onRequestSupport: (packageName: string) => void;
}

const SUPPORT_STEPS = [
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
];

const SUPPORTED_PLATFORMS = [
  {
    title: 'Akıllı Kart ve Sürücüler',
    value: 'ArkSigner · Akis · Java · PDF İmza',
    note: 'Kart okuyucu tanımlama, PIN sıfırlama ve sertifika doğrulama',
  },
  {
    title: 'Resmi ve Kurumsal Portallar',
    value: 'UYAP · MERSİS · EKAP · GİB · e-Devlet',
    note: 'e-Reçete, KEP eşleştirme ve tarayıcı eklenti yapılandırması',
  },
  {
    title: 'İşletim Sistemleri',
    value: 'Windows 10 / 11 · macOS · Pardus',
    note: 'Güncelleme sonrası sürücü yenileme ve uyumluluk kontrolü',
  },
  {
    title: 'Kurumsal Yazılım & ERP',
    value: 'e-Fatura API · Özel İş Akışı',
    note: 'Çok şubeli işletmeler için veri entegrasyonu ve otomasyon',
  },
];

export function TechnicalSupportPage({
  onBackHome,
  onNavigateServices,
  onRequestSupport,
}: TechnicalSupportPageProps) {
  const supportService =
    SERVICES.find((service) => service.id === 'teknik-destek') ?? SERVICES[SERVICES.length - 1];

  return (
    <div className="bg-white">
      {/* Page Header & Hero */}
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
            <span className="text-slate-600">Teknik Destek</span>
          </nav>

          <div className="mt-6 sm:mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Narrative Column */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-[#564fcc] flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>{supportService.kicker}</span>
                  <span aria-hidden="true" className="text-[#a7a1ff]">
                    ·
                  </span>
                  <span className="font-mono tabular-nums text-slate-500">
                    {supportService.slaLabel}
                  </span>
                </p>

                <h1 className="mt-3 font-display text-[clamp(1.75rem,3.6vw,3.15rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#161433] text-balance">
                  {supportService.title}
                </h1>

                <p className="mt-4 text-[15px] sm:text-[17px] leading-[1.68] text-slate-600 max-w-[62ch]">
                  {supportService.detailDescription}
                </p>

                <div className="mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                  <button
                    type="button"
                    onClick={() => onRequestSupport(supportService.defaultPackageName)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-sm sm:text-[15px] font-medium text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Destek Talebi Oluştur</span>
                    <ArrowRight className="w-4 h-4 shrink-0 text-[#c4c1ff]" aria-hidden="true" />
                  </button>

                  <a
                    href={COMPANY_INFO.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] text-sm sm:text-[15px] font-medium text-white bg-[#201e4c] hover:bg-[#161433] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0 text-[#c4c1ff]" aria-hidden="true" />
                    <span>WhatsApp Destek Hattı</span>
                  </a>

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

            {/* Right Quick Remote Support Summary Card */}
            <div className="lg:col-span-5 flex">
              <div className="w-full bg-gradient-to-b from-[#564fcc] to-[#4c45b3] text-white border border-[#6c63ff]/50 rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5 text-xs font-medium text-[#e2e0ff]">
                    <Headphones className="w-4 h-4 shrink-0 text-[#d3d0ff]" aria-hidden="true" />
                    <span>Doğrudan Mühendis Desteği</span>
                  </div>
                  <h2 className="mt-3 font-display text-lg sm:text-xl font-bold leading-snug text-white">
                    {supportService.summary}
                  </h2>
                </div>

                <div className="mt-6 pt-5 border-t border-white/20 space-y-3">
                  <div className="flex items-start gap-2.5 text-sm text-[#f0efff]/95">
                    <Monitor className="w-4 h-4 text-[#d3d0ff] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>AnyDesk veya TeamViewer ile anlık güvenli uzaktan kurulum</span>
                  </div>
                  <p className="text-xs text-[#e2e0ff]/90">{COMPANY_INFO.workingHours}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Support Scope, Steps & Requirements */}
      <section className="py-12 sm:py-16 lg:py-20 bg-[#f0efff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-10 items-start">
          {/* Left: Highlights + Support Steps */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8">
            <div className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8">
              <p className="text-xs sm:text-sm font-medium text-[#564fcc]">
                Destek Kapsamı ve Avantajlar
              </p>
              <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
                Satış sonrasında da kesintisiz teknik destek.
              </h2>

              <ul className="mt-5 sm:mt-6 space-y-3.5">
                {supportService.highlights.map((item) => (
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

            <div className="bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8">
              <h2 className="font-display text-lg sm:text-xl font-bold tracking-[-0.015em] text-[#161433]">
                Teknik Kurulum ve Yazılım Destek Kapsamı
              </h2>

              <div className="mt-5 border-t border-b border-[#e2e0ff] divide-y divide-[#e2e0ff]">
                {SUPPORT_STEPS.map((row) => (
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

          {/* Right: Requirements & Direct Access Card */}
          <aside className="lg:col-span-5 bg-white border border-[#d3d0ff] rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#161433]">
              Uzaktan Destek İçin Gerekenler
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
              Teknik ekibimizin cihazınıza hızlıca bağlanabilmesi için temel adımlar
            </p>

            <ul className="mt-5 pt-5 border-t border-[#e2e0ff] space-y-3">
              {supportService.requirements.map((req) => (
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
              <p className="text-xs font-semibold text-[#161433]">Destek ve Kurulum Notu</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {supportService.deliveryNote}
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-[#e2e0ff] space-y-3">
              <button
                type="button"
                onClick={() => onRequestSupport(supportService.defaultPackageName)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] text-sm font-medium text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap"
              >
                <span>İletişim ve Destek Sayfası</span>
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

      {/* Supported Systems & Software Band */}
      <section className="bg-[#161433] text-white py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#b6b1ff] tracking-[0.01em]">
                Desteklenen Altyapı ve Yazılımlar
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-white">
                Kullandığınız tüm e-dönüşüm ve kamu sistemlerinde yanınızdayız.
              </h2>
            </div>
            <button
              type="button"
              onClick={onNavigateServices}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#c4c1ff] hover:text-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>Ürünler Sayfasına Git</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 sm:mt-10 pt-7 sm:pt-8 border-t border-[#2b2866] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {SUPPORTED_PLATFORMS.map((item) => (
              <div key={item.title}>
                <p className="text-xs font-medium text-[#b6b1ff]">{item.title}</p>
                <p className="mt-2 font-display text-base font-semibold text-white">{item.value}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#d3d0ff] tracking-[0.01em]">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
