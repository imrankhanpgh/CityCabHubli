import { Mail, MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/defaults';
import type { PageRoute, SiteSettings } from '../types';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (route: PageRoute) => void;
}

/**
 * Clean, uncluttered agency footer with navigation, direct contact,
 * WhatsApp link, and discreet Admin Panel link.
 */
export function Footer({ settings, onNavigate }: FooterProps) {
  const waUrl = buildWhatsAppUrl(
    settings.contact.whatsapp,
    `Hello ${settings.brandName}, I need a cab pickup from Hubballi to travel in India.`,
  );

  return (
    <footer
      className="border-t mt-16"
      style={{
        backgroundColor: 'var(--brand-surface-soft)',
        borderColor: 'var(--brand-border)',
        color: 'var(--brand-text)',
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand Summary */}
          <div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-heading text-2xl font-bold cursor-pointer text-left"
              style={{ color: 'var(--brand-secondary)' }}
            >
              {settings.brandName}
            </button>
            <p className="mt-3 text-sm leading-relaxed max-w-xs" style={{ color: 'var(--brand-muted)' }}>
              {settings.tagline}
            </p>
          </div>

          {/* Explore Links */}
          <div>
            <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--brand-text)' }}>
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm" style={{ color: 'var(--brand-muted)' }}>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('book')}
                  className="hover:underline cursor-pointer"
                >
                  Send Enquiry
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:underline cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:underline cursor-pointer"
                >
                  Contact Office
                </button>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div>
            <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--brand-text)' }}>
              Talk to Us
            </h3>
            <ul className="space-y-3 text-sm" style={{ color: 'var(--brand-muted)' }}>
              <li>
                <a
                  href={`tel:${settings.contact.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 hover:underline"
                >
                  <Phone className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-primary)' }} />
                  <span className="tabular-nums">{settings.contact.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.contact.email}`}
                  className="inline-flex items-center gap-2 hover:underline"
                >
                  <Mail className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-primary)' }} />
                  <span>{settings.contact.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium hover:underline"
                  style={{ color: 'var(--brand-accent)' }}
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Chat on WhatsApp</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="paisley-rule my-8" />

        <div
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs"
          style={{ color: 'var(--brand-muted)' }}
        >
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="hover:underline font-medium cursor-pointer"
            style={{ color: 'var(--brand-secondary)' }}
          >
            Admin Panel
          </button>
          <p>
            © {Math.max(2027, new Date().getFullYear())} {settings.brandName}.
          </p>
        </div>
      </div>
    </footer>
  );
}
