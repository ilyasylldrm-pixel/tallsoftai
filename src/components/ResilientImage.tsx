import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { normalizeImageSrcKey, useAdminCms } from '../context/AdminCmsContext';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'TALLSOFT Kurumsal Çözümler',
  loading = 'lazy',
}: ResilientImageProps) {
  const { resolveImage } = useAdminCms();
  const resolved = resolveImage(src, alt);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [resolved.src]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={resolved.alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#161433] via-[#2b2866] to-[#564fcc] text-white p-8 text-center ${className}`}
      >
        <ShieldCheck className="w-8 h-8 text-[#b6b1ff] mb-3" strokeWidth={1.6} aria-hidden="true" />
        <p className="font-display text-base font-semibold tracking-tight">{fallbackTitle}</p>
        <p className="text-xs text-[#d3d0ff] mt-1">tallsoft.com.tr</p>
      </div>
    );
  }

  return (
    <img
      src={resolved.src}
      alt={resolved.alt}
      data-cms-orig-src={normalizeImageSrcKey(src)}
      data-cms-orig-alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
