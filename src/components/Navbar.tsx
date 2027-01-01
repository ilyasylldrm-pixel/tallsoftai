import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Layers,
  LogIn,
  Menu,
  ShieldCheck,
  ShoppingCart,
  X,
} from 'lucide-react';
import { normalizeImageSrcKey, useAdminCms } from '../context/AdminCmsContext';
import { formatPriceTL, useCart } from '../context/CartContext';
import type { PortalType } from './PortalLoginModal';

interface NavbarProps {
  currentPage:
    | 'home'
    | 'services'
    | 'product'
    | 'support'
    | 'process'
    | 'about'
    | 'faq'
    | 'blog'
    | 'contact'
    | 'cart'
    | 'kvkk'
    | 'gizlilik'
    | 'iade'
    | 'kargo'
    | 'entegre-yonetim'
    | 'veri-imha'
    | 'cerez'
    | 'firsat-esitligi';
  activeServiceFilter: string;
  cartItemCount: number;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateServices: (filterId?: string) => void;
  onNavigateSupport: () => void;
  onNavigateProcess: () => void;
  onNavigateAbout: () => void;
  onNavigateFaq: () => void;
  onNavigateContact: () => void;
  onNavigateCart: () => void;
  onNavigateAdmin: () => void;
  onApplyClick: (presetService?: string) => void;
  onPortalLoginClick: (portalType?: PortalType) => void;
}

const PRODUCT_LISTBOX_ITEMS = [
  { id: 'e-imza', label: 'E İMZA', subtitle: 'BTK Onaylı · 1, 2, 3 Yıl' },
  { id: 'e-fatura', label: 'E FATURA', subtitle: 'e-Arşiv, e-İrsaliye & Portal' },
  { id: 'mali-muhur', label: 'MALİ MÜHÜR', subtitle: 'Tüzel Kişi Kurulum Desteği' },
  { id: 'kep', label: 'KEP', subtitle: 'Kayıtlı Elektronik Posta' },
] as const;

const NAV_LINKS = [
  { id: 'ust', label: 'Anasayfa', routePage: 'home' as const },
  { id: 'urunler', label: 'Ürünler', routePage: 'services' as const },
  { id: 'surec', label: 'Süreç', routePage: 'process' as const },
  { id: 'hakkimizda', label: 'Hakkımızda', routePage: 'about' as const },
  { id: 'sss', label: 'S.S.S', routePage: 'faq' as const },
  { id: 'teknik-destek', label: 'Teknik Destek', routePage: 'support' as const },
  { id: 'iletisim', label: 'İletişim', routePage: 'contact' as const },
] as const;

