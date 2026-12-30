import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/defaults';
import type { SiteSettings } from '../types';

interface FloatingWhatsAppProps {
  settings: SiteSettings;
}

/**
 * Compact single-tap WhatsApp enquiry button fixed bottom-right.
 * Height is 44px (touch-friendly) so combined sticky UI stays <= 15% on mobile.
 */
export function FloatingWhatsApp({ settings }: FloatingWhatsAppProps) {
  const waUrl = buildWhatsAppUrl(
    settings.contact.whatsapp,
    `Hello ${settings.brandName}, I need a cab pickup from Hubballi. Please share fares and availability.`,
  );

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Enquire on WhatsApp at ${settings.contact.phone}`}
      className="fixed bottom-4 right-4 z-40 h-11 px-4 rounded-full shadow-lg inline-flex items-center gap-2 text-sm font-semibold text-white transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]"
      style={{ backgroundColor: '#15803D' }}
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="whitespace-nowrap">WhatsApp</span>
    </a>
  );
}
