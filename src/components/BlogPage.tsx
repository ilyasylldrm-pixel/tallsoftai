import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  MapPin,
  Search,
  Tag,
} from 'lucide-react';
import rawBlogPosts from '../data/tallsoftBlogPosts.json';
import {
  ENRICHED_KONYA_DISTRICT_POSTS,
  OTHER_TURKEY_DISTRICT_BLOG_POSTS,
  TURKEY_PROVINCE_BLOG_POSTS,
  TURKEY_PROVINCES,
  getDistrictSlug,
  getPostBlocks,
  getProvinceSlug,
  type BlogLocationMeta,
} from '../data/turkiyeBlogPosts';
import { ResilientImage } from './ResilientImage';
import { applySeo, buildBlogArticleJsonLd, buildBlogListJsonLd } from '../utils/seo';

export type BlogCategoryId =
  | 'all'
  | 'il-rehberleri'
  | 'ilce-rehberleri'
  | 'konya-ilceleri'
  | 'e-imza'
  | 'kurulum'
  | 'mali-muhur'
  | 'e-fatura'
  | 'mobil-imza';

export type BlogContentBlock =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] };

export interface BlogPost {
  id: string;
  slug: string;
  category: Exclude<BlogCategoryId, 'all'>;
  categoryLabel: string;
  title: string;
  excerpt: string;
  date: string;
  dateIso: string;
  readTime: string;
  author: string;
  image: string;
  imageAlt: string;
  sourceUrl: string;
  relatedProductId: 'e-imza' | 'e-fatura' | 'mali-muhur' | 'kep';
  relatedProductLabel: string;
  blocks: BlogContentBlock[];
  resolveBlocks?: () => BlogContentBlock[];
  location?: BlogLocationMeta;
  searchText?: string;
}

export const BLOG_POSTS: BlogPost[] = [
  ...(rawBlogPosts as BlogPost[]),
  ...ENRICHED_KONYA_DISTRICT_POSTS,
  ...TURKEY_PROVINCE_BLOG_POSTS,
  ...OTHER_TURKEY_DISTRICT_BLOG_POSTS,
];

const BLOG_POST_BY_SLUG = new Map<string, BlogPost>(BLOG_POSTS.map((p) => [p.slug, p]));

const BLOG_CATEGORIES: { id: BlogCategoryId; label: string }[] = [
  { id: 'all', label: 'Tüm Yazılar' },
  { id: 'il-rehberleri', label: '81 İl Rehberi' },
  { id: 'ilce-rehberleri', label: 'İlçe Rehberleri' },
  { id: 'konya-ilceleri', label: 'Konya İlçeleri' },
  { id: 'e-imza', label: 'e-İmza Rehberi' },
  { id: 'kurulum', label: 'Kurulum & Teknik Rehber' },
  { id: 'mali-muhur', label: 'Mali Mühür' },
  { id: 'e-fatura', label: 'e-Fatura & e-Belge' },
  { id: 'mobil-imza', label: 'Mobil İmza' },
];

const POSTS_PER_PAGE = 12;

function getPaginationItems(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const items: (number | 'ellipsis')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) items.push('ellipsis');
  for (let p = start; p <= end; p++) items.push(p);
  if (end < total - 1) items.push('ellipsis');
  items.push(total);
  return items;
}

interface BlogPageProps {
  initialSlug?: string;
  onBackHome: () => void;
  onNavigateProduct: (productId: string) => void;
  onNavigateContact: (presetPackage?: string) => void;
}

