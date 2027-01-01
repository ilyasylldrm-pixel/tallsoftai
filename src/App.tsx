import { useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { AboutPage } from './components/AboutPage';
import { BannerSlider } from './components/BannerSlider';
import { BlogPage } from './components/BlogPage';
import { CartPage } from './components/CartPage';
import { ContactPage } from './components/ContactPage';
import { FaqPage } from './components/FaqPage';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LegalModal } from './components/LegalModal';
import { Navbar } from './components/Navbar';
import { PolicyPage, type PolicyPageType } from './components/PolicyPage';
import { PortalLoginModal, type PortalType } from './components/PortalLoginModal';
import { ProcessAndProofSection } from './components/ProcessAndProofSection';
import { ProcessPage } from './components/ProcessPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { ServiceDetailModal } from './components/ServiceDetailModal';
import { ServicesPage } from './components/ServicesPage';
import { ServicesSection } from './components/ServicesSection';
import { AdminCmsOverlay } from './components/AdminCmsOverlay';
import { AdminPanelPage } from './components/admin/AdminPanelPage';
import { TechnicalSupportPage } from './components/TechnicalSupportPage';
import { AdminCmsProvider } from './context/AdminCmsContext';
import { AdminStoreProvider } from './context/AdminStoreContext';
import { applySeo, PAGE_SEO } from './utils/seo';
import { CartProvider, useCart } from './context/CartContext';
import { PACKAGES, SERVICES, type ServiceItem } from './data/tallsoftData';

type PageView =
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
  | 'admin'
  | 'kvkk'
  | 'gizlilik'
  | 'iade'
  | 'kargo'
  | 'entegre-yonetim'
  | 'veri-imha'
  | 'cerez'
  | 'firsat-esitligi';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

