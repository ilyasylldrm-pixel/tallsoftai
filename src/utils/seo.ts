const SITE_URL = 'https://tallsoft.com.tr';
const SITE_NAME = 'Tall Soft';
const DEFAULT_OG_IMAGE = 'https://tallsoft.com.tr/wp-content/uploads/2026/12/ts-hero-e-donusum.webp';
const DEFAULT_ROBOTS = 'index, follow, max-snippet:-1, max-video-preview:-1, max-image-preview:large';

export interface SeoConfig {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  robots?: string;
  articlePublishedTime?: string;
  articleModifiedTime?: string;
  articleSection?: string;
  jsonLd?: Record<string, unknown> | null;
}

function setMetaByName(name: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setMetaByProperty(property: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('property', property);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

function setDynamicJsonLd(data: Record<string, unknown> | null | undefined) {
  const id = 'tallsoft-dynamic-jsonld';
  const existing = document.getElementById(id);
  if (!data) {
    if (existing) existing.remove();
    return;
  }
  let script = existing as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = id;
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function resolveAbsoluteUrl(pathOrUrl: string | undefined): string {
  if (!pathOrUrl) return DEFAULT_OG_IMAGE;
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
}

export function applySeo(config: SeoConfig) {
  if (typeof document === 'undefined') return;

  const fullTitle = config.title.includes('Tall Soft')
    ? config.title
    : `${config.title} - ${SITE_NAME}`;
  const canonicalUrl = config.canonicalPath
    ? `${SITE_URL}/${config.canonicalPath.replace(/^\/+/, '')}`
    : `${SITE_URL}/`;
  const imageUrl = resolveAbsoluteUrl(config.ogImage);
  const robots = config.robots ?? DEFAULT_ROBOTS;
  const ogType = config.ogType ?? 'website';

  document.title = fullTitle;
  setMetaByName('description', config.description);
  setMetaByName('robots', robots);
  setCanonical(canonicalUrl);

  setMetaByProperty('og:locale', 'tr_TR');
  setMetaByProperty('og:type', ogType);
  setMetaByProperty('og:title', fullTitle);
  setMetaByProperty('og:description', config.description);
  setMetaByProperty('og:url', canonicalUrl);
  setMetaByProperty('og:site_name', SITE_NAME);
  setMetaByProperty('og:image', imageUrl);
  setMetaByProperty('og:image:secure_url', imageUrl);
  setMetaByProperty('og:image:alt', config.ogImageAlt ?? fullTitle);

  setMetaByName('twitter:card', 'summary_large_image');
  setMetaByName('twitter:title', fullTitle);
  setMetaByName('twitter:description', config.description);
  setMetaByName('twitter:image', imageUrl);

  if (ogType === 'article' && config.articlePublishedTime) {
    setMetaByProperty('article:published_time', config.articlePublishedTime);
    setMetaByProperty(
      'article:modified_time',
      config.articleModifiedTime ?? config.articlePublishedTime,
    );
    if (config.articleSection) {
      setMetaByProperty('article:section', config.articleSection);
    }
  }

  setDynamicJsonLd(config.jsonLd ?? null);
}

export const PAGE_SEO: Record<string, SeoConfig> = {
  home: {
    title: 'E-İmza, E-Fatura ve Mali Mühür Çözümleri - Tall Soft',
    description:
      'E-imza, mali mühür ve e-fatura programını online sipariş edin, kargoyla adresinize gelsin. E-imza ve mali mühürde kurulum desteği ücretsiz. Konya, 2017’den beri.',
    canonicalPath: '',
  },
  services: {
    title: 'E-İmza, E-Fatura, Mali Mühür ve KEP Ürünleri - Tall Soft',
    description:
      'BTK onaylı Arkİmza e-İmza, GİB uyumlu e-Fatura/e-Arşiv/e-İrsaliye kontör paketleri, Mali Mühür desteği ve KEP çözümlerini online inceleyin.',
    canonicalPath: '#/urunler',
  },
  about: {
    title: 'Hakkımızda — Tall Soft (Konya, 2017’den Beri)',
    description:
      '2017’den bu yana Konya Selçuklu merkezli Tall Soft; BTK onaylı Arkİmza e-İmza yetkili satıcısı ve Türkiye geneli e-dönüşüm çözüm merkezidir.',
    canonicalPath: '#/hakkimizda',
  },
  process: {
    title: 'Başvuru ve Teslimat Süreci - Tall Soft',
    description:
      'Online siparişten e-Devlet kimlik doğrulamaya, aynı gün kargodan ücretsiz uzaktan kuruluma kadar 4 adımda e-İmza, e-Fatura ve Mali Mühür süreci.',
    canonicalPath: '#/basvuru-sureci',
  },
  support: {
    title: 'Teknik Destek, Sürücü ve Kurulum Merkezi - Tall Soft',
    description:
      'e-İmza ve Mali Mühür için AKİS sürücü indirme, Java/Arkİmza ayarları, PIN bloke kaldırma ve ücretsiz uzaktan kurulum desteği.',
    canonicalPath: '#/teknik-destek',
  },
  faq: {
    title: 'Sıkça Sorulan Sorular (e-İmza, Mali Mühür, e-Fatura) - Tall Soft',
    description:
      'e-İmza nereden alınır, e-İmza ile Mali Mühür farkı nedir, e-Fatura geçiş süreci nasıl işler? Tüm güncel yanıtlar Tall Soft SSS sayfasında.',
    canonicalPath: '#/sss',
  },
  contact: {
    title: 'İletişim ve Başvuru - Tall Soft Konya',
    description:
      'Tall Soft Selçuklu/Konya ofisi, 0538 929 12 37 WhatsApp/telefon hattı ve destek@tallsoft.com.tr ile Pazartesi–Cumartesi 09:00–18:30 arası ulaşın.',
    canonicalPath: '#/iletisim',
  },
  cart: {
    title: 'Sepet ve Güvenli Ödeme (Paycell 3D Secure) - Tall Soft',
    description:
      'e-İmza, e-Fatura kontör, Mali Mühür ve KEP siparişlerinizi Paycell 3D Secure tek çekim kredi kartı veya Banka Havalesi/EFT ile güvenle tamamlayın.',
    canonicalPath: '#/sepet',
    robots: 'noindex, follow',
  },
  kvkk: {
    title: 'KVKK Aydınlatma Metni - Tall Soft',
    description:
      '6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında Tall Soft veri işleme amaçları, saklama ilkeleri ve ilgili kişi hakları.',
    canonicalPath: '#/kvkk-aydinlatma-metni',
  },
  gizlilik: {
    title: 'Gizlilik Politikası - Tall Soft',
    description:
      'Tall Soft web sitesi ve e-dönüşüm hizmetlerinde kişisel bilgilerin gizliliği, SSL/güvenlik standartları ve üçüncü taraf veri koruma ilkeleri.',
    canonicalPath: '#/gizlilik-politikasi',
  },
  iade: {
    title: 'İptal ve İade Politikası - Tall Soft',
    description:
      'Tall Soft e-İmza, USB token, kart okuyucu ve dijital hizmet siparişlerinde 10 günlük yazılı iade talebi ve iptal koşulları.',
    canonicalPath: '#/iade-ve-iptal-politikasi',
  },
  kargo: {
    title: 'Kargo ve Teslimat Politikası - Tall Soft',
    description:
      'Türkiye’nin 81 ili ve 973 ilçesine aynı gün sigortalı kargo, Konya merkez ilçelerinde ofisten 15 dakikada elden teslim koşulları.',
    canonicalPath: '#/kargo-ve-teslimat-politikasi',
  },
  'entegre-yonetim': {
    title: 'Entegre Yönetim Sistemi Politikası - Tall Soft',
    description:
      'ISO 9001, ISO 27001, ISO 22301, ISO 14001 ve ISO 45001 ilkelerine uyumlu Tall Soft Entegre Yönetim Sistemi (EYS) politikası.',
    canonicalPath: '#/entegre-yonetim-sistemi',
  },
  'veri-imha': {
    title: 'Kişisel Veri Saklama ve İmha Politikası - Tall Soft',
    description:
      'KVKK ve GDPR uyumlu kişisel veri saklama süreleri, periyodik imha takvimi ve güvenli silme/yok etme/anonimleştirme yöntemleri.',
    canonicalPath: '#/veri-imha-politikasi',
  },
  cerez: {
    title: 'Çerez Politikası - Tall Soft',
    description:
      'Tall Soft web sitesinde kullanılan zorunlu, işlevsel, analitik ve tercih çerezleri ile tarayıcı çerez yönetim rehberi.',
    canonicalPath: '#/cerez-politikasi',
  },
  'firsat-esitligi': {
    title: 'Toplumsal Fırsat Eşitliği Politikası - Tall Soft',
    description:
      'Tall Soft’un ayrımcılık karşıtlığı, kapsayıcılık, dijital erişilebilirlik ve 81 il genelinde eşit hizmet sunumu ilkeleri.',
    canonicalPath: '#/toplumsal-firsat-esitligi',
  },
  admin: {
    title: 'Operasyon - Tall Soft',
    description: 'Tall Soft dahili operasyon ve yönetim paneli.',
    canonicalPath: '#/operasyon',
    robots: 'noindex, nofollow',
  },
};

export function buildBlogListJsonLd(totalCount: number): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/#/blog`,
        url: `${SITE_URL}/#/blog`,
        name: `Tall Soft Blog — 81 İl ve 973 İlçe Dahil ${totalCount} Rehber`,
        description:
          'Türkiye’nin 81 ili ve 973 ilçesi için e-İmza, e-Fatura, e-Arşiv, Mali Mühür, KEP ve teknik kurulum rehberleri.',
        inLanguage: 'tr',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/#/blog` },
        ],
      },
    ],
  };
}

