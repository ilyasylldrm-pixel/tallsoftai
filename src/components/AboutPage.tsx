import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Expand,
  MapPin,
  ShieldCheck,
  Users,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { COMPANY_INFO, HERO_METRICS, TALLSOFT_ASSETS } from '../data/tallsoftData';
import { ResilientImage } from './ResilientImage';

interface AboutPageProps {
  onBackHome: () => void;
  onNavigateServices: () => void;
  onNavigateContact: () => void;
}

const CORE_PRINCIPLES = [
  {
    number: '01.',
    icon: Zap,
    title: 'Hızlı Teslimat ve Aktivasyon',
    description:
      'Konya Selçuklu merkez ofisimizde 15 dakikada elden e-İmza teslimatı yaparken, 81 ildeki müşterilerimize aynı gün kargo ve uzaktan aktivasyon sağlıyoruz.',
  },
  {
    number: '02.',
    icon: ShieldCheck,
    title: 'Tam Yasal ve Teknik Uyum',
    description:
      '5070 sayılı Elektronik İmza Kanunu ve Gelir İdaresi Başkanlığı mevzuatlarına uygun, BTK onaylı Arkİmza ve GİB uyumlu e-Fatura altyapıları sunuyoruz.',
  },
  {
    number: '03.',
    icon: Users,
    title: 'Satış Sonrası Doğrudan Uzman',
    description:
      'Çağrı merkezi kuyrukları olmadan doğrudan teknik mühendis ekibimizle Java, sürücü, UYAP, MERSİS ve PDF imzalama kurulumlarında yanınızdayız.',
  },
];

const CERTIFICATES_PDF_URL = '/assets/aistudio/ABDURRAHMAN_S_I_MS_EK_-_TALL_SOFT_f405034c.pdf';

const ISO_CERTIFICATES = [
  {
    id: 'iso-27001',
    code: 'ISO 27001:2022',
    title: 'Bilgi Güvenliği Yönetim Sistemi',
    subtitle: 'Information Security Management System',
    certificateNo: '102033903',
    validity: '20.07.2026 – 20.07.2027',
    src: '/assets/aistudio/sertifika-iso-27001.png',
    alt: 'ABDURRAHMAN ŞİMŞEK - TALL SOFT ISO 27001:2022 Bilgi Güvenliği Yönetim Sistemi Sertifikası',
  },
  {
    id: 'iso-10002',
    code: 'ISO 10002:2018',
    title: 'Müşteri Memnuniyeti Yönetim Sistemi',
    subtitle: 'Customer Satisfaction Management System',
    certificateNo: '102033905',
    validity: '20.07.2026 – 20.07.2027',
    src: '/assets/aistudio/sertifika-iso-10002.png',
    alt: 'ABDURRAHMAN ŞİMŞEK - TALL SOFT ISO 10002:2018 Müşteri Memnuniyeti Yönetim Sistemi Sertifikası',
  },
  {
    id: 'iso-22301',
    code: 'ISO 22301:2019',
    title: 'Toplumsal Güvenlik ve İş Sürekliliği',
    subtitle: 'Social Security and Business Continuity Management System',
    certificateNo: '102033904',
    validity: '20.07.2026 – 20.07.2027',
    src: '/assets/aistudio/sertifika-iso-22301.png',
    alt: 'ABDURRAHMAN ŞİMŞEK - TALL SOFT ISO 22301:2019 Toplumsal Güvenlik ve İş Sürekliliği Yönetim Sistemi Sertifikası',
  },
] as const;

