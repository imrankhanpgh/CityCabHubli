import { ArrowRight } from 'lucide-react';
import { SAMPLE_TESTIMONIALS } from '../data/defaults';
import type { HomeSectionId, PageRoute, SiteSettings } from '../types';
import { CityShowcaseMarquee } from '../components/CityShowcaseMarquee';
import { SafeImage } from '../components/SafeImage';

interface HomePageProps {
  settings: SiteSettings;
  onNavigate: (route: PageRoute) => void;
}

const REASONS_TO_CHOOSE = [
  {
    num: '01.',
    title: 'Hubballi Doorstep Pickup',
    body: 'On-time pickups from your home, Hubballi Railway Junction, or Hubballi Airport — ready for local, outstation, and all-India journeys.',
  },
  {
    num: '02.',
    title: 'Clear, Honest Rupee Pricing',
    body: 'Written quotes in INR covering clean AC cab, tolls, and driver allowance — no surprise extras midway through your trip.',
  },
  {
    num: '03.',
    title: 'Clean Cars & Trusted Drivers',
    body: 'Well-maintained sedans, SUVs, and Innova cabs driven by polite, experienced drivers comfortable for families and senior citizens.',
  },
  {
    num: '04.',
    title: 'Direct WhatsApp Updates',
    body: 'Once you send an enquiry, we reply promptly on WhatsApp (+91-7829667820) with fares and vehicle availability from our Hubballi desk.',
  },
];

/**
 * Lightweight, uncluttered homepage for Hubballi pickups to anywhere in India.
 * Keeps Enquiry in one single place (Hero) for a simple customer experience.
 */
