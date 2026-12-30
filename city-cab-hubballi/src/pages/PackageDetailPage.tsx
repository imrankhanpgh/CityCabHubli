import {
  ArrowLeft,
  Calendar,
  Check,
  MapPin,
  MessageCircle,
  Users,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl, formatINR } from '../data/defaults';
import type { SiteSettings, TravelPackage } from '../types';
import { SafeImage } from '../components/SafeImage';

interface PackageDetailPageProps {
  pkg: TravelPackage;
  settings: SiteSettings;
  onBack: () => void;
  onBookPackage: (pkg: TravelPackage) => void;
}

/**
 * Full package detail view showing hero photography, itinerary,
 * inclusions/exclusions, INR pricing, and booking/WhatsApp actions.
 */
export function PackageDetailPage({
  pkg,
  settings,
  onBack,
  onBookPackage,
}: PackageDetailPageProps) {
  const waUrl = buildWhatsAppUrl(
    settings.contact.whatsapp,
    `Hello ${settings.brandName}, I want to enquire about "${pkg.title}" (Pickup: Hubballi, ${pkg.duration}, ${formatINR(pkg.price)} per person). Please share availability.`,
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium mb-6 hover:underline cursor-pointer"
        style={{ color: 'var(--brand-muted)' }}
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to packages</span>
      </button>

      {/* Top Split Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start mb-14">
        <div className="lg:col-span-7">
          <div
            className="rounded-2xl overflow-hidden aspect-[4/3] border"
            style={{ borderColor: 'var(--brand-border)' }}
          >
            <SafeImage
              src={pkg.imageUrl}
              alt={pkg.title}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-5">
          <div
            className="rounded-xl border p-6 sm:p-7"
            style={{
              backgroundColor: 'var(--brand-surface)',
              borderColor: 'var(--brand-border)',
            }}
          >
            <p className="text-xs font-medium mb-2" style={{ color: 'var(--brand-primary)' }}>
              {pkg.region} · {pkg.duration}
            </p>
            <h1
              className="font-heading text-3xl sm:text-4xl font-bold leading-tight mb-3"
              style={{ color: 'var(--brand-text)' }}
            >
              {pkg.title}
            </h1>
            <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--brand-muted)' }}>
              {pkg.shortDescription}
            </p>

            <div
              className="space-y-2.5 text-sm py-4 border-y mb-6"
              style={{ borderColor: 'var(--brand-border)' }}
            >
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-secondary)' }} />
                <span>{pkg.destination}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-secondary)' }} />
                <span>Best season: {pkg.bestTime || 'Year-round'}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-secondary)' }} />
                <span>{pkg.groupSize || '2 to 10 Travelers'}</span>
              </div>
            </div>

            <div className="mb-6">
              <span className="block text-xs mb-1" style={{ color: 'var(--brand-muted)' }}>
                Estimated starting price per person
              </span>
              <div className="flex items-baseline gap-2.5">
                <span
                  className="text-3xl font-bold tabular-nums"
                  style={{ color: 'var(--brand-secondary)' }}
                >
                  {formatINR(pkg.price)}
                </span>
                {pkg.originalPrice && pkg.originalPrice > pkg.price && (
                  <span
                    className="text-sm line-through tabular-nums"
                    style={{ color: 'var(--brand-muted)' }}
                  >
                    {formatINR(pkg.originalPrice)}
                  </span>
                )}
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--brand-muted)' }}>
                Final quote confirmed after choosing your hotel class and travel dates.
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => onBookPackage(pkg)}
                className="w-full btn-primary py-3.5 px-6 rounded-lg text-base font-semibold cursor-pointer"
              >
                Book / Enquire Now
              </button>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-lg text-sm font-semibold border transition-colors hover:opacity-85"
                style={{
                  borderColor: 'var(--brand-accent)',
                  color: 'var(--brand-accent)',
                  backgroundColor: 'var(--brand-bg)',
                }}
              >
                <MessageCircle className="w-4 h-4" />
                <span>Ask Questions on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Highlights & Day-by-Day Itinerary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-7 space-y-12">
          {pkg.highlights.length > 0 && (
            <section>
              <h2
                className="font-heading text-2xl sm:text-3xl font-bold mb-5"
                style={{ color: 'var(--brand-text)' }}
              >
                Trip Highlights
              </h2>
              <ul className="space-y-3">
                {pkg.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm sm:text-base">
                    <Check
                      className="w-4 h-4 mt-1 shrink-0"
                      style={{ color: 'var(--brand-accent)' }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2
              className="font-heading text-2xl sm:text-3xl font-bold mb-6"
              style={{ color: 'var(--brand-text)' }}
            >
              Day-by-Day Itinerary
            </h2>
            <div className="divide-y" style={{ borderColor: 'var(--brand-border)' }}>
              {pkg.itinerary.map((step) => (
                <div
                  key={step.day}
                  className="py-5 first:pt-0 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-5"
                  style={{ borderColor: 'var(--brand-border)' }}
                >
                  <div
                    className="sm:col-span-2 text-sm font-bold tabular-nums"
                    style={{ color: 'var(--brand-primary)' }}
                  >
                    Day {step.day}
                  </div>
                  <div className="sm:col-span-10">
                    <h3 className="font-heading text-lg font-semibold mb-1.5">{step.title}</h3>
                    <p
                      className="text-sm sm:text-base leading-relaxed"
                      style={{ color: 'var(--brand-muted)' }}
                    >
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Inclusions & Exclusions */}
        <aside className="lg:col-span-5 space-y-6">
          <div
            className="rounded-xl border p-6"
            style={{
              backgroundColor: 'var(--brand-surface)',
              borderColor: 'var(--brand-border)',
            }}
          >
            <h3
              className="font-heading text-xl font-bold mb-4"
              style={{ color: 'var(--brand-accent)' }}
            >
              What Is Included
            </h3>
            <ul className="space-y-3 text-sm">
              {pkg.inclusions.map((inc, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check
                    className="w-4 h-4 mt-0.5 shrink-0"
                    style={{ color: 'var(--brand-accent)' }}
                  />
                  <span>{inc}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className="rounded-xl border p-6"
            style={{
              backgroundColor: 'var(--brand-surface)',
              borderColor: 'var(--brand-border)',
            }}
          >
            <h3
              className="font-heading text-xl font-bold mb-4"
              style={{ color: 'var(--brand-secondary)' }}
            >
              What Is Not Included
            </h3>
            <ul className="space-y-3 text-sm" style={{ color: 'var(--brand-muted)' }}>
              {pkg.exclusions.map((exc, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <X
                    className="w-4 h-4 mt-0.5 shrink-0"
                    style={{ color: 'var(--brand-secondary)' }}
                  />
                  <span>{exc}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
