import type { CSSProperties } from 'react';
import type { GalleryItem } from '../types';
import { SafeImage } from './SafeImage';

interface CityShowcaseMarqueeProps {
  items: GalleryItem[];
}

/**
 * Lightweight, slow-scrolling horizontal strip of city/destination photos
 * displayed directly below the Hero banner. Uses pure CSS transforms for smooth
 * 60fps playback, pauses on hover/focus, and respects reduced-motion settings.
 */
export function CityShowcaseMarquee({ items }: CityShowcaseMarqueeProps) {
  const validItems = items.filter((item) => Boolean(item.url));
  if (validItems.length === 0) return null;

  // Ensure each half of the seamless loop fills wide desktop screens cleanly
  const minHalfCount = 6;
  const repeats = Math.max(1, Math.ceil(minHalfCount / validItems.length));
  const halfTrack: GalleryItem[] = [];
  for (let i = 0; i < repeats; i += 1) {
    halfTrack.push(...validItems);
  }
  const fullTrack = [...halfTrack, ...halfTrack];

  // Calm, tourist-friendly slow pace (~7.5s per card, minimum 30s per full cycle)
  const durationSeconds = Math.max(30, Math.round(halfTrack.length * 7.5));
  const trackStyle = {
    '--marquee-duration': `${durationSeconds}s`,
  } as CSSProperties;

  return (
    <section
      aria-label="Popular cities and destinations"
      className="border-b overflow-hidden py-7 sm:py-9"
      style={{
        backgroundColor: 'var(--brand-bg)',
        borderColor: 'var(--brand-border)',
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mb-5">
        <p
          className="text-xs font-semibold mb-1"
          style={{ color: 'var(--brand-secondary)' }}
        >
          From Hubballi Across India
        </p>
        <h2
          className="font-heading text-xl sm:text-2xl font-bold leading-tight"
          style={{ color: 'var(--brand-text)' }}
        >
          Popular Destinations We Cover
        </h2>
      </div>

      <div className="relative city-marquee-viewport overflow-hidden">
        {/* Soft left & right edge fades matching the page background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-16 z-10"
          style={{
            background:
              'linear-gradient(90deg, var(--brand-bg) 0%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-16 z-10"
          style={{
            background:
              'linear-gradient(270deg, var(--brand-bg) 0%, transparent 100%)',
          }}
        />

        <div className="city-marquee-track" style={trackStyle}>
          {fullTrack.map((item, idx) => (
            <figure
              key={`${item.url}-${idx}`}
              aria-hidden={idx >= halfTrack.length}
              className="shrink-0 mr-4 sm:mr-5 w-[220px] sm:w-[270px] rounded-xl overflow-hidden border"
              style={{
                backgroundColor: 'var(--brand-surface)',
                borderColor: 'var(--brand-border)',
              }}
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <SafeImage
                  src={item.url}
                  alt={item.label || 'Destination photo'}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              {item.label ? (
                <figcaption
                  className="px-3.5 py-2.5 text-sm font-medium truncate"
                  style={{ color: 'var(--brand-text)' }}
                >
                  {item.label}
                </figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