export function Navbar({
  currentPage,
  activeServiceFilter,
  cartItemCount,
  onNavigateHome,
  onNavigateServices,
  onNavigateSupport,
  onNavigateProcess,
  onNavigateAbout,
  onNavigateFaq,
  onNavigateContact,
  onNavigateCart,
  onNavigateAdmin,
  onPortalLoginClick,
}: NavbarProps) {
  const { resolveImage } = useAdminCms();
  const { grandTotal } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productsListboxOpen, setProductsListboxOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const productsMenuRef = useRef<HTMLDivElement | null>(null);
  const logoImg = resolveImage('/assets/aistudio/dark-transparent_e8266828.png', 'TALLSOFT');

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        productsMenuRef.current &&
        !productsMenuRef.current.contains(event.target as Node)
      ) {
        setProductsListboxOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProductsListboxOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLinkClick = (link: (typeof NAV_LINKS)[number]) => {
    setMobileMenuOpen(false);
    setProductsListboxOpen(false);
    if (link.routePage === 'home') {
      onNavigateHome('ust');
    } else if (link.routePage === 'services') {
      onNavigateServices('all');
    } else if (link.routePage === 'support') {
      onNavigateSupport();
    } else if (link.routePage === 'process') {
      onNavigateProcess();
    } else if (link.routePage === 'about') {
      onNavigateAbout();
    } else if (link.routePage === 'faq') {
      onNavigateFaq();
    } else {
      onNavigateContact();
    }
  };

  const handleProductSelect = (filterId: string) => {
    setProductsListboxOpen(false);
    setMobileMenuOpen(false);
    setMobileProductsOpen(false);
    onNavigateServices(filterId);
  };

  return (
    <header className="relative z-40 bg-gradient-to-r from-[#564fcc] via-[#6c63ff] to-[#564fcc] border-b-[3px] border-[#c4c1ff]">
      <div className="w-full px-3 sm:px-6 lg:px-8 py-3 sm:py-4 lg:py-5 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 sm:gap-4">
        {/* Independent Logo Area (Left Corner — 150x150 on lg+, proportionally scaled on mobile/tablet) */}
        <a
          href="#ust"
          onClick={(e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
            setProductsListboxOpen(false);
            onNavigateHome('ust');
          }}
          aria-label="TALLSOFT Ana Sayfa"
          className="relative z-10 order-1 inline-flex items-center justify-center w-[78px] h-[78px] sm:w-[120px] sm:h-[120px] lg:w-[116px] lg:h-[116px] xl:w-[150px] xl:h-[150px] p-1.5 sm:p-2 overflow-hidden bg-white border border-[#d3d0ff]/80 rounded-xl shadow-[0_8px_24px_rgba(22,20,51,0.18)] hover:border-[#ffffff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0efff] transition-colors whitespace-nowrap shrink-0"
        >
          <img
            src={logoImg.src}
            alt={logoImg.alt}
            data-cms-orig-src={normalizeImageSrcKey('/assets/aistudio/dark-transparent_e8266828.png')}
            data-cms-orig-alt="TALLSOFT"
            className="w-full h-full object-contain"
          />
        </a>

        {/* Stationary Navbar Island spanning seamlessly from Logo to Right Cards on desktop */}
        <div className="order-3 lg:order-2 w-full lg:w-auto lg:flex-1 lg:-mx-4 flex items-center justify-between h-[54px] sm:h-[60px] gap-2 md:gap-4 bg-white border border-[#d3d0ff]/80 lg:border-x-0 rounded-xl lg:rounded-none px-2.5 md:px-5 lg:px-3 xl:px-4 2xl:px-6 shadow-[0_8px_24px_rgba(22,20,51,0.16)] min-w-0">
          <nav
            aria-label="Ana menü"
            className="hidden md:flex flex-1 items-center justify-center gap-3 lg:gap-2.5 xl:gap-4 2xl:gap-7 text-[13px] lg:text-[12.5px] xl:text-[14px] 2xl:text-[16px] font-semibold text-[#2b2866]/90 text-center min-w-0"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                link.routePage === 'services'
                  ? currentPage === 'services' || currentPage === 'product'
                  : currentPage === link.routePage;

              if (link.routePage === 'services') {
                return (
                  <div
                    key={link.id}
                    ref={productsMenuRef}
                    className="relative shrink-0"
                    onMouseEnter={() => setProductsListboxOpen(true)}
                    onMouseLeave={() => setProductsListboxOpen(false)}
                  >
                    <button
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={productsListboxOpen}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => setProductsListboxOpen((prev) => !prev)}
                      className={`relative inline-flex items-center gap-1 py-1 transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#6c63ff] after:origin-left after:transition-transform after:duration-150 ${
                        isActive || productsListboxOpen
                          ? 'text-[#161433] font-bold after:scale-x-100'
                          : 'hover:text-[#161433] after:scale-x-0 hover:after:scale-x-100'
                      }`}
                    >
                      <span>{link.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#564fcc] transition-transform duration-150 ${
                          productsListboxOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {/* Products Listbox Popover */}
                    {productsListboxOpen && (
                      <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 z-50 w-60 text-left">
                        <div className="bg-white border border-[#d3d0ff] rounded-xl shadow-[0_14px_34px_rgba(22,20,51,0.18)] p-1.5">
                          <div
                            role="listbox"
                            aria-label="Ürün seçenekleri"
                            className="flex flex-col gap-0.5"
                          >
                            {PRODUCT_LISTBOX_ITEMS.map((item) => {
                              const isSelected =
                                (currentPage === 'product' || currentPage === 'services') &&
                                activeServiceFilter === item.id;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  role="option"
                                  aria-selected={isSelected}
                                  onClick={() => handleProductSelect(item.id)}
                                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 min-h-[42px] rounded-lg text-left transition-colors duration-150 ${
                                    isSelected
                                      ? 'bg-[#f0efff] text-[#4c45b3]'
                                      : 'text-[#161433] hover:bg-[#f0efff] hover:text-[#564fcc]'
                                  }`}
                                >
                                  <span className="min-w-0">
                                    <span className="block text-sm font-bold tracking-tight leading-tight">
                                      {item.label}
                                    </span>
                                    <span className="mt-0.5 block text-[11px] font-normal text-slate-500 truncate">
                                      {item.subtitle}
                                    </span>
                                  </span>
                                  <ChevronRight
                                    className="w-4 h-4 text-[#a7a1ff] shrink-0"
                                    aria-hidden="true"
                                  />
                                </button>
                              );
                            })}
                          </div>

                          <div className="mt-1.5 pt-1.5 border-t border-[#e2e0ff]">
                            <button
                              type="button"
                              onClick={() => handleProductSelect('all')}
                              className="w-full px-3 py-2 min-h-[38px] text-xs font-semibold text-[#564fcc] hover:text-[#161433] hover:bg-[#f0efff]/70 rounded-lg text-center transition-colors"
                            >
                              Tüm Ürünleri Görüntüle
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              const href = link.routePage === 'home' ? '#ust' : `#/${link.id}`;
              return (
                <a
                  key={link.id}
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link);
                  }}
                  className={`relative py-1 transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#6c63ff] after:origin-left after:transition-transform after:duration-150 ${
                    isActive
                      ? 'text-[#161433] font-bold after:scale-x-100'
                      : 'hover:text-[#161433] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center gap-2 px-2.5 h-10 text-base font-semibold text-[#161433] hover:bg-[#f0efff] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            <span>Menü</span>
          </button>
        </div>

        {/* Right Cards: Sepetim, e-Fatura Portalına Giriş & Erp Giriş (identical square dimensions) */}
        <div className="relative z-10 order-2 lg:order-3 ml-auto lg:ml-0 grid grid-cols-3 gap-1.5 sm:gap-2 xl:gap-2.5 2xl:gap-3 shrink-0">
          <a
            href="#/sepetim"
            aria-label={`Sepetim (${cartItemCount} ürün)`}
            aria-current={currentPage === 'cart' ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              setProductsListboxOpen(false);
              onNavigateCart();
            }}
            className={`relative box-border inline-flex flex-col items-center justify-center gap-1 sm:gap-2 xl:gap-2.5 w-[78px] h-[78px] sm:w-[120px] sm:h-[120px] lg:w-[116px] lg:h-[116px] xl:w-[150px] xl:h-[150px] px-1.5 sm:px-3 rounded-xl shadow-[0_8px_24px_rgba(22,20,51,0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0efff] transition-colors duration-150 shrink-0 text-center border ${
              currentPage === 'cart'
                ? 'bg-[#f0efff] text-[#161433] border-[#ea8335] ring-2 ring-[#ea8335]/40'
                : 'bg-white hover:bg-[#f0efff] text-[#161433] border-[#d3d0ff]/80 hover:border-[#ffffff]'
            }`}
          >
            <span
              className={`absolute top-1.5 right-1.5 sm:top-2 sm:right-2 inline-flex items-center justify-center min-w-[18px] sm:min-w-[22px] h-[18px] sm:h-[22px] px-1 rounded-md text-[10px] sm:text-xs font-mono font-bold tabular-nums ${
                cartItemCount > 0 ? 'bg-[#ea8335] text-white' : 'bg-[#f0efff] text-[#564fcc]'
              }`}
            >
              {cartItemCount}
            </span>
            <span className="inline-flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 xl:w-10 xl:h-10 rounded-lg bg-[#f0efff] border-2 border-[#ea8335] shrink-0">
              <ShoppingCart className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#564fcc]" aria-hidden="true" />
            </span>
            <span className="font-display text-[10px] sm:text-xs xl:text-sm font-semibold leading-tight sm:leading-snug tracking-tight min-h-[2.4em] flex flex-col items-center justify-center">
              <span>Sepetim</span>
              {cartItemCount > 0 && (
                <span className="hidden sm:block text-[10px] xl:text-[11px] font-mono font-semibold tabular-nums text-[#564fcc] leading-tight mt-0.5">
                  {formatPriceTL(grandTotal)}
                </span>
              )}
            </span>
          </a>

          <a
            href="https://fatura.tallsoft.com.tr/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              setMobileMenuOpen(false);
              setProductsListboxOpen(false);
            }}
            className="box-border inline-flex flex-col items-center justify-center gap-1 sm:gap-2 xl:gap-2.5 w-[78px] h-[78px] sm:w-[120px] sm:h-[120px] lg:w-[116px] lg:h-[116px] xl:w-[150px] xl:h-[150px] px-1.5 sm:px-3 bg-[#201e4c] hover:bg-[#161433] text-white border border-[#a7a1ff]/40 hover:border-[#c4c1ff]/70 rounded-xl shadow-[0_8px_24px_rgba(22,20,51,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0efff] transition-colors duration-150 shrink-0 text-center"
          >
            <span className="inline-flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 xl:w-10 xl:h-10 rounded-lg bg-[#6c63ff]/30 border-2 border-[#ea8335] shrink-0">
              <LogIn className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#c4c1ff]" aria-hidden="true" />
            </span>
            <span className="font-display text-[10px] sm:text-xs xl:text-sm font-semibold leading-tight sm:leading-snug tracking-tight min-h-[2.4em] flex items-center justify-center">
              e-Fatura Portalına Giriş
            </span>
          </a>

          <a
            href="https://erp.tallsoft.com.tr/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              setMobileMenuOpen(false);
              setProductsListboxOpen(false);
            }}
            className="box-border inline-flex flex-col items-center justify-center gap-1 sm:gap-2 xl:gap-2.5 w-[78px] h-[78px] sm:w-[120px] sm:h-[120px] lg:w-[116px] lg:h-[116px] xl:w-[150px] xl:h-[150px] px-1.5 sm:px-3 bg-[#201e4c] hover:bg-[#161433] text-white border border-[#a7a1ff]/40 hover:border-[#c4c1ff]/70 rounded-xl shadow-[0_8px_24px_rgba(22,20,51,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0efff] transition-colors duration-150 shrink-0 text-center"
          >
            <span className="inline-flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 xl:w-10 xl:h-10 rounded-lg bg-[#6c63ff]/30 border-2 border-[#ea8335] shrink-0">
              <Layers className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#c4c1ff]" aria-hidden="true" />
            </span>
            <span className="font-display text-[10px] sm:text-xs xl:text-sm font-semibold leading-tight sm:leading-snug tracking-tight min-h-[2.4em] flex items-center justify-center">
              Erp Giriş
            </span>
          </a>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden w-full px-3 sm:px-6 pb-3.5">
          <nav
            aria-label="Mobil menü"
            className="bg-white border border-[#d3d0ff] rounded-xl px-4 py-1.5 shadow-[0_10px_28px_rgba(22,20,51,0.22)]"
          >
            <div className="flex flex-col divide-y divide-[#f0efff]">
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.routePage === 'services'
                    ? currentPage === 'services' || currentPage === 'product'
                    : currentPage === link.routePage;

                if (link.routePage === 'services') {
                  return (
                    <div key={link.id} className="py-1">
                      <button
                        type="button"
                        aria-expanded={mobileProductsOpen}
                        onClick={() => setMobileProductsOpen((prev) => !prev)}
                        className={`w-full py-2.5 min-h-[44px] flex items-center justify-between text-base font-medium transition-colors ${
                          isActive
                            ? 'text-[#564fcc] font-semibold'
                            : 'text-[#201e4c] hover:text-[#564fcc]'
                        }`}
                      >
                        <span>{link.label}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#564fcc] transition-transform duration-150 ${
                            mobileProductsOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {mobileProductsOpen && (
                        <div
                          role="listbox"
                          aria-label="Ürün seçenekleri"
                          className="mb-2 ml-2 pl-3 border-l border-[#d3d0ff] flex flex-col gap-1"
                        >
                          {PRODUCT_LISTBOX_ITEMS.map((item) => {
                            const isSelected =
                              (currentPage === 'product' || currentPage === 'services') &&
                              activeServiceFilter === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => handleProductSelect(item.id)}
                                className={`w-full py-2 px-2.5 min-h-[42px] rounded-lg text-left text-sm font-semibold transition-colors ${
                                  isSelected
                                    ? 'bg-[#f0efff] text-[#4c45b3]'
                                    : 'text-[#161433] hover:bg-[#f0efff] hover:text-[#564fcc]'
                                }`}
                              >
                                {item.label}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            onClick={() => handleProductSelect('all')}
                            className="w-full py-2 px-2.5 min-h-[40px] rounded-lg text-left text-xs font-semibold text-[#564fcc] hover:bg-[#f0efff]"
                          >
                            Tüm Ürünleri Görüntüle
                          </button>
                        </div>
                      )}
                    </div>
                  );
                }

                const href = link.routePage === 'home' ? '#ust' : `#/${link.id}`;
                return (
                  <a
                    key={link.id}
                    href={href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(link);
                    }}
                    className={`py-3 min-h-[44px] flex items-center text-base font-medium transition-colors ${
                      isActive ? 'text-[#564fcc] font-semibold' : 'text-[#201e4c] hover:text-[#564fcc]'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateCart();
                }}
                className={`py-3 min-h-[44px] flex items-center justify-between text-base font-semibold transition-colors ${
                  currentPage === 'cart' ? 'text-[#564fcc]' : 'text-[#201e4c] hover:text-[#564fcc]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-[#564fcc]" aria-hidden="true" />
                  <span>Sepetim</span>
                </span>
                {cartItemCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full bg-[#564fcc] text-white text-xs font-mono font-bold tabular-nums">
                    {cartItemCount}
                  </span>
                )}
              </button>
              <a
                href="#/operasyon"
                data-cms-ui="true"
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  onNavigateAdmin();
                }}
                className="py-3 min-h-[44px] flex items-center gap-2 text-base font-semibold text-[#201e4c] hover:text-[#564fcc] transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-[#564fcc]" aria-hidden="true" />
                <span>Operasyon</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
