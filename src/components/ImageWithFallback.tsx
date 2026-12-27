import { Armchair } from 'lucide-react';
import { useState } from 'react';
import { sanitizeUrl } from '../lib/pricing';

interface Props {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  objectPosition = 'center center',
  loading = 'lazy',
  fetchPriority,
}: Props) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeUrl(src);

  if (!safeSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F3EAE2] to-[#E6D6CE] text-[#6C5357] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Armchair className="size-8 mb-2 opacity-60" strokeWidth={1.5} aria-hidden />
        <span className="text-xs font-medium line-clamp-2 max-w-[180px]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      loading={loading}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      style={{ objectPosition }}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
