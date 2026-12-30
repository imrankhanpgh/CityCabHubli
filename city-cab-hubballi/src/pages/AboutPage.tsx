import { ArrowRight } from 'lucide-react';
import type { PageRoute, SiteSettings } from '../types';
import { SafeImage } from '../components/SafeImage';

interface AboutPageProps {
  settings: SiteSettings;
  onNavigate: (route: PageRoute) => void;
}

/**
 * Warm editorial About Us page driven by editable copy inside Admin Settings.
 */
export function AboutPage({ settings, onNavigate }: AboutPageProps) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-semibold mb-3" style={{ color: 'var(--brand-primary)' }}>
            About {settings.brandName}
          </p>
          <h1 className="font-heading text-3xl sm:text-5xl font-bold leading-tight mb-5">
            {settings.about.title}
          </h1>
          <p
            className="text-base leading-relaxed whitespace-pre-line mb-6"
            style={{ color: 'var(--brand-muted)' }}
          >
            {settings.about.story}
          </p>
          <div
            className="rounded-xl p-5 border text-sm leading-relaxed"
            style={{
              backgroundColor: 'var(--brand-surface-soft)',
              borderColor: 'var(--brand-border)',
              color: 'var(--brand-text)',
            }}
          >
            <strong className="block mb-1" style={{ color: 'var(--brand-secondary)' }}>
              Our Promise
            </strong>
            {settings.about.promise}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div
            className="rounded-2xl overflow-hidden aspect-[4/3] lg:h-full lg:aspect-auto border"
            style={{ borderColor: 'var(--brand-border)' }}
          >
            <SafeImage
              src={settings.aboutImageUrl || settings.heroImageUrl}
              alt={settings.about.title}
              objectPositionClass={
                (settings.aboutImageUrl || settings.heroImageUrl).includes('hero_india_journey')
                  ? 'object-right'
                  : 'object-center'
              }
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Quantified Proof Strip */}
      <div
        className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-10 border-y"
        style={{ borderColor: 'var(--brand-border)' }}
      >
        <div>
          <div
            className="font-heading text-4xl font-bold tabular-nums mb-1"
            style={{ color: 'var(--brand-primary)' }}
          >
            {settings.about.yearsExperience}
          </div>
          <div className="text-sm" style={{ color: 'var(--brand-muted)' }}>
            Years organizing comfortable domestic tours
          </div>
        </div>
        <div>
          <div
            className="font-heading text-4xl font-bold tabular-nums mb-1"
            style={{ color: 'var(--brand-secondary)' }}
          >
            {settings.about.happyTravelers}
          </div>
          <div className="text-sm" style={{ color: 'var(--brand-muted)' }}>
            Families, couples, and senior travelers hosted
          </div>
        </div>
        <div>
          <div
            className="font-heading text-4xl font-bold tabular-nums mb-1"
            style={{ color: 'var(--brand-accent)' }}
          >
            {settings.about.destinationsCount}
          </div>
          <div className="text-sm" style={{ color: 'var(--brand-muted)' }}>
            Indian destinations with vetted stays &amp; drivers
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold mb-1">
            Need a cab from Hubballi to anywhere in India?
          </h2>
          <p className="text-sm sm:text-base" style={{ color: 'var(--brand-muted)' }}>
            Send a quick enquiry and we will reply promptly with honest fares.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('book')}
          className="btn-primary px-6 py-3.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <span>Send Enquiry</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
