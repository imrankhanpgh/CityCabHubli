import { RotateCcw, Save } from 'lucide-react';
import { IMAGE_PRESET_OPTIONS } from '../../data/defaults';
import type { SiteSettings } from '../../types';
import { SafeImage } from '../SafeImage';

interface AdminBrandTabProps {
  draft: SiteSettings;
  saving: boolean;
  onChange: (next: SiteSettings) => void;
  onSave: () => void;
  onReset: () => void;
}

/**
 * Editable agency branding, logo, hero banner copy/image, contact info, and About story.
 */
export function AdminBrandTab({
  draft,
  saving,
  onChange,
  onSave,
  onReset,
}: AdminBrandTabProps) {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold">Brand, Banners &amp; Contact Details</h2>
          <p className="text-sm" style={{ color: 'var(--brand-muted)' }}>
            Replace sample agency name, logo, banner photo, WhatsApp number, and office info.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold border cursor-pointer"
            style={{ borderColor: 'var(--brand-border)' }}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Discard</span>
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Content'}</span>
          </button>
        </div>
      </div>

      {/* Brand Identity & Logo */}
      <section
        className="rounded-xl border p-6 space-y-4"
        style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
      >
        <h3 className="font-heading text-lg font-bold">Brand Identity</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ab-brand" className="block text-xs font-semibold mb-1.5">
              Agency Name
            </label>
            <input
              id="ab-brand"
              type="text"
              value={draft.brandName}
              onChange={(e) => onChange({ ...draft, brandName: e.target.value })}
              className="w-full h-11 px-3.5 rounded-lg border text-sm"
              style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
            />
          </div>
          <div>
            <label htmlFor="ab-logo" className="block text-xs font-semibold mb-1.5">
              Logo Image URL (optional — leave blank for text wordmark)
            </label>
            <input
              id="ab-logo"
              type="url"
              value={draft.logoUrl}
              placeholder="https://example.com/logo.png"
              onChange={(e) => onChange({ ...draft, logoUrl: e.target.value })}
              className="w-full h-11 px-3.5 rounded-lg border text-sm"
              style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
            />
          </div>
        </div>
        <div>
          <label htmlFor="ab-tagline" className="block text-xs font-semibold mb-1.5">
            Short Footer Tagline
          </label>
          <input
            id="ab-tagline"
            type="text"
            value={draft.tagline}
            onChange={(e) => onChange({ ...draft, tagline: e.target.value })}
            className="w-full h-11 px-3.5 rounded-lg border text-sm"
            style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
          />
        </div>
      </section>

      {/* Hero Banner */}
      <section
        className="rounded-xl border p-6 space-y-4"
        style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
      >
        <h3 className="font-heading text-lg font-bold">Hero Banner</h3>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div>
              <label htmlFor="ab-hero-title" className="block text-xs font-semibold mb-1.5">
                Main Headline
              </label>
              <input
                id="ab-hero-title"
                type="text"
                value={draft.heroTitle}
                onChange={(e) => onChange({ ...draft, heroTitle: e.target.value })}
                className="w-full h-11 px-3.5 rounded-lg border text-sm"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>
            <div>
              <label htmlFor="ab-hero-sub" className="block text-xs font-semibold mb-1.5">
                Subtitle Copy
              </label>
              <textarea
                id="ab-hero-sub"
                rows={3}
                value={draft.heroSubtitle}
                onChange={(e) => onChange({ ...draft, heroSubtitle: e.target.value })}
                className="w-full p-3 rounded-lg border text-sm"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ab-hero-cta" className="block text-xs font-semibold mb-1.5">
                  Primary Button Label
                </label>
                <input
                  id="ab-hero-cta"
                  type="text"
                  value={draft.heroCtaText}
                  onChange={(e) => onChange({ ...draft, heroCtaText: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg border text-sm"
                  style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
                />
              </div>
              <div>
                <label htmlFor="ab-hero-preset" className="block text-xs font-semibold mb-1.5">
                  Choose Built-in Banner Photo
                </label>
                <select
                  id="ab-hero-preset"
                  value={
                    IMAGE_PRESET_OPTIONS.some((p) => p.url === draft.heroImageUrl)
                      ? draft.heroImageUrl
                      : ''
                  }
                  onChange={(e) => {
                    if (e.target.value) onChange({ ...draft, heroImageUrl: e.target.value });
                  }}
                  className="w-full h-11 px-3 rounded-lg border text-sm"
                  style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
                >
                  <option value="">Custom URL...</option>
                  {IMAGE_PRESET_OPTIONS.map((opt) => (
                    <option key={opt.url} value={opt.url}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="ab-hero-url" className="block text-xs font-semibold mb-1.5">
                Banner Image URL
              </label>
              <input
                id="ab-hero-url"
                type="text"
                value={draft.heroImageUrl}
                onChange={(e) => onChange({ ...draft, heroImageUrl: e.target.value })}
                className="w-full h-11 px-3.5 rounded-lg border text-sm"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>
          </div>

          <div className="lg:col-span-5">
            <div
              className="rounded-xl overflow-hidden aspect-[4/3] border"
              style={{ borderColor: 'var(--brand-border)' }}
            >
              <SafeImage
                src={draft.heroImageUrl}
                alt="Hero preview"
                objectPositionClass={
                  draft.heroImageUrl.includes('hero_india_journey')
                    ? 'object-right'
                    : 'object-center'
                }
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Contact Details */}
      <section
        className="rounded-xl border p-6 space-y-4"
        style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
      >
        <h3 className="font-heading text-lg font-bold">Contact &amp; WhatsApp Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="ab-phone" className="block text-xs font-semibold mb-1.5">
              Display Phone
            </label>
            <input
              id="ab-phone"
              type="text"
              value={draft.contact.phone}
              onChange={(e) =>
                onChange({ ...draft, contact: { ...draft.contact, phone: e.target.value } })
              }
              className="w-full h-11 px-3.5 rounded-lg border text-sm"
              style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
            />
          </div>
          <div>
            <label htmlFor="ab-wa" className="block text-xs font-semibold mb-1.5">
              WhatsApp Number (country code + digits)
            </label>
            <input
              id="ab-wa"
              type="text"
              value={draft.contact.whatsapp}
              placeholder="917829667820"
              onChange={(e) =>
                onChange({ ...draft, contact: { ...draft.contact, whatsapp: e.target.value } })
              }
              className="w-full h-11 px-3.5 rounded-lg border text-sm tabular-nums"
              style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
            />
          </div>
          <div>
            <label htmlFor="ab-email" className="block text-xs font-semibold mb-1.5">
              Public Email
            </label>
            <input
              id="ab-email"
              type="email"
              value={draft.contact.email}
              onChange={(e) =>
                onChange({ ...draft, contact: { ...draft.contact, email: e.target.value } })
              }
              className="w-full h-11 px-3.5 rounded-lg border text-sm"
              style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ab-address" className="block text-xs font-semibold mb-1.5">
              Office Address
            </label>
            <input
              id="ab-address"
              type="text"
              value={draft.contact.address}
              onChange={(e) =>
                onChange({ ...draft, contact: { ...draft.contact, address: e.target.value } })
              }
              className="w-full h-11 px-3.5 rounded-lg border text-sm"
              style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
            />
          </div>
          <div>
            <label htmlFor="ab-hours" className="block text-xs font-semibold mb-1.5">
              Office Hours
            </label>
            <input
              id="ab-hours"
              type="text"
              value={draft.contact.hours}
              onChange={(e) =>
                onChange({ ...draft, contact: { ...draft.contact, hours: e.target.value } })
              }
              className="w-full h-11 px-3.5 rounded-lg border text-sm"
              style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ab-maplabel" className="block text-xs font-semibold mb-1.5">
              Map Card Label
            </label>
            <input
              id="ab-maplabel"
              type="text"
              value={draft.contact.mapEmbedLabel}
              onChange={(e) =>
                onChange({
                  ...draft,
                  contact: { ...draft.contact, mapEmbedLabel: e.target.value },
                })
              }
              className="w-full h-11 px-3.5 rounded-lg border text-sm"
              style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
            />
          </div>
        </div>
      </section>

      {/* About Story */}
      <section
        className="rounded-xl border p-6 space-y-4"
        style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
      >
        <h3 className="font-heading text-lg font-bold">About Us Copy</h3>
        <div>
          <label htmlFor="ab-about-title" className="block text-xs font-semibold mb-1.5">
            About Headline
          </label>
          <input
            id="ab-about-title"
            type="text"
            value={draft.about.title}
            onChange={(e) =>
              onChange({ ...draft, about: { ...draft.about, title: e.target.value } })
            }
            className="w-full h-11 px-3.5 rounded-lg border text-sm"
            style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
          />
        </div>
        <div>
          <label htmlFor="ab-about-story" className="block text-xs font-semibold mb-1.5">
            Agency Story
          </label>
          <textarea
            id="ab-about-story"
            rows={4}
            value={draft.about.story}
            onChange={(e) =>
              onChange({ ...draft, about: { ...draft.about, story: e.target.value } })
            }
            className="w-full p-3 rounded-lg border text-sm"
            style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
          />
        </div>
        <div>
          <label htmlFor="ab-about-promise" className="block text-xs font-semibold mb-1.5">
            Customer Promise
          </label>
          <textarea
            id="ab-about-promise"
            rows={2}
            value={draft.about.promise}
            onChange={(e) =>
              onChange({ ...draft, about: { ...draft.about, promise: e.target.value } })
            }
            className="w-full p-3 rounded-lg border text-sm"
            style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="ab-years" className="block text-xs font-semibold mb-1.5">
              Years Experience
            </label>
            <input
              id="ab-years"
              type="text"
              value={draft.about.yearsExperience}
              onChange={(e) =>
                onChange({
                  ...draft,
                  about: { ...draft.about, yearsExperience: e.target.value },
                })
              }
              className="w-full h-11 px-3.5 rounded-lg border text-sm tabular-nums"
              style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
            />
          </div>
          <div>
            <label htmlFor="ab-travelers" className="block text-xs font-semibold mb-1.5">
              Happy Travelers
            </label>
            <input
              id="ab-travelers"
              type="text"
              value={draft.about.happyTravelers}
              onChange={(e) =>
                onChange({
                  ...draft,
                  about: { ...draft.about, happyTravelers: e.target.value },
                })
              }
              className="w-full h-11 px-3.5 rounded-lg border text-sm tabular-nums"
              style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
            />
          </div>
          <div>
            <label htmlFor="ab-dest" className="block text-xs font-semibold mb-1.5">
              Destinations Covered
            </label>
            <input
              id="ab-dest"
              type="text"
              value={draft.about.destinationsCount}
              onChange={(e) =>
                onChange({
                  ...draft,
                  about: { ...draft.about, destinationsCount: e.target.value },
                })
              }
              className="w-full h-11 px-3.5 rounded-lg border text-sm tabular-nums"
              style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
