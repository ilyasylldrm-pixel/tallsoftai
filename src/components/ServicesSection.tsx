import { ArrowUpRight, Check } from 'lucide-react';
import { SERVICES } from '../data/tallsoftData';
import { ResilientImage } from './ResilientImage';

interface ServicesSectionProps {
  onOpenServicesPage: (serviceId?: string) => void;
}

export function ServicesSection({ onOpenServicesPage }: ServicesSectionProps) {
  const eimza = SERVICES.find((s) => s.id === 'e-imza') ?? SERVICES[0];
  const efatura = SERVICES.find((s) => s.id === 'e-fatura') ?? SERVICES[1];
  const maliMuhur = SERVICES.find((s) => s.id === 'mali-muhur') ?? SERVICES[2];
  const kep = SERVICES.find((s) => s.id === 'kep') ?? SERVICES[3];

  return (
    <section
      id="hizmetler"
      aria-label="Ürün ve Çözümlerimiz"
      className="py-12 sm:py-16 lg:py-24 bg-[#f0efff]"
    >
      <div className="w-full px-3 sm:px-6 lg:px-8">
        {/* Asymmetric Bento Grid */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Card 01: E-İmza (6-col split with full-height photo panel) */}
          <article className="lg:col-span-6 bg-gradient-to-b from-[#564fcc] to-[#4c45b3] text-white border border-[#6c63ff]/50 rounded-2xl overflow-hidden flex flex-col justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-12 h-full">
              <div className="sm:col-span-6 p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#e2e0ff] tracking-wide">{eimza.kicker}</p>
                  <h3 className="mt-2.5 sm:mt-3 font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                    01. {eimza.title}
                  </h3>
                  <p className="mt-2.5 sm:mt-3 text-sm sm:text-[15px] leading-relaxed text-[#f0efff]/90">
                    {eimza.summary}
                  </p>
                  <ul className="mt-4 sm:mt-5 space-y-2.5 border-t border-white/20 pt-4 sm:pt-5">
                    {eimza.highlights.slice(0, 3).map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-white/95">
                        <Check
                          className="w-4 h-4 text-[#d3d0ff] mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-5 border-t border-white/20 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenServicesPage('e-imza')}
                    className="px-3.5 py-2 min-h-[42px] text-[13px] font-medium text-[#161433] bg-white hover:bg-[#f0efff] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Başvuru Başlat
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenServicesPage('e-imza')}
                    className="inline-flex items-center gap-1 min-h-[42px] text-[13px] font-medium text-[#e2e0ff] hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Detaylar</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="relative sm:col-span-6 bg-gradient-to-b from-[#d3d0ff]/75 via-[#f0efff]/75 to-white border-t sm:border-t-0 sm:border-l border-white/25 aspect-[4/3] sm:aspect-auto sm:min-h-[280px] flex items-center justify-center overflow-hidden p-2 sm:p-3">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#6c63ff]/20 via-[#a7a1ff]/10 to-transparent"
                />
                <ResilientImage
                  src="/assets/aistudio/1_ef404491_ef404491.png"
                  alt="Elinde ARKSIGNER USB e-İmza cihazı ve ARK İMZA ekranı açık dizüstü bilgisayar tutan uzman"
                  fallbackTitle="e-İmza Akıllı Kart Okuyucu"
                  className="relative z-10 w-full sm:w-[109%] max-w-none sm:translate-x-[3.5%] max-h-[290px] sm:max-h-[330px] object-contain object-center"
                />
              </div>
            </div>
          </article>

          {/* Card 03: Mali Mühür (6-col split with matching full-height photo panel) */}
          <article className="lg:col-span-6 bg-gradient-to-b from-[#564fcc] to-[#4c45b3] text-white border border-[#6c63ff]/50 rounded-2xl overflow-hidden flex flex-col justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-12 h-full">
              <div className="sm:col-span-6 p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#e2e0ff] tracking-wide">
                    {maliMuhur.kicker}
                  </p>
                  <h3 className="mt-2.5 sm:mt-3 font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                    02. {maliMuhur.title}
                  </h3>
                  <p className="mt-2.5 sm:mt-3 text-sm sm:text-[15px] leading-relaxed text-[#f0efff]/90">
                    {maliMuhur.summary}
                  </p>

                  <ul className="mt-4 sm:mt-5 space-y-2.5 border-t border-white/20 pt-4 sm:pt-5">
                    {maliMuhur.highlights.slice(0, 3).map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-white/95">
                        <Check
                          className="w-4 h-4 text-[#d3d0ff] mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-5 border-t border-white/20 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenServicesPage('mali-muhur')}
                    className="px-3.5 py-2 min-h-[42px] text-[13px] font-medium text-[#161433] bg-white hover:bg-[#f0efff] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Başvuru Başlat
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenServicesPage('mali-muhur')}
                    className="inline-flex items-center gap-1 min-h-[42px] text-[13px] font-medium text-[#e2e0ff] hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Süreç Detayı</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="relative sm:col-span-6 bg-gradient-to-b from-[#d3d0ff]/75 via-[#f0efff]/75 to-white border-t sm:border-t-0 sm:border-l border-white/25 aspect-[4/3] sm:aspect-auto sm:min-h-[280px] flex items-center justify-center overflow-hidden p-4 sm:p-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#6c63ff]/20 via-[#a7a1ff]/10 to-transparent"
                />
                <ResilientImage
                  src="/assets/aistudio/1_b5565419_b5565419.jpeg"
                  alt="Ofis ortamında TÜBİTAK BİLGEM Kamu SM Mali Mühür USB cihazını gösteren uzman"
                  fallbackTitle="Mali Mühür USB Cihazı"
                  className="relative z-10 w-[405px] max-w-full h-[317px] object-contain object-center rounded-xl"
                />
              </div>
            </div>
          </article>

          {/* Card 03: E-Fatura & E-Arşiv — 6-col split matching e-İmza & Mali Mühür */}
          <article className="lg:col-span-6 bg-gradient-to-b from-[#564fcc] to-[#4c45b3] text-white border border-[#6c63ff]/50 rounded-2xl overflow-hidden flex flex-col justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-12 h-full">
              <div className="sm:col-span-6 p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#e2e0ff] tracking-wide">
                    {efatura.kicker}
                  </p>
                  <h3 className="mt-2.5 sm:mt-3 font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                    03. {efatura.title}
                  </h3>
                  <p className="mt-2.5 sm:mt-3 text-sm sm:text-[15px] leading-relaxed text-[#f0efff]/90">
                    {efatura.summary}
                  </p>

                  <ul className="mt-4 sm:mt-5 space-y-2.5 border-t border-white/20 pt-4 sm:pt-5">
                    {efatura.highlights.slice(0, 3).map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-white/95">
                        <Check
                          className="w-4 h-4 text-[#d3d0ff] mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-5 border-t border-white/20 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenServicesPage('e-fatura')}
                    className="px-3.5 py-2 min-h-[42px] text-[13px] font-medium text-[#161433] bg-white hover:bg-[#f0efff] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Başvuru Başlat
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenServicesPage('e-fatura')}
                    className="inline-flex items-center gap-1 min-h-[42px] text-[13px] font-medium text-[#e2e0ff] hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Geçiş Detayı</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="relative sm:col-span-6 bg-gradient-to-b from-[#d3d0ff]/75 via-[#f0efff]/75 to-white border-t sm:border-t-0 sm:border-l border-white/25 aspect-[4/3] sm:aspect-auto sm:min-h-[280px] flex items-center justify-center overflow-hidden p-5 sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#6c63ff]/20 via-[#a7a1ff]/10 to-transparent"
                />
                <ResilientImage
                  src={efatura.image || ''}
                  alt={efatura.imageAlt || efatura.title}
                  fallbackTitle="TALLSOFT e-BELGE"
                  className="relative z-10 w-full max-h-[210px] sm:max-h-[235px] object-contain object-center"
                />
              </div>
            </div>
          </article>

          {/* Card 04: KEP (Kayıtlı Elektronik Posta) — 6-col split matching e-İmza */}
          <article className="lg:col-span-6 bg-gradient-to-b from-[#564fcc] to-[#4c45b3] text-white border border-[#6c63ff]/50 rounded-2xl overflow-hidden flex flex-col justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-12 h-full">
              <div className="sm:col-span-6 p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#e2e0ff] tracking-wide">{kep.kicker}</p>
                  <h3 className="mt-2.5 sm:mt-3 font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                    04. {kep.title}
                  </h3>
                  <p className="mt-2.5 sm:mt-3 text-sm sm:text-[15px] leading-relaxed text-[#f0efff]/90">
                    {kep.summary}
                  </p>

                  <ul className="mt-4 sm:mt-5 space-y-2.5 border-t border-white/20 pt-4 sm:pt-5">
                    {kep.highlights.slice(0, 3).map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-white/95">
                        <Check
                          className="w-4 h-4 text-[#d3d0ff] mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-5 border-t border-white/20 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenServicesPage('kep')}
                    className="px-3.5 py-2 min-h-[42px] text-[13px] font-medium text-[#161433] bg-white hover:bg-[#f0efff] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Başvuru Başlat
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenServicesPage('kep')}
                    className="inline-flex items-center gap-1 min-h-[42px] text-[13px] font-medium text-[#e2e0ff] hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>KEP Detayı</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="relative sm:col-span-6 bg-gradient-to-b from-[#d3d0ff]/75 via-[#f0efff]/75 to-white border-t sm:border-t-0 sm:border-l border-white/25 aspect-[4/3] sm:aspect-auto sm:min-h-[280px] flex items-center justify-center overflow-hidden p-5 sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#6c63ff]/20 via-[#a7a1ff]/10 to-transparent"
                />
                <ResilientImage
                  src={kep.image || ''}
                  alt={kep.imageAlt || kep.title}
                  fallbackTitle="Kayıtlı Elektronik Posta (KEP)"
                  className="relative z-10 w-full max-h-[210px] sm:max-h-[235px] object-contain object-center"
                />
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
