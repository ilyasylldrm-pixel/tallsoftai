import { ArrowRight, Phone } from 'lucide-react';
import { COMPANY_INFO, HERO_METRICS, TALLSOFT_ASSETS } from '../data/tallsoftData';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onPrimaryAction: () => void;
  onExploreServices: () => void;
}

export function HeroSection({ onPrimaryAction, onExploreServices }: HeroSectionProps) {
  return (
    <section id="ust" className="bg-white border-b border-[#e2e0ff]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 pb-12 sm:pt-8 sm:pb-14 lg:pt-10 lg:pb-20">
        {/* Asymmetric 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-stretch">
          {/* Left Narrative Column */}
          <div className="lg:col-span-6 flex flex-col justify-between py-1">
            <div>
              <p className="text-xs sm:text-sm font-medium text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-[#564fcc] font-semibold">Konya Merkezli</span>
                <span aria-hidden="true">·</span>
                <span>2017’den Beri E-Dönüşüm</span>
                <span aria-hidden="true">·</span>
                <span>BTK Onaylı ESHS Yetkili Satıcısı</span>
              </p>

              <h1 className="mt-4 sm:mt-5 font-display text-[clamp(1.85rem,4.5vw,3.5rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#161433]">
                Kurumsal e-dönüşüm süreçlerinizde hızlı ve güvenli altyapı.
              </h1>

              <p className="mt-4 sm:mt-6 text-[15px] sm:text-[17px] leading-[1.65] text-slate-600 max-w-[58ch]">
                TALLSOFT olarak 5070 sayılı kanuna uygun e-İmza (Arkİmza), GİB uyumlu e-Fatura,
                Mali Mühür ve kurumsal teknik destek hizmetlerini tek merkezden sunuyoruz. Başvuru,
                teslimat ve uzaktan kurulum süreçlerinizi dakikalar içinde sonuçlandırıyoruz.
              </p>

              <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={onPrimaryAction}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-sm sm:text-[15px] font-medium text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <span>E-İmza Başvurusu Yap</span>
                  <ArrowRight className="w-4 h-4 shrink-0 text-[#c4c1ff]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onExploreServices}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3.5 min-h-[48px] text-sm sm:text-[15px] font-medium text-[#161433] hover:text-[#564fcc] border border-[#c4c1ff] hover:border-[#6c63ff] hover:bg-[#f0efff] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  Ürünleri İncele
                </button>
              </div>
            </div>

            <div className="mt-8 sm:mt-10 pt-5 sm:pt-6 border-t border-[#e2e0ff] flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-slate-600">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <Phone className="w-4 h-4 text-[#564fcc] shrink-0" aria-hidden="true" />
                <span>Doğrudan Destek Hattı:</span>
                <a
                  href={COMPANY_INFO.phoneHref}
                  className="font-mono tabular-nums font-medium text-[#161433] hover:text-[#564fcc] transition-colors whitespace-nowrap"
                >
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </div>
              <span className="text-xs text-slate-500">
                Selçuklu / Konya · 81 İle Aynı Gün Kargo
              </span>
            </div>
          </div>

          {/* Right Dominant Visual Carrier */}
          <div className="lg:col-span-6 flex">
            <div className="w-full overflow-hidden rounded-2xl border border-[#d3d0ff] bg-[#f0efff] aspect-[16/10] lg:aspect-auto lg:min-h-[440px]">
              <ResilientImage
                src={TALLSOFT_ASSETS.heroWorkspace}
                alt="TALLSOFT kurumsal e-dönüşüm ve dijital yazılım çalışma ortamı"
                fallbackTitle="TALLSOFT E-Dönüşüm Altyapısı"
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quantitative Proof Strip */}
        <div className="mt-10 sm:mt-12 lg:mt-16 pt-7 sm:pt-8 border-t border-[#e2e0ff] grid grid-cols-2 lg:grid-cols-4 gap-y-6 sm:gap-y-8 gap-x-4 sm:gap-x-6 lg:gap-x-10">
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
  );
}