export interface BlogArticleSeoInput {
  slug: string;
  title: string;
  excerpt: string;
  dateIso: string;
  author: string;
  categoryLabel: string;
  image: string;
  imageAlt: string;
  location?: {
    kind: 'province' | 'district';
    plateCode: string;
    provinceName: string;
    districtName?: string;
    region: string;
  };
}

export function buildBlogArticleJsonLd(post: BlogArticleSeoInput): Record<string, unknown> {
  const articleUrl = `${SITE_URL}/#/blog/${post.slug}`;
  const imageUrl = resolveAbsoluteUrl(post.image);

  const spatialCoverage = post.location
    ? {
        '@type': 'Place',
        name: post.location.districtName
          ? `${post.location.districtName}, ${post.location.provinceName}, Türkiye`
          : `${post.location.provinceName}, Türkiye`,
        address: {
          '@type': 'PostalAddress',
          addressLocality: post.location.districtName ?? post.location.provinceName,
          addressRegion: post.location.provinceName,
          addressCountry: 'TR',
        },
      }
    : {
        '@type': 'Country',
        name: 'Türkiye',
      };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${articleUrl}#article`,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': articleUrl,
        },
        headline: post.title,
        description: post.excerpt,
        image: [imageUrl],
        datePublished: `${post.dateIso}T09:00:00+03:00`,
        dateModified: `${post.dateIso}T09:00:00+03:00`,
        inLanguage: 'tr',
        articleSection: post.categoryLabel,
        spatialCoverage,
        author: {
          '@type': 'Person',
          name: post.author === 'TALLSOFT Ekibi' ? 'Abdurrahman Şimşek' : post.author,
          worksFor: { '@id': `${SITE_URL}/#organization` },
        },
        publisher: {
          '@id': `${SITE_URL}/#organization`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/#/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: articleUrl },
        ],
      },
    ],
  };
}
