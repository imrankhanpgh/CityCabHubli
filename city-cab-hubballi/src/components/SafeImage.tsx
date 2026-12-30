import { useState } from 'react';
import { Compass } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPositionClass?: string;
  loading?: 'lazy' | 'eager';
}

/**
 * Resilient image component enforcing referrerpolicy, lazy loading on slow mobile networks,
 * and a clean branded gradient fallback so broken image icons never appear.
 */
export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  objectPositionClass = 'object-center',
  loading = 'lazy',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 text-center p-6 ${className}`}
        style={{
          background:
            'linear-gradient(135deg, var(--brand-surface-soft) 0%, var(--brand-border) 100%)',
          color: 'var(--brand-secondary)',
        }}
        role="img"
        aria-label={alt}
      >
        <Compass className="w-8 h-8 opacity-75" />
        <span className="text-xs font-medium max-w-[180px] opacity-80">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} ${objectPositionClass}`}
    />
  );
}
