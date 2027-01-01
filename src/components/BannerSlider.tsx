import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { HERO_SLIDES, type HeroSlide } from '../data/tallsoftData';
import { ResilientImage } from './ResilientImage';

interface BannerSliderProps {
  onApplyEimza: () => void;
  onApplyKep: () => void;
  onApplyKurumsal: () => void;
  onOpenPortal: () => void;
  onOpenEimzaService: () => void;
  onOpenEfaturaService: () => void;
  onOpenKepService: () => void;
  onOpenServices: () => void;
}

const AUTOPLAY_INTERVAL_MS = 6000;

export function BannerSlider({
  onApplyEimza,
  onApplyKep,
  onApplyKurumsal,
  onOpenPortal,
  onOpenEimzaService,
  onOpenEfaturaService,
  onOpenKepService,
  onOpenServices,
}: BannerSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const slideCount = HERO_SLIDES.length;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handleChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const goToNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const goToPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  useEffect(() => {
    if (isPaused || isHoveredOrFocused || prefersReducedMotion) return;
    const timer = window.setInterval(goToNext, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [goToNext, isHoveredOrFocused, isPaused, prefersReducedMotion]);

  const handlePrimaryAction = (action: HeroSlide['primaryAction']) => {
    if (action === 'apply-eimza') {
      onApplyEimza();
    } else if (action === 'open-portal') {
      onOpenPortal();
    } else if (action === 'apply-kep') {
      onApplyKep();
    } else {
      onOpenServices();
    }
  };

  const handleSecondaryAction = (action: HeroSlide['secondaryAction']) => {
    if (action === 'open-eimza-service') {
      onOpenEimzaService();
    } else if (action === 'open-efatura-service') {
      onOpenEfaturaService();
    } else if (action === 'open-kep-service') {
      onOpenKepService();
    } else if (action === 'apply-kurumsal') {
      onApplyKurumsal();
    } else {
      onOpenServices();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToPrev();
    }
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(delta) > 48) {
      if (delta > 0) {
        goToNext();
      } else {
        goToPrev();
      }
    }
  };

  const activeSlide = HERO_SLIDES[activeIndex];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="TALLSOFT Öne Çıkan Hizmetler"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHoveredOrFocused(true)}
      onMouseLeave={() => setIsHoveredOrFocused(false)}
      onFocus={() => setIsHoveredOrFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsHoveredOrFocused(false);
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-full bg-white border-b border-[#d3d0ff] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#6c63ff]"
    >
      <div className="w-full overflow-hidden">
        {/* Full-Width Editorial 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Copy & Action Column with Subtle Left-Edge Shaded Depth */}
          <div className="relative lg:col-span-6 px-5 sm:px-10 lg:px-14 xl:px-20 py-7 sm:py-10 lg:py-14 flex flex-col justify-between bg-gradient-to-r from-[#d3d0ff]/65 via-[#e2e0ff]/45 to-[#f0efff]/25 overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-3/4 bg-gradient-to-r from-[#4c45b3]/16 via-[#564fcc]/7 to-transparent"
            />
            <div className="relative z-10">
                <p className="text-xs sm:text-sm font-medium text-[#2b2866]/75 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-mono tabular-nums text-[#4c45b3] font-semibold">
                    {activeSlide.indexLabel} / 0{slideCount}
                  </span>
                  <span aria-hidden="true" className="text-[#a7a1ff]">
                    ·
                  </span>
                  <span className="text-[#4c45b3] font-semibold">{activeSlide.kickerPrimary}</span>
                  <span aria-hidden="true" className="text-[#a7a1ff]">
                    ·
                  </span>
                  <span>{activeSlide.kickerSecondary}</span>
                </p>

                <h2 className="mt-4 font-display text-[clamp(1.55rem,3vw,2.45rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[#161433] text-balance">
                  {activeSlide.title}
                </h2>

                <p className="mt-4 text-sm sm:text-base leading-[1.65] text-[#2b2866]/85 max-w-[54ch]">
                  {activeSlide.description}
                </p>
              </div>

              <div className="relative z-10 mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                {activeSlide.primaryAction === 'open-portal' ? (
                  <a
                    href="https://fatura.tallsoft.com.tr/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-sm sm:text-[15px] font-semibold text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 shadow-[0_6px_18px_rgba(76,69,179,0.22)]"
                  >
                    <span>{activeSlide.primaryCtaLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 text-[#e2e0ff]" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => handlePrimaryAction(activeSlide.primaryAction)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-sm sm:text-[15px] font-semibold text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 shadow-[0_6px_18px_rgba(76,69,179,0.22)]"
                  >
                    <span>{activeSlide.primaryCtaLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 text-[#e2e0ff]" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleSecondaryAction(activeSlide.secondaryAction)}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 min-h-[46px] text-sm sm:text-[15px] font-medium text-[#2b2866] hover:text-[#161433] bg-white/90 hover:bg-white border border-[#c4c1ff] hover:border-[#6c63ff] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  {activeSlide.secondaryCtaLabel}
                </button>
              </div>
            </div>

            {/* Right Bright Photography Showcase Column */}
            <div className="lg:col-span-6 relative bg-[#f0efff] aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:min-h-[440px] xl:min-h-[480px] border-t lg:border-t-0 lg:border-l border-[#e2e0ff] overflow-hidden">
              {HERO_SLIDES.map((slide, index) => {
                const isActive = index === activeIndex;
                return (
                  <div
                    key={slide.id}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                      isActive ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none z-0'
                    }`}
                  >
                    <ResilientImage
                      src={slide.image}
                      alt={slide.imageAlt}
                      fallbackTitle={slide.tabLabel}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      className={`w-full h-full object-cover object-center transition-transform duration-700 ease-out ${
                        isActive ? 'scale-100' : 'scale-[1.03]'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

        {/* Light Bottom Control Bar */}
        <div className="border-t border-[#e2e0ff] bg-[#f0efff]/75 px-5 sm:px-10 lg:px-14 xl:px-20 py-3.5 flex items-center justify-between gap-4">
          {/* Desktop / Tablet Named Slide Tabs */}
          <div
            role="tablist"
            aria-label="Slayt seçimi"
            className="hidden sm:grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-6 flex-1 max-w-[1160px]"
          >
              {HERO_SLIDES.map((slide, index) => {
                const isSelected = index === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveIndex(index)}
                    className={`group text-left py-1 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6c63ff] rounded-sm ${
                      isSelected ? 'text-[#201e4c]' : 'text-slate-500 hover:text-[#4c45b3]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs lg:text-sm font-medium whitespace-nowrap truncate">
                      <span
                        className={`font-mono tabular-nums text-xs ${
                          isSelected ? 'text-[#6c63ff] font-semibold' : 'text-[#a7a1ff]'
                        }`}
                      >
                        {slide.indexLabel}.
                      </span>
                      <span className={`truncate ${isSelected ? 'font-semibold' : ''}`}>
                        {slide.tabLabel}
                      </span>
                    </div>
                    <div className="mt-2 h-[3px] w-full bg-[#e2e0ff] overflow-hidden rounded-full">
                      <div
                        className={`h-full bg-[#6c63ff] transition-transform duration-300 origin-left ${
                          isSelected ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-45'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mobile Compact Slide Indicators */}
            <div className="flex sm:hidden items-center gap-1.5" role="tablist" aria-label="Slayt seçimi">
              {HERO_SLIDES.map((slide, index) => {
                const isSelected = index === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`${slide.indexLabel}. ${slide.tabLabel}`}
                    onClick={() => setActiveIndex(index)}
                    className="py-2.5 px-0.5 flex items-center"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-200 ${
                        isSelected ? 'w-8 bg-[#6c63ff]' : 'w-3 bg-[#c4c1ff]'
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-2 font-mono tabular-nums text-xs font-medium text-[#564fcc]">
                {activeSlide.indexLabel}/0{slideCount}
              </span>
            </div>

            {/* Light Interactive Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? 'Otomatik geçişi başlat' : 'Otomatik geçişi duraklat'}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#e2e0ff]/70 hover:border-[#6c63ff] text-[#4c45b3] transition-colors duration-150"
              >
                {isPaused ? (
                  <Play className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Pause className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={goToPrev}
                aria-label="Önceki slayt"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#e2e0ff]/70 hover:border-[#6c63ff] text-[#4c45b3] transition-colors duration-150"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={goToNext}
                aria-label="Sonraki slayt"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#e2e0ff]/70 hover:border-[#6c63ff] text-[#4c45b3] transition-colors duration-150"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
        </div>
      </div>
    </section>
  );
}