export function AboutPage({ onBackHome }: AboutPageProps) {
  const [activeCertIndex, setActiveCertIndex] = useState<number | null>(null);
  const [isCertZoomed, setIsCertZoomed] = useState(false);

  const activeCertificate =
    activeCertIndex !== null ? ISO_CERTIFICATES[activeCertIndex] ?? null : null;

  useEffect(() => {
    if (activeCertIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveCertIndex(null);
        setIsCertZoomed(false);
      } else if (event.key === 'ArrowLeft') {
        setIsCertZoomed(false);
        setActiveCertIndex((prev) =>
          prev === null ? null : prev === 0 ? ISO_CERTIFICATES.length - 1 : prev - 1,
        );
      } else if (event.key === 'ArrowRight') {
        setIsCertZoomed(false);
        setActiveCertIndex((prev) =>
          prev === null ? null : (prev + 1) % ISO_CERTIFICATES.length,
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeCertIndex]);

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
            <span className="text-slate-600">Hakkımızda</span>
          </div>

          <div className="mt-5 sm:mt-6 max-w-3xl">
            <p className="text-sm font-medium text-[#564fcc]">
              TALLSOFT · Kurumsal Profil · 2017’den Beri
            </p>
            <h1 className="mt-2.5 sm:mt-3 font-display text-[clamp(1.75rem,3.6vw,3.15rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#161433] text-balance">
              Konya’da yerel güven, Türkiye genelinde hızlı dijital hizmet.
            </h1>
            <p className="mt-3.5 sm:mt-4 text-[15px] sm:text-[17px] leading-[1.68] text-slate-600">
              2017 yılından bu yana işletmelerin ve profesyonellerin e-İmza, e-Fatura, Mali Mühür
              ve kurumsal yazılım süreçlerini karmaşık teknik detaylara takılmadan tamamlamaları
              için uçtan uca çözüm ortaklığı sunuyoruz.
            </p>
          </div>

          {/* 4-Column Quantitative Proof Strip */}
          <div className="mt-8 sm:mt-10 pt-7 sm:pt-8 border-t border-[#e2e0ff] grid grid-cols-2 lg:grid-cols-4 gap-y-6 sm:gap-y-8 gap-x-4 sm:gap-x-6 lg:gap-x-10">
            {HERO_METRICS.map((metric) => (
              <div key={metric.label} className="flex flex-col">
                <span className="font-mono tabular-nums text-xl sm:text-3xl font-medium tracking-tight text-[#4c45b3]">
                  {metric.value}
                </span>
                <span className="mt-1.5 sm:mt-2 text-xs sm:text-sm font-semibold text-[#161433]">
                  {metric.label}
                </span>
                <span className="mt-1 text-xs sm:text-[13px] leading-relaxed text-slate-500">
                  {metric.detail}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Corporate Story & Office Showcase */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex">
              <div className="w-full overflow-hidden rounded-2xl border border-[#d3d0ff] bg-[#e2e0ff] aspect-[4/3] lg:aspect-auto lg:min-h-[400px]">
                <ResilientImage
                  src={TALLSOFT_ASSETS.aboutOffice}
                  alt="TALLSOFT Konya Selçuklu kurumsal danışmanlık ve yazılım ekibi"
                  fallbackTitle="TALLSOFT Konya Ofisi"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between py-1">
              <div>
                <p className="text-sm font-medium text-[#564fcc]">Biz Kimiz?</p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433]">
                  Sadece sertifika teslim etmiyoruz; kurulumdan yenilemeye her adımda yanınızdayız.
                </h2>
                <p className="mt-4 sm:mt-5 text-[15px] sm:text-base leading-[1.7] text-slate-600">
                  2017 yılında Konya’da kurulan TALLSOFT, işletmelerin ve profesyonellerin
                  elektronik imza, e-Fatura, e-Arşiv ve Mali Mühür geçişlerini karmaşık teknik
                  detaylara takılmadan tamamlaması için çalışır. BTK onaylı ESHS (Arkİmza) yetkili
                  satıcısı olarak yalnızca sertifika teslim etmekle kalmıyor, kurulumdan yenilemeye
                  kadar doğrudan ulaşabileceğiniz kalıcı bir çözüm ortağı sunuyoruz.
                </p>
                <p className="mt-3.5 sm:mt-4 text-[15px] sm:text-base leading-[1.7] text-slate-600">
                  Selçuklu’daki ofisimizde yüz yüze teslimat yaparken, Türkiye’nin dört bir
                  yanındaki müşterilerimize aynı gün kargo ve anlık uzaktan bağlantı desteğiyle aynı
                  hizmet standardını ulaştırıyoruz.
                </p>
              </div>

              <div className="mt-7 sm:mt-8 pt-6 border-t border-[#e2e0ff] grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#564fcc] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-[#161433]">Merkez Ofis</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {COMPANY_INFO.addressLine1} {COMPANY_INFO.addressLine2},{' '}
                      {COMPANY_INFO.districtCity}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#564fcc] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-[#161433]">Çalışma Saatleri</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {COMPANY_INFO.workingHours}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Randevusuz elden teslim ve hızlı kurulum
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ISO Quality & Security Certificates (Directly Below Biz Kimiz) */}
          <div className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-[#e2e0ff]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-[#564fcc]">
                  Kalite, Güvenlik ve İş Sürekliliği Belgelerimiz
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433]">
                  Uluslararası ISO Sertifikalarımız
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-600">
                  Her belgeyi ayrı ayrı incelemek için üzerine tıklayarak büyütebilirsiniz.
                </p>
              </div>

              <a
                href={CERTIFICATES_PDF_URL}
                download="ABDURRAHMAN_SIMSEK_TALL_SOFT_ISO_Sertifikalari.pdf"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#f0efff] hover:bg-[#e2e0ff] border border-[#c4c1ff] text-xs sm:text-sm font-semibold text-[#4c45b3] transition-colors whitespace-nowrap self-start sm:self-auto shrink-0"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Tüm Belgeleri PDF İndir</span>
              </a>
            </div>

            <div className="mt-7 sm:mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7">
              {ISO_CERTIFICATES.map((cert, idx) => (
                <figure
                  key={cert.id}
                  className="group bg-white border border-[#d3d0ff] hover:border-[#6c63ff] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCertIndex(idx);
                      setIsCertZoomed(false);
                    }}
                    aria-label={`${cert.code} ${cert.title} sertifikasını büyüt`}
                    className="relative w-full aspect-[1/1.414] bg-[#f8f7ff] p-3 sm:p-4 overflow-hidden text-left"
                  >
                    <ResilientImage
                      src={cert.src}
                      alt={cert.alt}
                      fallbackTitle={`${cert.code} — ${cert.title}`}
                      className="w-full h-full object-contain rounded-lg border border-[#e2e0ff] bg-white shadow-xs group-hover:scale-[1.02] transition-transform duration-300"
                    />
                    <span className="absolute bottom-5 right-5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#161433]/85 text-white text-xs font-semibold shadow-md opacity-95 group-hover:bg-[#564fcc] transition-colors">
                      <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Büyüt</span>
                    </span>
                  </button>

                  <figcaption className="px-5 py-4 border-t border-[#e2e0ff] bg-[#f8f7ff]/70 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#564fcc]">
                        {cert.code} · No: {cert.certificateNo}
                      </p>
                      <h3 className="mt-1 font-display text-base font-bold text-[#161433]">
                        {cert.title}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500">Geçerlilik: {cert.validity}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          {/* Core Working Principles */}
          <div className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-[#e2e0ff]">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#564fcc]">Çalışma İlkelerimiz</p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#161433]">
                Kurumsal e-dönüşümde neden TALLSOFT?
              </h2>
            </div>

            <div className="mt-7 sm:mt-8 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              {CORE_PRINCIPLES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.number}
                    className="bg-[#f0efff]/60 border border-[#d3d0ff] rounded-2xl p-6 sm:p-7"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono tabular-nums text-xs font-semibold text-[#564fcc]">
                        {item.number}
                      </span>
                      <Icon className="w-4 h-4 text-[#564fcc] shrink-0" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-[#161433]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Certificate Zoom Lightbox */}
      {activeCertificate && activeCertIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeCertificate.code} ${activeCertificate.title}`}
          onClick={() => {
            setActiveCertIndex(null);
            setIsCertZoomed(false);
          }}
          className="fixed inset-0 z-50 bg-[#0b0a19]/90 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[94dvh] bg-white rounded-2xl border border-[#363280] overflow-hidden shadow-2xl flex flex-col"
          >
            {/* Top Bar */}
            <div className="px-4 sm:px-5 py-3.5 border-b border-[#e2e0ff] bg-white flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <p className="font-display text-sm sm:text-base font-bold text-[#161433] truncate">
                  {activeCertificate.code} — {activeCertificate.title}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  Sertifika No: {activeCertificate.certificateNo} · Geçerlilik:{' '}
                  {activeCertificate.validity}
                </p>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsCertZoomed((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-[#d3d0ff] bg-[#f0efff]/70 hover:bg-[#e2e0ff] text-xs font-semibold text-[#4c45b3] transition-colors"
                >
                  {isCertZoomed ? (
                    <>
                      <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Sığdır</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Yakınlaştır</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveCertIndex(null);
                    setIsCertZoomed(false);
                  }}
                  aria-label="Sertifika önizlemesini kapat"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#d3d0ff] text-[#161433] hover:bg-[#f0efff] transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Certificate Image Canvas */}
            <div className="relative flex-1 overflow-auto bg-[#f0efff]/60 p-4 sm:p-6 flex items-start justify-center">
              <img
                src={activeCertificate.src}
                alt={activeCertificate.alt}
                onClick={() => setIsCertZoomed((prev) => !prev)}
                className={`bg-white rounded-lg border border-[#d3d0ff] shadow-lg transition-all duration-200 ${
                  isCertZoomed
                    ? 'w-[155%] max-w-none cursor-zoom-out'
                    : 'max-h-[72dvh] w-auto object-contain cursor-zoom-in'
                }`}
              />
            </div>

            {/* Bottom Navigation Strip */}
            <div className="px-4 sm:px-5 py-3 border-t border-[#e2e0ff] bg-white flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCertZoomed(false);
                    setActiveCertIndex((prev) =>
                      prev === null ? 0 : prev === 0 ? ISO_CERTIFICATES.length - 1 : prev - 1,
                    );
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-lg border border-[#d3d0ff] hover:bg-[#f0efff] text-xs font-semibold text-[#161433] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Önceki</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsCertZoomed(false);
                    setActiveCertIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % ISO_CERTIFICATES.length,
                    );
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-lg border border-[#d3d0ff] hover:bg-[#f0efff] text-xs font-semibold text-[#161433] transition-colors"
                >
                  <span>Sonraki</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <span className="font-mono tabular-nums text-xs font-semibold text-[#564fcc]">
                Sayfa 0{activeCertIndex + 1} / 0{ISO_CERTIFICATES.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