export function BlogPage({
  initialSlug,
  onBackHome,
  onNavigateProduct,
  onNavigateContact,
}: BlogPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<BlogCategoryId>('all');
  const [selectedProvince, setSelectedProvince] = useState<string>('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSlug, setActiveSlug] = useState<string | null>(initialSlug ?? null);
  const [currentPageNum, setCurrentPageNum] = useState(1);
  const [showAllPosts, setShowAllPosts] = useState(false);

  const activePost = useMemo(
    () => (activeSlug ? BLOG_POST_BY_SLUG.get(activeSlug) ?? null : null),
    [activeSlug],
  );

  const activeBlocks = useMemo(
    () => (activePost ? getPostBlocks(activePost) : []),
    [activePost],
  );

  useEffect(() => {
    if (activePost) {
      applySeo({
        title: `${activePost.title} - Tall Soft`,
        description: activePost.excerpt,
        canonicalPath: `#/blog/${activePost.slug}`,
        ogType: 'article',
        ogImage: activePost.image,
        ogImageAlt: activePost.imageAlt,
        articlePublishedTime: `${activePost.dateIso}T09:00:00+03:00`,
        articleModifiedTime: `${activePost.dateIso}T09:00:00+03:00`,
        articleSection: activePost.categoryLabel,
        jsonLd: buildBlogArticleJsonLd({
          slug: activePost.slug,
          title: activePost.title,
          excerpt: activePost.excerpt,
          dateIso: activePost.dateIso,
          author: activePost.author,
          categoryLabel: activePost.categoryLabel,
          image: activePost.image,
          imageAlt: activePost.imageAlt,
          location: activePost.location
            ? {
                kind: activePost.location.kind,
                plateCode: activePost.location.plateCode,
                provinceName: activePost.location.provinceName,
                districtName: activePost.location.districtName,
                region: activePost.location.region,
              }
            : undefined,
        }),
      });
    } else {
      applySeo({
        title: `Blog: e-İmza, e-Fatura, Mali Mühür ve 81 İl / 973 İlçe Rehberleri - Tall Soft`,
        description: `Türkiye’nin 81 ili ve 973 ilçesi dahil toplam ${BLOG_POSTS.length} güncel e-İmza, e-Fatura, e-Arşiv, Mali Mühür, KEP ve kurulum rehberi.`,
        canonicalPath: '#/blog',
        ogType: 'website',
        jsonLd: buildBlogListJsonLd(BLOG_POSTS.length),
      });
    }
  }, [activePost]);

  const selectedProvinceRecord = useMemo(
    () => (selectedProvince ? TURKEY_PROVINCES.find((p) => p.slug === selectedProvince) ?? null : null),
    [selectedProvince],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<BlogCategoryId, number> = {
      all: BLOG_POSTS.length,
      'il-rehberleri': 0,
      'ilce-rehberleri': 0,
      'konya-ilceleri': 0,
      'e-imza': 0,
      kurulum: 0,
      'mali-muhur': 0,
      'e-fatura': 0,
      'mobil-imza': 0,
    };
    for (const post of BLOG_POSTS) {
      counts[post.category] = (counts[post.category] || 0) + 1;
      if (post.category === 'konya-ilceleri') {
        counts['ilce-rehberleri'] += 1;
      }
    }
    return counts;
  }, []);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return BLOG_POSTS.filter((post) => {
      const matchesCategory =
        selectedCategory === 'all' ||
        post.category === selectedCategory ||
        (selectedCategory === 'ilce-rehberleri' && post.location?.kind === 'district');
      if (!matchesCategory) return false;

      if (selectedProvince) {
        if (!post.location || post.location.provinceSlug !== selectedProvince) return false;
      }
      if (selectedDistrict) {
        if (!post.location || post.location.districtSlug !== selectedDistrict) return false;
      }

      if (!q) return true;
      if (post.searchText) {
        if (post.searchText.includes(q)) return true;
      }
      if (post.title.toLocaleLowerCase('tr-TR').includes(q)) return true;
      if (post.excerpt.toLocaleLowerCase('tr-TR').includes(q)) return true;
      if (post.categoryLabel.toLocaleLowerCase('tr-TR').includes(q)) return true;
      if (post.blocks.length > 0) {
        return post.blocks.some((block) => {
          if (block.type === 'h2' || block.type === 'h3' || block.type === 'p') {
            return block.text.toLocaleLowerCase('tr-TR').includes(q);
          }
          return false;
        });
      }
      return false;
    });
  }, [selectedCategory, selectedProvince, selectedDistrict, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  const safePage = Math.min(currentPageNum, totalPages);
  const canShowAll = filteredPosts.length > POSTS_PER_PAGE && filteredPosts.length <= 120;
  const visiblePosts =
    showAllPosts && canShowAll
      ? filteredPosts
      : filteredPosts.slice((safePage - 1) * POSTS_PER_PAGE, safePage * POSTS_PER_PAGE);

  const openArticle = (slug: string) => {
    setActiveSlug(slug);
    window.history.pushState(null, '', `#/blog/${slug}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const backToList = () => {
    setActiveSlug(null);
    window.history.pushState(null, '', '#/blog');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const scrollToHeading = (headingId: string) => {
    const el = document.getElementById(headingId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (activePost) {
    const h2Headings = activeBlocks
      .map((block, index) => (block.type === 'h2' ? { id: `bolum-${index}`, text: block.text } : null))
      .filter((item): item is { id: string; text: string } => item !== null);

    const relatedPosts: BlogPost[] = [];
    for (const p of BLOG_POSTS) {
      if (p.id === activePost.id) continue;
      if (p.category === activePost.category) {
        relatedPosts.push(p);
        if (relatedPosts.length >= 3) break;
      }
    }
    if (relatedPosts.length < 3) {
      for (const p of BLOG_POSTS) {
        if (p.id === activePost.id || relatedPosts.some((r) => r.id === p.id)) continue;
        relatedPosts.push(p);
        if (relatedPosts.length >= 3) break;
      }
    }

    const activeProvinceRecord = activePost.location
      ? TURKEY_PROVINCES.find((p) => p.slug === activePost.location?.provinceSlug) ?? null
      : null;

    return (
      <div className="bg-white">
        <article className="pt-8 pb-16 sm:pt-12 sm:pb-20">
          <div className="max-w-[920px] mx-auto px-4 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <button
                type="button"
                onClick={backToList}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#564fcc] hover:text-[#161433] transition-colors"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Tüm Blog Yazılarına Dön ({BLOG_POSTS.length})</span>
              </button>

              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4c45b3] bg-[#f0efff] border border-[#d3d0ff] rounded-lg px-2.5 py-1">
                <Tag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{activePost.categoryLabel}</span>
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.025em] text-[#161433] leading-[1.16]">
              {activePost.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-500 pb-6 border-b border-[#e2e0ff]">
              <span className="font-medium text-[#161433]">{activePost.author}</span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#564fcc]" aria-hidden="true" />
                <span>{activePost.date}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#564fcc]" aria-hidden="true" />
                <span>{activePost.readTime}</span>
              </span>
            </div>

            {/* Cover Image */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#d3d0ff] bg-[#f8f7ff] aspect-[16/9]">
              <ResilientImage
                src={activePost.image}
                alt={activePost.imageAlt}
                fallbackTitle={activePost.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Table of Contents */}
            {h2Headings.length >= 3 && (
              <nav
                aria-label="İçindekiler"
                className="mt-7 rounded-2xl bg-[#f8f7ff] border border-[#d3d0ff] p-5 sm:p-6"
              >
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#161433] mb-3">
                  <List className="w-4 h-4 text-[#564fcc] shrink-0" aria-hidden="true" />
                  <span>İçindekiler</span>
                </div>
                <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-700">
                  {h2Headings.map((item, idx) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => scrollToHeading(item.id)}
                        className="text-left hover:text-[#564fcc] transition-colors leading-snug"
                      >
                        <span className="font-mono text-[#564fcc] mr-1.5">{idx + 1}.</span>
                        {item.text}
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            {/* Structured Article Content */}
            <div className="mt-8 space-y-4">
              {activeBlocks.map((block, index) => {
                if (block.type === 'h2') {
                  return (
                    <h2
                      key={`b-${index}`}
                      id={`bolum-${index}`}
                      className="scroll-mt-24 pt-5 first:pt-0 font-display text-xl sm:text-2xl font-bold tracking-[-0.015em] text-[#161433]"
                    >
                      {block.text}
                    </h2>
                  );
                }

                if (block.type === 'h3') {
                  return (
                    <h3
                      key={`b-${index}`}
                      className="pt-2 font-display text-base sm:text-lg font-bold text-[#161433]"
                    >
                      {block.text}
                    </h3>
                  );
                }

                if (block.type === 'p') {
                  return (
                    <p
                      key={`b-${index}`}
                      className="text-sm sm:text-[15px] leading-relaxed text-slate-700"
                    >
                      {block.text}
                    </p>
                  );
                }

                if (block.type === 'ul') {
                  return (
                    <ul
                      key={`b-${index}`}
                      className="space-y-2 rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5"
                    >
                      {block.items.map((item, i) => (
                        <li
                          key={`li-${index}-${i}`}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-[#161433]"
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-[#564fcc] mt-2 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  );
                }

                if (block.type === 'ol') {
                  return (
                    <ol
                      key={`b-${index}`}
                      className="space-y-2.5 rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-4 sm:p-5"
                    >
                      {block.items.map((item, i) => (
                        <li
                          key={`oli-${index}-${i}`}
                          className="flex items-start gap-3 text-sm leading-relaxed text-[#161433]"
                        >
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#e2e0ff] text-[#4c45b3] font-mono text-xs font-bold shrink-0 mt-0.5">
                            {i + 1}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ol>
                  );
                }

                if (block.type === 'table') {
                  return (
                    <div
                      key={`b-${index}`}
                      className="my-5 overflow-x-auto rounded-xl border border-[#d3d0ff] bg-white"
                    >
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        {block.headers.length > 0 && (
                          <thead>
                            <tr className="bg-[#f0efff] border-b border-[#d3d0ff] text-[#161433]">
                              {block.headers.map((head, hi) => (
                                <th
                                  key={`th-${index}-${hi}`}
                                  className="px-4 py-3 font-semibold whitespace-nowrap"
                                >
                                  {head}
                                </th>
                              ))}
                            </tr>
                          </thead>
                        )}
                        <tbody className="divide-y divide-[#e2e0ff]">
                          {block.rows.map((row, ri) => (
                            <tr
                              key={`tr-${index}-${ri}`}
                              className={ri % 2 === 1 ? 'bg-[#f8f7ff]/60' : 'bg-white'}
                            >
                              {row.map((cell, ci) => (
                                <td
                                  key={`td-${index}-${ri}-${ci}`}
                                  className={`px-4 py-3 leading-relaxed ${
                                    ci === 0 ? 'font-semibold text-[#161433]' : 'text-slate-700'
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
                  );
                }

                return null;
              })}
            </div>

            {/* Province / District Directory Navigation */}
            {activeProvinceRecord && (
              <div className="mt-10 rounded-2xl bg-[#f8f7ff] border border-[#d3d0ff] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#564fcc] shrink-0" aria-hidden="true" />
                    <h2 className="font-display text-base sm:text-lg font-bold text-[#161433]">
                      {activeProvinceRecord.name} ({String(activeProvinceRecord.plate).padStart(2, '0')}) —{' '}
                      {activeProvinceRecord.districts.length} İlçe Rehberi
                    </h2>
                  </div>
                  {activePost.location?.kind === 'district' && (
                    <button
                      type="button"
                      onClick={() => openArticle(getProvinceSlug(activeProvinceRecord.slug))}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#564fcc] hover:text-[#161433] transition-colors"
                    >
                      <span>{activeProvinceRecord.name} İl Rehberi</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {activeProvinceRecord.districts.map(([distName, distSlug]) => {
                    const targetSlug = getDistrictSlug(activeProvinceRecord.slug, distSlug);
                    const isCurrent = targetSlug === activePost.slug;
                    return (
                      <button
                        key={distSlug}
                        type="button"
                        onClick={() => openArticle(targetSlug)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          isCurrent
                            ? 'bg-[#564fcc] text-white border-[#564fcc]'
                            : 'bg-white text-[#161433] border-[#d3d0ff] hover:border-[#6c63ff] hover:text-[#564fcc]'
                        }`}
                      >
                        {distName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bottom Action Box */}
            <div className="mt-10 rounded-2xl bg-[#f0efff]/80 border border-[#d3d0ff] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#564fcc]">TALLSOFT Çözüm Desteği</p>
                <h3 className="mt-1 font-display text-lg sm:text-xl font-bold text-[#161433]">
                  Süreçlerinizi aynı gün uzman ekibimizle tamamlayın
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  Başvuru, kurulum ve aktivasyon adımları için hemen ürün sayfasını inceleyin veya
                  bizimle iletişime geçin.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigateProduct(activePost.relatedProductId)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] text-white text-sm font-semibold transition-colors"
                >
                  <span>{activePost.relatedProductLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateContact(activePost.title)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-white hover:bg-[#e2e0ff]/60 border border-[#c4c1ff] text-[#161433] text-sm font-semibold transition-colors"
                >
                  <span>Bilgi Al</span>
                </button>
              </div>
            </div>
          </div>
        </article>

        {/* Related Articles */}
        <section className="py-12 sm:py-16 bg-[#f8f7ff] border-t border-[#e2e0ff]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#161433] mb-6">
              Diğer Blog Yazıları
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white border border-[#d3d0ff] rounded-2xl overflow-hidden flex flex-col hover:border-[#6c63ff] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => openArticle(post.slug)}
                    className="aspect-[16/9] bg-[#f8f7ff] border-b border-[#e2e0ff] overflow-hidden w-full"
                  >
                    <ResilientImage
                      src={post.image}
                      alt={post.imageAlt}
                      fallbackTitle={post.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <div className="p-5 flex flex-col flex-1">
                    <span className="text-xs font-semibold text-[#564fcc]">
                      {post.categoryLabel}
                    </span>
                    <h3 className="mt-1.5 font-display text-base font-bold text-[#161433] leading-snug">
                      <button
                        type="button"
                        onClick={() => openArticle(post.slug)}
                        className="text-left hover:text-[#564fcc] transition-colors"
                      >
                        {post.title}
                      </button>
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-3 flex-1">
                      {post.excerpt}
                    </p>
                    <button
                      type="button"
                      onClick={() => openArticle(post.slug)}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#564fcc] hover:text-[#161433] transition-colors"
                    >
                      <span>Devamını Oku</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="bg-white">
      {/* Page Hero */}
      <section className="pt-8 pb-10 sm:pt-12 sm:pb-12 bg-[#f8f7ff] border-b border-[#e2e0ff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#564fcc] hover:text-[#161433] transition-colors mb-5"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Ana Sayfaya Dön</span>
          </button>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#564fcc]">
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>TALLSOFT Blog · 81 İl ve 973 İlçe Dahil {BLOG_POSTS.length} Güncel Rehber Yazısı</span>
            </div>
            <h1 className="mt-2.5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.025em] text-[#161433] leading-[1.12]">
              e-İmza, e-Fatura, Mali Mühür ve Türkiye İl / İlçe Rehberleri
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-600">
              Türkiye’nin 81 ili ve 973 ilçesinin tamamını kapsayan yerel rehberlerin yanı sıra
              başvuru, yenileme, sürücü kurulumu, PIN bloke kaldırma, PDF imzalama, Mali Mühür ve
              e-Fatura süreçlerine dair TALLSOFT uzman ekibinin hazırladığı tüm güncel içerikler.
            </p>
          </div>

          {/* Filter & Search Toolbar */}
          <div className="mt-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {BLOG_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(category.id);
                      setCurrentPageNum(1);
                      setShowAllPosts(false);
                    }}
                    className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                      isActive
                        ? 'bg-[#564fcc] text-white border-[#564fcc]'
                        : 'bg-white text-slate-700 border-[#d3d0ff] hover:border-[#6c63ff] hover:text-[#161433]'
                    }`}
                  >
                    <span>{category.label}</span>
                    <span
                      className={`ml-1.5 font-mono text-xs ${
                        isActive ? 'text-white/85' : 'text-slate-400'
                      }`}
                    >
                      ({categoryCounts[category.id]})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
              <div className="lg:col-span-3">
                <select
                  value={selectedProvince}
                  onChange={(e) => {
                    const nextProv = e.target.value;
                    setSelectedProvince(nextProv);
                    setSelectedDistrict('');
                    setCurrentPageNum(1);
                    setShowAllPosts(false);
                  }}
                  aria-label="İl seçin"
                  className="w-full px-3.5 py-2.5 min-h-[42px] bg-white border border-[#c4c1ff] focus:outline-none focus:border-[#564fcc] focus:ring-2 focus:ring-[#6c63ff]/25 rounded-xl text-sm text-[#161433]"
                >
                  <option value="">Tüm İller (81 İl)</option>
                  {TURKEY_PROVINCES.map((prov) => (
                    <option key={prov.plate} value={prov.slug}>
                      {String(prov.plate).padStart(2, '0')} - {prov.name} ({prov.districts.length} ilçe)
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <select
                  value={selectedDistrict}
                  disabled={!selectedProvinceRecord}
                  onChange={(e) => {
                    setSelectedDistrict(e.target.value);
                    setCurrentPageNum(1);
                    setShowAllPosts(false);
                  }}
                  aria-label="İlçe seçin"
                  className="w-full px-3.5 py-2.5 min-h-[42px] bg-white border border-[#c4c1ff] focus:outline-none focus:border-[#564fcc] focus:ring-2 focus:ring-[#6c63ff]/25 rounded-xl text-sm text-[#161433] disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed"
                >
                  <option value="">
                    {selectedProvinceRecord
                      ? `Tüm ${selectedProvinceRecord.name} İlçeleri (${selectedProvinceRecord.districts.length})`
                      : 'Önce İl Seçiniz'}
                  </option>
                  {selectedProvinceRecord?.districts.map(([distName, distSlug]) => (
                    <option key={distSlug} value={distSlug}>
                      {distName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative sm:col-span-2 lg:col-span-6">
                <Search
                  className="pointer-events-none w-4 h-4 text-[#564fcc] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPageNum(1);
                    setShowAllPosts(false);
                  }}
                  placeholder={`İl, ilçe, plaka veya konu ara (${BLOG_POSTS.length} yazı)...`}
                  aria-label="Blog yazılarında ara"
                  className="w-full pl-10 pr-4 py-2.5 min-h-[42px] bg-white border border-[#c4c1ff] focus:outline-none focus:border-[#564fcc] focus:ring-2 focus:ring-[#6c63ff]/25 rounded-xl text-sm text-[#161433] placeholder:text-slate-400"
                />
              </div>
            </div>

            {(selectedProvince || selectedDistrict || searchQuery || selectedCategory !== 'all') && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500">Aktif filtreler:</span>
                {selectedProvinceRecord && (
                  <button
                    type="button"
                    onClick={() => openArticle(getProvinceSlug(selectedProvinceRecord.slug))}
                    className="inline-flex items-center gap-1 font-semibold text-[#564fcc] hover:text-[#161433] bg-[#f0efff] border border-[#d3d0ff] rounded-lg px-2.5 py-1 transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{selectedProvinceRecord.name} İl Rehberini Aç</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSelectedProvince('');
                    setSelectedDistrict('');
                    setSearchQuery('');
                    setCurrentPageNum(1);
                    setShowAllPosts(false);
                  }}
                  className="font-semibold text-slate-600 hover:text-[#161433] underline underline-offset-2 ml-1"
                >
                  Filtreleri Temizle
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Posts Grid */}
      <section className="py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-slate-600">
            <p>
              Toplam <strong className="font-semibold text-[#161433]">{filteredPosts.length}</strong>{' '}
              yazı listeleniyor
              {!(showAllPosts && canShowAll) && totalPages > 1 && (
                <span>
                  {' '}
                  (Sayfa {safePage} / {totalPages})
                </span>
              )}
            </p>
            {canShowAll && (
              <button
                type="button"
                onClick={() => {
                  setShowAllPosts((prev) => !prev);
                  setCurrentPageNum(1);
                }}
                className="font-semibold text-[#564fcc] hover:text-[#161433] transition-colors"
              >
                {showAllPosts
                  ? 'Sayfalandırılmış Görünüme Geç'
                  : `Tümünü Tek Sayfada Göster (${filteredPosts.length})`}
              </button>
            )}
          </div>

          {visiblePosts.length === 0 ? (
            <div className="rounded-2xl bg-[#f8f7ff] border border-[#d3d0ff] p-10 text-center">
              <p className="font-display text-lg font-bold text-[#161433]">
                Aramanızla eşleşen yazı bulunamadı.
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Farklı bir anahtar kelime deneyebilir veya tüm kategorileri görüntüleyebilirsiniz.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedProvince('');
                  setSelectedDistrict('');
                  setSearchQuery('');
                  setCurrentPageNum(1);
                  setShowAllPosts(false);
                }}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] text-white text-sm font-semibold transition-colors"
              >
                Tüm Yazıları Göster
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {visiblePosts.map((post) => (
                  <article
                    key={post.id}
                    className="bg-white border border-[#d3d0ff] hover:border-[#6c63ff] rounded-2xl overflow-hidden flex flex-col transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => openArticle(post.slug)}
                      className="aspect-[16/9] bg-[#f8f7ff] border-b border-[#e2e0ff] overflow-hidden w-full"
                    >
                      <ResilientImage
                        src={post.image}
                        alt={post.imageAlt}
                        fallbackTitle={post.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </button>

                    <div className="p-5 sm:p-6 flex flex-col flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-[#564fcc]">{post.categoryLabel}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{post.readTime}</span>
                        </span>
                      </div>

                      <h2 className="mt-2.5 font-display text-base sm:text-lg font-bold text-[#161433] leading-snug">
                        <button
                          type="button"
                          onClick={() => openArticle(post.slug)}
                          className="text-left hover:text-[#564fcc] transition-colors"
                        >
                          {post.title}
                        </button>
                      </h2>

                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600 line-clamp-3 flex-1">
                        {post.excerpt}
                      </p>

                      <div className="mt-5 pt-4 border-t border-[#e2e0ff] flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                          <Calendar className="w-3.5 h-3.5 text-[#564fcc]" aria-hidden="true" />
                          <span>{post.date}</span>
                        </span>

                        <button
                          type="button"
                          onClick={() => openArticle(post.slug)}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#564fcc] hover:text-[#161433] transition-colors"
                        >
                          <span>Yazıyı Oku</span>
                          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination Controls */}
              {!(showAllPosts && canShowAll) && totalPages > 1 && (
                <nav
                  aria-label="Blog sayfalandırma"
                  className="mt-10 flex flex-wrap items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => {
                      setCurrentPageNum((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#d3d0ff] bg-white text-sm font-semibold text-[#161433] hover:border-[#6c63ff] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Önceki</span>
                  </button>

                  {getPaginationItems(safePage, totalPages).map((item, idx) =>
                    item === 'ellipsis' ? (
                      <span
                        key={`el-${idx}`}
                        className="px-2 text-sm font-semibold text-slate-400 select-none"
                        aria-hidden="true"
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          setCurrentPageNum(item);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`min-w-[40px] h-10 px-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                          item === safePage
                            ? 'bg-[#564fcc] text-white border-[#564fcc]'
                            : 'bg-white text-[#161433] border-[#d3d0ff] hover:border-[#6c63ff]'
                        }`}
                      >
                        {item}
                      </button>
                    ),
                  )}

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => {
                      setCurrentPageNum((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#d3d0ff] bg-white text-sm font-semibold text-[#161433] hover:border-[#6c63ff] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <span>Sonraki</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