function getRouteFromHash(): { page: PageView; productId: string; blogSlug?: string } {
  const hash = window.location.hash;
  if (hash.startsWith('#/urunler/')) {
    const slug = hash.replace('#/urunler/', '').split(/[?#]/)[0];
    if (slug === 'teknik-destek') {
      return { page: 'support', productId: 'all' };
    }
    if (SERVICES.some((s) => s.id === slug)) {
      return { page: 'product', productId: slug };
    }
    return { page: 'services', productId: 'all' };
  }
  if (hash.startsWith('#/teknik-destek')) {
    return { page: 'support', productId: 'all' };
  }
  if (hash.startsWith('#/urunler') || hash.startsWith('#/hizmetler')) {
    return { page: 'services', productId: 'all' };
  }
  if (hash.startsWith('#/surec')) return { page: 'process', productId: 'all' };
  if (hash.startsWith('#/hakkimizda')) return { page: 'about', productId: 'all' };
  if (hash.startsWith('#/sss')) return { page: 'faq', productId: 'all' };
  if (hash.startsWith('#/blog/')) {
    const slug = hash.replace('#/blog/', '').split(/[?#]/)[0];
    return { page: 'blog', productId: 'all', blogSlug: slug || undefined };
  }
  if (hash.startsWith('#/blog')) return { page: 'blog', productId: 'all' };
  if (hash.startsWith('#/iletisim')) return { page: 'contact', productId: 'all' };
  if (hash.startsWith('#/sepetim')) return { page: 'cart', productId: 'all' };
  if (hash.startsWith('#/operasyon') || hash.startsWith('#/admin')) {
    return { page: 'admin', productId: 'all' };
  }
  if (hash.startsWith('#/kvkk')) return { page: 'kvkk', productId: 'all' };
  if (hash.startsWith('#/gizlilik-sozlesmesi')) return { page: 'gizlilik', productId: 'all' };
  if (hash.startsWith('#/geri-iade-politikasi')) return { page: 'iade', productId: 'all' };
  if (hash.startsWith('#/kargo-ve-teslimat')) return { page: 'kargo', productId: 'all' };
  if (hash.startsWith('#/entegre-yonetim-sistemi')) {
    return { page: 'entegre-yonetim', productId: 'all' };
  }
  if (hash.startsWith('#/veri-imha-politikasi')) return { page: 'veri-imha', productId: 'all' };
  if (hash.startsWith('#/cerez-politikasi')) return { page: 'cerez', productId: 'all' };
  if (hash.startsWith('#/toplumsal-firsat-esitligi')) {
    return { page: 'firsat-esitligi', productId: 'all' };
  }
  return { page: 'home', productId: 'all' };
}

function AppShell() {
  const { totalItemCount } = useCart();
  const initialRoute = getRouteFromHash();
  const [currentPage, setCurrentPage] = useState<PageView>(initialRoute.page);
  const [servicesFilterId, setServicesFilterId] = useState<string>(initialRoute.productId);
  const [blogSlug, setBlogSlug] = useState<string | undefined>(initialRoute.blogSlug);
  const [selectedPackage, setSelectedPackage] = useState<string>(PACKAGES[2].name);
  const [activeServiceDetail, setActiveServiceDetail] = useState<ServiceItem | null>(null);
  const [activeLegalDoc, setActiveLegalDoc] = useState<'kvkk' | 'kanun' | null>(null);
  const [portalModalOpen, setPortalModalOpen] = useState(false);
  const [activePortalType, setActivePortalType] = useState<PortalType>('efatura');

  const openPortalModal = (type: PortalType = 'efatura') => {
    setActivePortalType(type);
    setPortalModalOpen(true);
  };

  useEffect(() => {
    const handleHashChange = () => {
      const nextRoute = getRouteFromHash();
      setCurrentPage(nextRoute.page);
      setServicesFilterId(nextRoute.productId);
      setBlogSlug(nextRoute.blogSlug);
      if (nextRoute.page !== 'home') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const scrollToSection = (sectionId?: string) => {
    if (!sectionId || sectionId === 'ust') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const navigateToSupport = () => {
    setServicesFilterId('all');
    setCurrentPage('support');
    if (window.location.hash !== '#/teknik-destek') {
      window.history.pushState(null, '', '#/teknik-destek');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToServices = (filterId = 'all') => {
    if (filterId === 'teknik-destek') {
      navigateToSupport();
      return;
    }

    if (filterId && filterId !== 'all' && SERVICES.some((s) => s.id === filterId)) {
      setServicesFilterId(filterId);
      setCurrentPage('product');
      const nextHash = `#/urunler/${filterId}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    setServicesFilterId('all');
    setCurrentPage('services');
    if (window.location.hash !== '#/urunler') {
      window.history.pushState(null, '', '#/urunler');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToProcess = () => {
    setCurrentPage('process');
    if (window.location.hash !== '#/surec') {
      window.history.pushState(null, '', '#/surec');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToAbout = () => {
    setCurrentPage('about');
    if (window.location.hash !== '#/hakkimizda') {
      window.history.pushState(null, '', '#/hakkimizda');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToFaq = () => {
    setCurrentPage('faq');
    if (window.location.hash !== '#/sss') {
      window.history.pushState(null, '', '#/sss');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToBlog = () => {
    setBlogSlug(undefined);
    setCurrentPage('blog');
    if (window.location.hash !== '#/blog') {
      window.history.pushState(null, '', '#/blog');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToContact = (presetPackage?: string) => {
    if (presetPackage) {
      setSelectedPackage(presetPackage);
    }
    setCurrentPage('contact');
    if (window.location.hash !== '#/iletisim') {
      window.history.pushState(null, '', '#/iletisim');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToHome = (sectionId?: string) => {
    const nextHash = sectionId && sectionId !== 'ust' ? `#${sectionId}` : '#ust';
    if (currentPage !== 'home') {
      setCurrentPage('home');
      window.history.pushState(null, '', nextHash);
      window.setTimeout(() => scrollToSection(sectionId), 40);
    } else {
      window.history.replaceState(null, '', nextHash);
      scrollToSection(sectionId);
    }
  };

  const navigateToCart = () => {
    setCurrentPage('cart');
    if (window.location.hash !== '#/sepetim') {
      window.history.pushState(null, '', '#/sepetim');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToAdmin = () => {
    setCurrentPage('admin');
    if (window.location.hash !== '#/operasyon') {
      window.history.pushState(null, '', '#/operasyon');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToPolicy = (policy: PolicyPageType) => {
    setCurrentPage(policy);
    const hashMap: Record<PolicyPageType, string> = {
      kvkk: '#/kvkk',
      gizlilik: '#/gizlilik-sozlesmesi',
      iade: '#/geri-iade-politikasi',
      kargo: '#/kargo-ve-teslimat',
      'entegre-yonetim': '#/entegre-yonetim-sistemi',
      'veri-imha': '#/veri-imha-politikasi',
      cerez: '#/cerez-politikasi',
      'firsat-esitligi': '#/toplumsal-firsat-esitligi',
    };
    const nextHash = hashMap[policy];
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openApplicationPage = (presetPackage?: string) => {
    navigateToContact(presetPackage);
  };

  const activeService = SERVICES.find((s) => s.id === servicesFilterId);

  useEffect(() => {
    if (currentPage === 'blog') return;
    if (currentPage === 'product' && activeService) {
      applySeo({
        title: `${activeService.title} - Tall Soft`,
        description: activeService.summary,
        canonicalPath: `#/urun/${activeService.id}`,
        ogType: 'website',
      });
      return;
    }
    const pageSeo = PAGE_SEO[currentPage] ?? PAGE_SEO.home;
    applySeo(pageSeo);
  }, [currentPage, activeService]);

  const routeKey =
    currentPage === 'product' ? `product:${servicesFilterId}` : currentPage;
  const routeLabel =
    currentPage === 'home'
      ? 'Ana Sayfa'
      : currentPage === 'product'
        ? activeService?.title || 'Ürün Detay'
        : currentPage === 'services'
          ? 'Ürünler'
          : currentPage === 'support'
            ? 'Teknik Destek'
            : currentPage === 'process'
              ? 'Başvuru Süreci'
              : currentPage === 'about'
                ? 'Hakkımızda'
                : currentPage === 'faq'
                  ? 'S.S.S'
                  : currentPage === 'blog'
                    ? 'Blog'
                    : currentPage === 'contact'
                    ? 'İletişim'
                    : currentPage === 'kvkk'
                      ? 'KVKK Aydınlatma Metni'
                      : currentPage === 'gizlilik'
                        ? 'Gizlilik Sözleşmesi'
                        : currentPage === 'iade'
                          ? 'Geri İade Politikası'
                          : currentPage === 'kargo'
                            ? 'Kargo ve Teslimat'
                            : currentPage === 'entegre-yonetim'
                              ? 'Entegre Yönetim Sistemi'
                              : currentPage === 'veri-imha'
                                ? 'Veri İmha Politikası'
                                : currentPage === 'cerez'
                                  ? 'Çerez Politikası'
                                  : currentPage === 'firsat-esitligi'
                                    ? 'Toplumsal Fırsat Eşitliği'
                                    : currentPage === 'admin'
                                      ? 'Operasyon'
                                      : 'Sepetim';

  if (currentPage === 'admin') {
    return <AdminPanelPage onExitToSite={() => navigateToHome('ust')} />;
  }

  const appContent = (
    <div className="min-h-screen flex flex-col bg-white text-[#0b0a19] overflow-x-clip">
      <Navbar
        currentPage={currentPage}
        activeServiceFilter={servicesFilterId}
        cartItemCount={totalItemCount}
        onNavigateHome={navigateToHome}
        onNavigateServices={navigateToServices}
        onNavigateSupport={navigateToSupport}
        onNavigateProcess={navigateToProcess}
        onNavigateAbout={navigateToAbout}
        onNavigateFaq={navigateToFaq}
        onNavigateContact={() => navigateToContact()}
        onNavigateCart={navigateToCart}
        onNavigateAdmin={navigateToAdmin}
        onApplyClick={openApplicationPage}
        onPortalLoginClick={(type) => openPortalModal(type ?? 'efatura')}
      />

      <main className="flex-1">
        {currentPage === 'cart' ? (
          <CartPage
            onBackHome={() => navigateToHome('ust')}
            onSelectProduct={(id) => navigateToServices(id)}
            onForwardToContact={(summary) => openApplicationPage(summary)}
          />
        ) : currentPage === 'product' ? (
          <ProductDetailPage
            productId={servicesFilterId}
            onBackHome={() => navigateToHome('ust')}
            onBackAllProducts={() => navigateToServices('all')}
            onSelectOtherProduct={(id) => navigateToServices(id)}
            onApplyForProduct={(pkgName) => openApplicationPage(pkgName)}
            onOpenPortal={() => openPortalModal('efatura')}
            onOpenCart={navigateToCart}
            onOpenAbout={navigateToAbout}
          />
        ) : currentPage === 'services' ? (
          <ServicesPage
            initialFilterId={servicesFilterId}
            onBackHome={() => navigateToHome('ust')}
            onSelectProductPage={(id) => navigateToServices(id)}
            onApplyForService={(pkgName) => openApplicationPage(pkgName)}
            onOpenCart={navigateToCart}
          />
        ) : currentPage === 'support' ? (
          <TechnicalSupportPage
            onBackHome={() => navigateToHome('ust')}
            onNavigateServices={() => navigateToServices('all')}
            onRequestSupport={(pkgName) => openApplicationPage(pkgName)}
          />
        ) : currentPage === 'process' ? (
          <ProcessPage
            onBackHome={() => navigateToHome('ust')}
            onNavigateServices={() => navigateToServices('all')}
            onNavigateContact={() => navigateToContact()}
          />
        ) : currentPage === 'about' ? (
          <AboutPage
            onBackHome={() => navigateToHome('ust')}
            onNavigateServices={() => navigateToServices('all')}
            onNavigateContact={() => navigateToContact()}
          />
        ) : currentPage === 'faq' ? (
          <FaqPage
            onBackHome={() => navigateToHome('ust')}
            onNavigateServices={(filterId) => navigateToServices(filterId || 'all')}
            onNavigateSupport={navigateToSupport}
            onNavigateContact={() => navigateToContact()}
          />
        ) : currentPage === 'blog' ? (
          <BlogPage
            key={blogSlug ?? 'blog-list'}
            initialSlug={blogSlug}
            onBackHome={() => navigateToHome('ust')}
            onNavigateProduct={(productId) => navigateToServices(productId)}
            onNavigateContact={(preset) => openApplicationPage(preset)}
          />
        ) : currentPage === 'contact' ? (
          <ContactPage
            selectedPackage={selectedPackage}
            onBackHome={() => navigateToHome('ust')}
          />
        ) : currentPage === 'kvkk' ||
          currentPage === 'gizlilik' ||
          currentPage === 'iade' ||
          currentPage === 'kargo' ||
          currentPage === 'entegre-yonetim' ||
          currentPage === 'veri-imha' ||
          currentPage === 'cerez' ||
          currentPage === 'firsat-esitligi' ? (
          <PolicyPage
            policyType={currentPage}
            onBackHome={() => navigateToHome('ust')}
            onSelectPolicy={navigateToPolicy}
            onNavigateContact={() => navigateToContact()}
          />
        ) : (
          <>
            <BannerSlider
              onApplyEimza={() => openApplicationPage(PACKAGES[2].name)}
              onApplyKep={() =>
                openApplicationPage('KEP (Kayıtlı Elektronik Posta) Başvuru ve Danışmanlık')
              }
              onApplyKurumsal={() => openApplicationPage('Kurumsal Toplu Geçiş ve Destek')}
              onOpenPortal={() => openPortalModal('efatura')}
              onOpenEimzaService={() => navigateToServices('e-imza')}
              onOpenEfaturaService={() => navigateToServices('e-fatura')}
              onOpenKepService={() => navigateToServices('kep')}
              onOpenServices={() => navigateToServices('all')}
            />

            <ServicesSection
              onOpenServicesPage={(serviceId) => navigateToServices(serviceId || 'all')}
            />

            <HeroSection
              onPrimaryAction={() => openApplicationPage(PACKAGES[2].name)}
              onExploreServices={() => navigateToServices('all')}
            />

            <ProcessAndProofSection />
          </>
        )}
      </main>

      <Footer
        onOpenLegalModal={(doc) => setActiveLegalDoc(doc)}
        onNavigateHome={navigateToHome}
        onNavigateServices={() => navigateToServices('all')}
        onNavigateSupport={navigateToSupport}
        onNavigateProcess={navigateToProcess}
        onNavigateAbout={navigateToAbout}
        onNavigateFaq={navigateToFaq}
        onNavigateBlog={navigateToBlog}
        onNavigateContact={() => navigateToContact()}
        onNavigatePolicy={navigateToPolicy}
        onNavigateAdmin={navigateToAdmin}
      />

      <ServiceDetailModal
        service={activeServiceDetail}
        onClose={() => setActiveServiceDetail(null)}
        onApply={(pkgName) => openApplicationPage(pkgName)}
      />

      <LegalModal docType={activeLegalDoc} onClose={() => setActiveLegalDoc(null)} />

      <PortalLoginModal
        isOpen={portalModalOpen}
        portalType={activePortalType}
        onSelectPortalType={setActivePortalType}
        onClose={() => setPortalModalOpen(false)}
      />

      <AdminCmsOverlay
        routeKey={routeKey}
        routeLabel={routeLabel}
        onNavigateAdmin={navigateToAdmin}
      />
    </div>
  );

  if (!GOOGLE_MAPS_API_KEY) {
    return appContent;
  }

  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY} language="tr" region="TR">
      {appContent}
    </APIProvider>
  );
}

export default function App() {
  return (
    <AdminCmsProvider>
      <CartProvider>
        <AdminStoreProvider>
          <AppShell />
        </AdminStoreProvider>
      </CartProvider>
    </AdminCmsProvider>
  );
}
