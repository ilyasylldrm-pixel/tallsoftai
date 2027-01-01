import { useCallback, useEffect, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Star,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/tallsoftData';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

const PRIMARY_BUSINESS_QUERY = 'Tall Soft, Selçuklu, Konya';
const FALLBACK_BUSINESS_QUERY = 'Tall Soft Bilişim, Hazım Uluşahin İş Merkezi, Konya';

const AUTO_ROTATE_MS = 5000;
const AUTO_REFRESH_MS = 15 * 60 * 1000;

interface GoogleReviewItem {
  id: string;
  rating: number;
  text: string;
  publishTimestamp: number | null;
  relativePublishTimeDescription: string;
  authorName: string;
  authorUri: string;
  authorPhotoUri: string;
}

interface GoogleBusinessReviewsData {
  displayName: string;
  rating: number | null;
  userRatingCount: number | null;
  googleMapsURI: string;
  reviews: GoogleReviewItem[];
  fetchedAt: string;
}

interface RawGooglePlaceReview {
  rating?: number | null;
  text?: string | null;
  publishTime?: Date | string | number | null;
  relativePublishTimeDescription?: string | null;
  authorAttribution?: {
    displayName?: string | null;
    uri?: string | null;
    photoURI?: string | null;
  } | null;
}

function parseRelativeTimeFallbackMs(desc: string): number | null {
  const normalized = desc.trim().toLocaleLowerCase('tr-TR');
  if (!normalized) return null;

  const now = Date.now();
  if (
    normalized.includes('şimdi') ||
    normalized.includes('az önce') ||
    normalized.includes('just now')
  ) {
    return now;
  }
  if (normalized.includes('dün') || normalized.includes('yesterday')) {
    return now - 24 * 60 * 60 * 1000;
  }

  const numMatch = normalized.match(/\d+/);
  const amount = numMatch ? Number.parseInt(numMatch[0], 10) : 1;
  if (!Number.isFinite(amount) || amount <= 0) return null;

  const MINUTE = 60 * 1000;
  const HOUR = 60 * MINUTE;
  const DAY = 24 * HOUR;
  const WEEK = 7 * DAY;
  const MONTH = 30 * DAY;
  const YEAR = 365 * DAY;

  if (normalized.includes('saniye') || normalized.includes('second')) return now - amount * 1000;
  if (normalized.includes('dakika') || normalized.includes('minute')) return now - amount * MINUTE;
  if (normalized.includes('saat') || normalized.includes('hour')) return now - amount * HOUR;
  if (normalized.includes('gün') || normalized.includes('day')) return now - amount * DAY;
  if (normalized.includes('hafta') || normalized.includes('week')) return now - amount * WEEK;
  if (normalized.includes('ay') || normalized.includes('month')) return now - amount * MONTH;
  if (
    normalized.includes('yıl') ||
    normalized.includes('sene') ||
    normalized.includes('year')
  ) {
    return now - amount * YEAR;
  }

  return null;
}

function extractReviewTimestamp(rev: RawGooglePlaceReview): number | null {
  const rawTime = rev.publishTime;
  if (rawTime instanceof Date) {
    const ms = rawTime.getTime();
    if (!Number.isNaN(ms)) return ms;
  } else if (typeof rawTime === 'number' && Number.isFinite(rawTime)) {
    return rawTime < 1e12 ? rawTime * 1000 : rawTime;
  } else if (typeof rawTime === 'string' && rawTime.trim()) {
    const parsed = Date.parse(rawTime);
    if (!Number.isNaN(parsed)) return parsed;
  }

  if (rev.relativePublishTimeDescription) {
    return parseRelativeTimeFallbackMs(rev.relativePublishTimeDescription);
  }

  return null;
}

function getAuthorInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'G';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatTimeTR(date: Date): string {
  return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

function useVisibleCardCount(): number {
  const [count, setCount] = useState<number>(() => {
    if (typeof window === 'undefined') return 3;
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 768) return 2;
    return 1;
  });

  useEffect(() => {
    const update = () => {
      if (window.innerWidth >= 1024) setCount(3);
      else if (window.innerWidth >= 768) setCount(2);
      else setCount(1);
    };
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return count;
}

function StarRatingRow({ rating }: { rating: number }) {
  const rounded = Math.round(rating);
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`5 üzerinden ${rating.toFixed(1)} puan`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-3.5 h-3.5 ${
            star <= rounded
              ? 'fill-[#f59e0b] text-[#f59e0b]'
              : 'fill-transparent text-[#c4c1ff]'
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

function AuthorAvatar({ name, photoUri }: { name: string; photoUri: string }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!photoUri || imgFailed) {
    return (
      <div
        aria-hidden="true"
        className="w-8 h-8 rounded-full bg-[#f0efff] border border-[#d3d0ff] flex items-center justify-center text-[11px] font-semibold text-[#4c45b3] shrink-0"
      >
        {getAuthorInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={photoUri}
      alt={name}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setImgFailed(true)}
      className="w-8 h-8 rounded-full object-cover border border-[#d3d0ff] shrink-0"
    />
  );
}

function GoogleReviewsLiveContent() {
  const placesLibrary = useMapsLibrary('places');
  const visibleCount = useVisibleCardCount();
  const [data, setData] = useState<GoogleBusinessReviewsData | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [refreshToken, setRefreshToken] = useState(0);

  const [startIndex, setStartIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const inFlightRef = useRef<{
    key: string;
    promise: Promise<GoogleBusinessReviewsData>;
  } | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const hasLoadedOnceRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Periodic automatic live refresh of Google reviews while tab is visible
  useEffect(() => {
    if (!placesLibrary) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setRefreshToken((prev) => prev + 1);
      }
    }, AUTO_REFRESH_MS);
    return () => window.clearInterval(interval);
  }, [placesLibrary]);

  useEffect(() => {
    if (!placesLibrary) return;
    const requestKey = `${PRIMARY_BUSINESS_QUERY}#${refreshToken}`;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    if (hasLoadedOnceRef.current) {
      setIsRefreshing(true);
    } else {
      setStatus('loading');
    }
    setErrorMessage('');

    const fetchReviews = async (): Promise<GoogleBusinessReviewsData> => {
      const findPlace = async (query: string) => {
        const { places } = await placesLibrary.Place.searchByText({
          textQuery: query,
          fields: [
            'id',
            'displayName',
            'rating',
            'userRatingCount',
            'reviews',
            'googleMapsURI',
          ],
          language: 'tr',
          region: 'TR',
          maxResultCount: 1,
        });
        return places?.[0] ?? null;
      };

      const matched =
        (await findPlace(PRIMARY_BUSINESS_QUERY)) ?? (await findPlace(FALLBACK_BUSINESS_QUERY));

      if (!matched) {
        return {
          displayName: COMPANY_INFO.brandName,
          rating: null,
          userRatingCount: null,
          googleMapsURI: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PRIMARY_BUSINESS_QUERY)}`,
          reviews: [],
          fetchedAt: formatTimeTR(new Date()),
        };
      }

      if (!matched.reviews || matched.reviews.length === 0) {
        try {
          await matched.fetchFields({
            fields: ['displayName', 'rating', 'userRatingCount', 'reviews', 'googleMapsURI'],
          });
        } catch (detailErr) {
          console.error('Google Place fetchFields reviews error:', detailErr);
        }
      }

      const rawReviews: RawGooglePlaceReview[] = Array.isArray(matched.reviews)
        ? (matched.reviews as RawGooglePlaceReview[])
        : [];
      const mappedReviews: GoogleReviewItem[] = rawReviews
        .filter((rev: RawGooglePlaceReview) => Boolean(rev && (rev.text || rev.rating)))
        .map((rev: RawGooglePlaceReview, idx: number) => ({
          id: `${matched.id || 'place'}-review-${idx}`,
          rating: typeof rev.rating === 'number' ? rev.rating : 5,
          text: (rev.text || '').trim(),
          publishTimestamp: extractReviewTimestamp(rev),
          relativePublishTimeDescription: rev.relativePublishTimeDescription || '',
          authorName: rev.authorAttribution?.displayName || 'Google Kullanıcısı',
          authorUri: rev.authorAttribution?.uri || '',
          authorPhotoUri: rev.authorAttribution?.photoURI || '',
        }))
        .sort((a, b) => {
          const timeA = a.publishTimestamp ?? -Infinity;
          const timeB = b.publishTimestamp ?? -Infinity;
          return timeB - timeA;
        });

      return {
        displayName: matched.displayName || COMPANY_INFO.brandName,
        rating: typeof matched.rating === 'number' ? matched.rating : null,
        userRatingCount:
          typeof matched.userRatingCount === 'number' ? matched.userRatingCount : null,
        googleMapsURI:
          matched.googleMapsURI ||
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PRIMARY_BUSINESS_QUERY)}`,
        reviews: mappedReviews,
        fetchedAt: formatTimeTR(new Date()),
      };
    };

    let promise: Promise<GoogleBusinessReviewsData>;
    if (inFlightRef.current && inFlightRef.current.key === requestKey) {
      promise = inFlightRef.current.promise;
    } else {
      promise = fetchReviews();
      inFlightRef.current = { key: requestKey, promise };
    }

    promise
      .then((result) => {
        if (cancelled) return;
        lastFetchedKeyRef.current = requestKey;
        inFlightRef.current = null;
        hasLoadedOnceRef.current = true;
        setData(result);
        setStartIndex(0);
        setStatus('ready');
        setIsRefreshing(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        lastFetchedKeyRef.current = requestKey;
        inFlightRef.current = null;
        setIsRefreshing(false);
        console.error('Google Business reviews fetch error:', err);
        if (!hasLoadedOnceRef.current) {
          setErrorMessage(
            'Google işletme yorumları şu anda yüklenemedi. Lütfen ağ bağlantınızı kontrol edip tekrar deneyin.'
          );
          setStatus('error');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [placesLibrary, refreshToken]);

  const reviews = data?.reviews ?? [];
  const totalReviews = reviews.length;
  const effectiveVisible = Math.min(visibleCount, Math.max(totalReviews, 1));
  const canRotate = totalReviews > effectiveVisible;

  const handleNext = useCallback(() => {
    if (totalReviews <= 1) return;
    setStartIndex((prev) => (prev + 1) % totalReviews);
  }, [totalReviews]);

  const handlePrev = useCallback(() => {
    if (totalReviews <= 1) return;
    setStartIndex((prev) => (prev - 1 + totalReviews) % totalReviews);
  }, [totalReviews]);

  // Automatic single-row carousel rotation
  useEffect(() => {
    if (!canRotate || isPaused || isHoveredOrFocused || prefersReducedMotion) return;
    const timer = window.setInterval(handleNext, AUTO_ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [canRotate, handleNext, isHoveredOrFocused, isPaused, prefersReducedMotion]);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || !canRotate) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(delta) > 44) {
      if (delta > 0) handleNext();
      else handlePrev();
    }
  };

  const fallbackMapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PRIMARY_BUSINESS_QUERY)}`;

  if (status === 'loading') {
    return (
      <div className="mt-4 sm:mt-5 space-y-3.5">
        <div className="h-[62px] rounded-xl bg-white/80 border border-[#d3d0ff] animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-[176px] rounded-xl bg-white/80 border border-[#d3d0ff] animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="mt-4 sm:mt-5 bg-white border border-[#d3d0ff] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-[#564fcc] mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-display text-sm font-semibold text-[#161433]">
              Google Yorumları Yüklenemedi
            </p>
            <p className="mt-0.5 text-xs text-slate-600">{errorMessage}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              lastFetchedKeyRef.current = null;
              setData(null);
              setRefreshToken((prev) => prev + 1);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-medium text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Tekrar Dene</span>
          </button>
          <a
            href={fallbackMapsSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-medium text-[#161433] border border-[#c4c1ff] hover:border-[#6c63ff] hover:bg-[#f0efff] rounded-lg transition-colors whitespace-nowrap"
          >
            <span>Google’da Görüntüle</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#564fcc]" aria-hidden="true" />
          </a>
        </div>
      </div>
    );
  }

  const mapsUri = data?.googleMapsURI || fallbackMapsSearchUrl;

  const visibleReviews: GoogleReviewItem[] =
    totalReviews > 0
      ? Array.from({ length: effectiveVisible }, (_, offset) => {
          return reviews[(startIndex + offset) % totalReviews];
        })
      : [];

  return (
    <div
      className="mt-4 sm:mt-5"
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
    >
      {/* Live Google Rating Summary & Controls Bar */}
      <div className="bg-white border border-[#d3d0ff] rounded-xl px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <div className="flex items-center gap-2.5">
            {data?.rating !== null && data?.rating !== undefined ? (
              <>
                <span className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#161433]">
                  {data.rating.toFixed(1)}
                </span>
                <StarRatingRow rating={data.rating} />
                {data.userRatingCount !== null && (
                  <span className="font-mono tabular-nums text-xs text-slate-600">
                    ({data.userRatingCount} Google yorumu)
                  </span>
                )}
              </>
            ) : (
              <span className="font-display text-base font-semibold text-[#161433]">
                {data?.displayName || COMPANY_INFO.brandName} · Google İşletme Profili
              </span>
            )}
          </div>

          {data?.fetchedAt && (
            <p className="text-[11px] font-mono tabular-nums text-slate-500">
              Son güncelleme {data.fetchedAt}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setRefreshToken((prev) => prev + 1)}
            disabled={isRefreshing}
            aria-label="Google yorumlarını şimdi güncelle"
            className="inline-flex items-center justify-center gap-1.5 px-3 h-9 rounded-lg border border-[#d3d0ff] bg-[#f0efff]/70 hover:bg-[#e2e0ff] text-xs font-medium text-[#2b2866] hover:text-[#161433] transition-colors whitespace-nowrap disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 shrink-0 ${isRefreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Güncelle</span>
          </button>

          {canRotate && (
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? 'Otomatik geçişi başlat' : 'Otomatik geçişi duraklat'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#d3d0ff] bg-[#f0efff]/70 hover:bg-[#e2e0ff] text-[#2b2866] hover:text-[#161433] transition-colors"
              >
                {isPaused ? (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Önceki yorum"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#d3d0ff] bg-[#f0efff]/70 hover:bg-[#e2e0ff] text-[#161433] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Sonraki yorum"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#d3d0ff] bg-[#f0efff]/70 hover:bg-[#e2e0ff] text-[#161433] transition-colors"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <a
            href={mapsUri}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 h-9 text-xs sm:text-[13px] font-medium text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <span>Google’da Tüm Yorumlar</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#e2e0ff]" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Single-Row Auto-Advancing Google Reviews Strip */}
      {visibleReviews.length > 0 ? (
        <>
          <div
            aria-live="polite"
            className="mt-3.5 sm:mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4"
          >
            {visibleReviews.map((review) => (
              <article
                key={review.id}
                className="bg-white border border-[#d3d0ff] rounded-xl p-4 flex flex-col justify-between min-h-[176px] transition-opacity duration-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#e2e0ff]">
                    <StarRatingRow rating={review.rating} />
                    {review.relativePublishTimeDescription && (
                      <span className="text-[11px] text-slate-500 whitespace-nowrap">
                        {review.relativePublishTimeDescription}
                      </span>
                    )}
                  </div>

                  <blockquote className="mt-2.5 text-xs sm:text-[13.5px] leading-[1.58] text-slate-700 line-clamp-4">
                    {review.text
                      ? `“${review.text}”`
                      : 'Müşteri Google üzerinden yıldızlı puanlama bırakmıştır.'}
                  </blockquote>
                </div>

                <footer className="mt-3.5 pt-2.5 border-t border-[#e2e0ff] flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AuthorAvatar name={review.authorName} photoUri={review.authorPhotoUri} />
                    <div className="min-w-0">
                      {review.authorUri ? (
                        <a
                          href={review.authorUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-xs sm:text-[13px] font-semibold text-[#161433] hover:text-[#564fcc] transition-colors truncate"
                        >
                          {review.authorName}
                        </a>
                      ) : (
                        <p className="text-xs sm:text-[13px] font-semibold text-[#161433] truncate">
                          {review.authorName}
                        </p>
                      )}
                      <p className="text-[11px] text-slate-500">Google Yorumu</p>
                    </div>
                  </div>

                  <a
                    href={review.authorUri || mapsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${review.authorName} Google profilini aç`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#564fcc] hover:text-[#161433] hover:bg-[#f0efff] transition-colors shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </footer>
              </article>
            ))}
          </div>

          {/* Compact Progress Dots + Attribution Row */}
          <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="text-[11px] text-slate-500">
              İşletme puanı ve müşteri yorumları Google Maps Platform üzerinden otomatik
              güncellenmektedir · Powered by Google.
            </p>

            {canRotate && (
              <div
                role="tablist"
                aria-label="Yorum sırası"
                className="flex items-center gap-1.5 shrink-0"
              >
                {reviews.map((rev, idx) => {
                  const isActive = idx === startIndex;
                  return (
                    <button
                      key={rev.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`${idx + 1}. yorumdan itibaren göster`}
                      onClick={() => setStartIndex(idx)}
                      className="py-1.5 px-0.5 flex items-center"
                    >
                      <span
                        className={`block h-1.5 rounded-full transition-all duration-200 ${
                          isActive ? 'w-6 bg-[#564fcc]' : 'w-2 bg-[#c4c1ff] hover:bg-[#6c63ff]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="mt-4 bg-white border border-[#d3d0ff] rounded-xl p-4 sm:p-5 text-xs sm:text-sm text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p>
            İşletmeye ait güncel Google yorumlarını doğrudan Google Haritalar profilimizden
            inceleyebilir ve deneyiminizi paylaşabilirsiniz.
          </p>
          <a
            href={mapsUri}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#564fcc] hover:text-[#161433] whitespace-nowrap shrink-0"
          >
            <span>Google Profiline Git</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}

export function GoogleBusinessReviews() {
  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="mt-4 bg-white border border-[#d3d0ff] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-700">
          TALLSOFT hakkında Google Haritalar’da paylaşılan müşteri yorumlarını inceleyin.
        </p>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PRIMARY_BUSINESS_QUERY)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs sm:text-sm font-medium text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <span>Google Yorumlarını Gör</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return <GoogleReviewsLiveContent />;
}
