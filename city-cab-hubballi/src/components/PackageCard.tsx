import { ArrowRight } from 'lucide-react';
import { formatINR } from '../data/defaults';
import type { TravelPackage } from '../types';
import { SafeImage } from './SafeImage';

interface PackageCardProps {
  pkg: TravelPackage;
  onSelect: (pkg: TravelPackage) => void;
}

/**
 * Clean editorial travel package card with zero pill clutter,
 * 4:3 lazy-loaded photography, unboxed metadata separators, and tabular INR price.
 */
export function PackageCard({ pkg, onSelect }: PackageCardProps) {
  return (
    <article
      className="group flex flex-col rounded-xl overflow-hidden border transition-transform duration-200 hover:-translate-y-0.5"
      style={{
        backgroundColor: 'var(--brand-surface)',
        borderColor: 'var(--brand-border)',
      }}
    >
      <button
        type="button"
        onClick={() => onSelect(pkg)}
        className="relative aspect-[4/3] w-full overflow-hidden block cursor-pointer text-left"
        aria-label={`View details for ${pkg.title}`}
      >
        <SafeImage
          src={pkg.imageUrl}
          alt={pkg.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="flex flex-col flex-1 p-5 sm:p-6">
        {/* Quiet unboxed metadata line */}
        <p className="text-xs font-medium mb-2" style={{ color: 'var(--brand-muted)' }}>
          <span style={{ color: 'var(--brand-secondary)' }}>From Hubballi</span>
          <span className="mx-1.5" aria-hidden="true">
            ·
          </span>
          <span>{pkg.region}</span>
          <span className="mx-1.5" aria-hidden="true">
            ·
          </span>
          <span>{pkg.duration}</span>
        </p>

        <h3
          className="font-heading text-xl font-semibold leading-snug mb-2"
          style={{ color: 'var(--brand-text)' }}
        >
          <button
            type="button"
            onClick={() => onSelect(pkg)}
            className="text-left hover:underline cursor-pointer"
          >
            {pkg.title}
          </button>
        </h3>

        <p
          className="text-sm leading-relaxed mb-4 line-clamp-2"
          style={{ color: 'var(--brand-muted)' }}
        >
          {pkg.shortDescription}
        </p>

        {/* Quiet 1-line inclusion hint */}
        {pkg.inclusions.length > 0 && (
          <p
            className="text-xs mb-5 pt-3 border-t"
            style={{
              color: 'var(--brand-accent)',
              borderColor: 'var(--brand-border)',
            }}
          >
            Includes: {pkg.inclusions[0]}
            {pkg.inclusions.length > 1 ? ` · +${pkg.inclusions.length - 1} more` : ''}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-4">
          <div>
            <span className="block text-xs" style={{ color: 'var(--brand-muted)' }}>
              From per person
            </span>
            <div className="flex items-baseline gap-2">
              <span
                className="text-xl font-bold tabular-nums"
                style={{ color: 'var(--brand-secondary)' }}
              >
                {formatINR(pkg.price)}
              </span>
              {pkg.originalPrice && pkg.originalPrice > pkg.price && (
                <span
                  className="text-xs line-through tabular-nums"
                  style={{ color: 'var(--brand-muted)' }}
                >
                  {formatINR(pkg.originalPrice)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelect(pkg)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap shrink-0 py-2 cursor-pointer transition-colors hover:opacity-80"
            style={{ color: 'var(--brand-primary)' }}
          >
            <span>View Details</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