export function HomePage({ settings, onNavigate }: HomePageProps) {
  const renderSection = (sectionId: HomeSectionId) => {
    // Removed/disabled sections for v1 lightweight enquiry site
    if (sectionId === 'featured' || sectionId === 'search' || sectionId === 'cta') {
      return null;
    }
    if (!settings.layout.visibleSections[sectionId]) return null;

    switch (sectionId) {
      case 'hero': {
        const showMarquee =
          settings.galleryEnabled !== false &&
          (settings.galleryItems?.length || 0) > 0;

        const marqueeEl = showMarquee ? (
          <CityShowcaseMarquee items={settings.galleryItems || []} />
        ) : null;

        if (settings.layout.heroStyle === 'fullbleed') {
          return (
            <div key="hero">
              <section
                className="border-b"
                style={{
                  backgroundColor: 'var(--brand-bg)',
                  borderColor: 'var(--brand-border)',
                }}
              >
                {/* Full uncropped Hero Banner across the entire width */}
                <div className="relative w-full bg-[#14100E] flex items-center justify-center overflow-hidden">
                  <SafeImage
                    src={settings.heroImageUrl}
                    alt={settings.heroTitle}
                    loading="eager"
                    objectPositionClass="object-center"
                    className="w-full h-auto max-h-[580px] object-contain block"
                  />
                  {/* Overlay text on desktop where banner height fits comfortably */}
                  <div
                    className="hidden md:flex absolute inset-0 items-center"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(20,16,14,0.78) 0%, rgba(20,16,14,0.45) 48%, rgba(20,16,14,0.08) 100%)',
                    }}
                  >
                    <div className="max-w-6xl mx-auto px-6 py-10 w-full">
                      <div className="max-w-lg text-white">
                        <p className="text-sm font-medium tracking-wide opacity-90 mb-3">
                          {settings.brandName} · Hubballi Pickups to All Over India
                        </p>
                        <h1 className="font-heading text-4xl lg:text-5xl font-bold leading-[1.12] mb-4">
                          {settings.heroTitle}
                        </h1>
                        <p className="text-base leading-relaxed opacity-90 mb-6">
                          {settings.heroSubtitle}
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigate('book')}
                          className="btn-primary px-6 py-3.5 rounded-lg text-base font-semibold inline-flex items-center gap-2 cursor-pointer"
                        >
                          <span>Send Enquiry</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Clean stacked text below banner on mobile so nothing overlaps or gets cut off */}
                <div className="md:hidden max-w-6xl mx-auto px-4 py-8">
                  <p
                    className="text-xs font-semibold mb-2"
                    style={{ color: 'var(--brand-secondary)' }}
                  >
                    {settings.brandName} · Hubballi Pickups to All Over India
                  </p>
                  <h1
                    className="font-heading text-3xl font-bold leading-tight mb-3"
                    style={{ color: 'var(--brand-text)' }}
                  >
                    {settings.heroTitle}
                  </h1>
                  <p
                    className="text-sm leading-relaxed mb-6"
                    style={{ color: 'var(--brand-muted)' }}
                  >
                    {settings.heroSubtitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('book')}
                    className="btn-primary px-6 py-3 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Send Enquiry</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </section>
              {marqueeEl}
            </div>
          );
        }

        // Default Split Hero — displays the entire uploaded banner cleanly without cropping
        return (
          <div key="hero">
            <section
              className="border-b"
              style={{
                backgroundColor: 'var(--brand-bg)',
                borderColor: 'var(--brand-border)',
              }}
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  <div className="lg:col-span-5 flex flex-col justify-center">
                    <p
                      className="text-sm font-semibold mb-4"
                      style={{ color: 'var(--brand-secondary)' }}
                    >
                      Hubballi Pickups · All-India Cab Service
                    </p>
                    <h1
                      className="font-heading text-4xl sm:text-5xl font-bold leading-[1.12] mb-5"
                      style={{ color: 'var(--brand-text)' }}
                    >
                      {settings.heroTitle}
                    </h1>
                    <p
                      className="text-base sm:text-lg leading-relaxed mb-8 max-w-xl"
                      style={{ color: 'var(--brand-muted)' }}
                    >
                      {settings.heroSubtitle}
                    </p>
                    <div>
                      <button
                        type="button"
                        onClick={() => onNavigate('book')}
                        className="btn-primary px-6 py-3.5 rounded-lg text-sm sm:text-base font-semibold inline-flex items-center gap-2 cursor-pointer"
                      >
                        <span>Send Enquiry</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <div
                      className="w-full rounded-2xl overflow-hidden border flex items-center justify-center"
                      style={{
                        borderColor: 'var(--brand-border)',
                        backgroundColor: 'var(--brand-surface)',
                      }}
                    >
                      <SafeImage
                        src={settings.heroImageUrl}
                        alt={settings.heroTitle}
                        loading="eager"
                        objectPositionClass="object-center"
                        className="w-full h-auto max-h-[500px] object-contain block"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>
            {marqueeEl}
          </div>
        );
      }

      case 'reasons':
        return (
          <section
            key="reasons"
            className="border-b"
            style={{
              backgroundColor: 'var(--brand-surface-soft)',
              borderColor: 'var(--brand-border)',
            }}
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
              <div className="max-w-2xl mb-12">
                <p
                  className="text-xs font-semibold mb-2"
                  style={{ color: 'var(--brand-accent)' }}
                >
                  Comfort &amp; Value First
                </p>
                <h2
                  className="font-heading text-3xl sm:text-4xl font-bold leading-tight mb-4"
                  style={{ color: 'var(--brand-text)' }}
                >
                  Why Families Choose {settings.brandName}
                </h2>
                <p className="text-base leading-relaxed" style={{ color: 'var(--brand-muted)' }}>
                  Operating from Hubballi to anywhere in India — simple, comfortable, and reasonably priced travel with direct support.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                {REASONS_TO_CHOOSE.map((item) => (
                  <div
                    key={item.num}
                    className="pt-5 border-t"
                    style={{ borderColor: 'var(--brand-border)' }}
                  >
                    <div className="flex items-baseline gap-3 mb-2">
                      <span
                        className="font-heading text-2xl font-bold tabular-nums"
                        style={{ color: 'var(--brand-primary)' }}
                      >
                        {item.num}
                      </span>
                      <h3
                        className="font-heading text-xl font-semibold"
                        style={{ color: 'var(--brand-text)' }}
                      >
                        {item.title}
                      </h3>
                    </div>
                    <p
                      className="text-sm sm:text-base leading-relaxed pl-10"
                      style={{ color: 'var(--brand-muted)' }}
                    >
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'testimonials':
        return (
          <section key="testimonials" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
            <div className="max-w-xl mb-10">
              <p
                className="text-xs font-semibold mb-2"
                style={{ color: 'var(--brand-primary)' }}
              >
                Guest Stories
              </p>
              <h2
                className="font-heading text-3xl sm:text-4xl font-bold leading-tight"
                style={{ color: 'var(--brand-text)' }}
              >
                Trusted by Travelers from Hubballi &amp; Beyond
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {SAMPLE_TESTIMONIALS.map((t) => (
                <blockquote
                  key={t.name}
                  className="flex flex-col rounded-xl border p-6"
                  style={{
                    backgroundColor: 'var(--brand-surface)',
                    borderColor: 'var(--brand-border)',
                  }}
                >
                  <p
                    className="text-sm sm:text-base leading-relaxed mb-6 flex-1"
                    style={{ color: 'var(--brand-text)' }}
                  >
                    “{t.quote}”
                  </p>
                  <footer
                    className="pt-4 border-t text-xs"
                    style={{
                      borderColor: 'var(--brand-border)',
                      color: 'var(--brand-muted)',
                    }}
                  >
                    <div
                      className="font-semibold text-sm mb-0.5"
                      style={{ color: 'var(--brand-secondary)' }}
                    >
                      {t.name}
                    </div>
                    <div>
                      {t.city} · {t.trip}
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div>
      {settings.layout.sectionOrder.map((sectionId) => renderSection(sectionId))}
    </div>
  );
}
