import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/defaults';
import { HubballiMapCard } from '../components/HubballiMapCard';
import type { PageRoute, SiteSettings } from '../types';

interface ContactPageProps {
  settings: SiteSettings;
  onNavigate: (route: PageRoute) => void;
}

/**
 * Contact Us page with phone, email, WhatsApp direct link, office address,
 * and a clean stylized map placeholder that the owner can replace later.
 */
export function ContactPage({ settings, onNavigate }: ContactPageProps) {
  const waUrl = buildWhatsAppUrl(
    settings.contact.whatsapp,
    `Hello ${settings.brandName}, I want to enquire about a cab pickup from Hubballi.`,
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <div className="max-w-2xl mb-12">
        <p className="text-xs font-semibold mb-2" style={{ color: 'var(--brand-primary)' }}>
          Get in Touch
        </p>
        <h1 className="font-heading text-3xl sm:text-5xl font-bold leading-tight mb-3">
          Contact {settings.brandName}
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--brand-muted)' }}>
          Call, email, or message us directly on WhatsApp. We respond personally to every enquiry.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div
          className="lg:col-span-5 rounded-xl border p-6 sm:p-8 flex flex-col justify-between gap-8"
          style={{
            backgroundColor: 'var(--brand-surface)',
            borderColor: 'var(--brand-border)',
          }}
        >
          <div className="space-y-6 text-sm">
            <div className="flex items-start gap-3.5">
              <Phone
                className="w-5 h-5 mt-0.5 shrink-0"
                style={{ color: 'var(--brand-primary)' }}
              />
              <div>
                <div className="font-semibold mb-0.5">Phone</div>
                <a
                  href={`tel:${settings.contact.phone.replace(/\s+/g, '')}`}
                  className="hover:underline tabular-nums"
                  style={{ color: 'var(--brand-muted)' }}
                >
                  {settings.contact.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Mail
                className="w-5 h-5 mt-0.5 shrink-0"
                style={{ color: 'var(--brand-primary)' }}
              />
              <div>
                <div className="font-semibold mb-0.5">Email</div>
                <a
                  href={`mailto:${settings.contact.email}`}
                  className="hover:underline"
                  style={{ color: 'var(--brand-muted)' }}
                >
                  {settings.contact.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <MapPin
                className="w-5 h-5 mt-0.5 shrink-0"
                style={{ color: 'var(--brand-secondary)' }}
              />
              <div>
                <div className="font-semibold mb-0.5">Office Address</div>
                <p className="leading-relaxed" style={{ color: 'var(--brand-muted)' }}>
                  {settings.contact.address}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Clock
                className="w-5 h-5 mt-0.5 shrink-0"
                style={{ color: 'var(--brand-accent)' }}
              />
              <div>
                <div className="font-semibold mb-0.5">Support Hours</div>
                <p style={{ color: 'var(--brand-muted)' }}>{settings.contact.hours}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t" style={{ borderColor: 'var(--brand-border)' }}>
            <div className="inline-flex flex-col items-stretch gap-2">
              <button
                type="button"
                onClick={() => onNavigate('book')}
                className="w-full btn-primary py-2 px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center cursor-pointer"
              >
                Send Enquiry
              </button>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full btn-accent py-2 px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        <HubballiMapCard
          label={settings.contact.mapEmbedLabel}
          address={settings.contact.address}
        />
      </div>
    </div>
  );
}
