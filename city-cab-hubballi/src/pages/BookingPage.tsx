import { useState, type FormEvent } from 'react';
import { Check, CheckCircle2, Copy, MessageCircle } from 'lucide-react';
import {
  buildDirectWhatsAppUrl,
  buildEnquiryMessage,
} from '../lib/enquiryMessage';
import { submitBookingEnquiry } from '../lib/firestoreService';
import { validateBookingForm } from '../lib/validation';
import type { PageRoute, SiteSettings } from '../types';

interface BookingPageProps {
  settings: SiteSettings;
  onNavigate: (route: PageRoute) => void;
}

/**
 * Clean, simple Booking / Enquiry form for Hubballi to All-India pickups.
 * - Free-form text Destination / Route (no dropdown)
 * - Email Address is optional
 * - No Trip Estimate panel
 * - On Submit: saves enquiry to Firestore AND forwards all details to Admin WhatsApp (+91-7829667820)
 */
export function BookingPage({ settings, onNavigate }: BookingPageProps) {
  const tomorrow = new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10);

  const [pickupLocation, setPickupLocation] = useState('Hubballi');
  const [destination, setDestination] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [travelDate, setTravelDate] = useState(tomorrow);
  const [travelers, setTravelers] = useState(2);
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    id: string;
    adminWaUrl: string;
    requesterWaUrl: string;
    requesterMessage: string;
    requesterPhone: string;
    summaryDestination: string;
    autoSend: {
      configured: boolean;
      adminSent: boolean;
      requesterSent: boolean;
      adminError?: string;
      requesterError?: string;
    };
  } | null>(null);
  const [copiedRequesterMsg, setCopiedRequesterMsg] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const cleanPickup = pickupLocation.trim() || 'Hubballi';
    const cleanDest = destination.trim();
    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();
    const cleanNote = message.trim();

    const routeLabel = cleanDest
      ? `${cleanPickup} to ${cleanDest}`
      : `${cleanPickup} to Anywhere in India`;

    const combinedMessage = [
      `Pickup: ${cleanPickup}`,
      cleanDest ? `Destination: ${cleanDest}` : '',
      cleanNote ? `Notes: ${cleanNote}` : '',
    ]
      .filter(Boolean)
      .join(' | ')
      .slice(0, 1200);

    const payload = {
      customerName: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      travelDate,
      travelers: Number(travelers),
      packageId: '',
      packageTitle: routeLabel.slice(0, 140),
      message: combinedMessage,
    };

    const validationErrors = validateBookingForm(payload);
    if (!cleanDest) {
      validationErrors.destination = 'Please enter your destination city or route.';
    }
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      const refId = await submitBookingEnquiry(payload);
      const shortRef = refId.slice(0, 8).toUpperCase();

      const messageFields = {
        ref: shortRef,
        name: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        pickupCity: cleanPickup,
        destination: cleanDest,
        travelDate,
        travelers: Number(travelers),
        notes: cleanNote,
      };

      const adminMessage = buildEnquiryMessage(
        `New Cab Enquiry — ${settings.brandName}`,
        messageFields,
      );
      const requesterMessage = buildEnquiryMessage(
        `Enquiry Sent to ${settings.brandName}`,
        messageFields,
      );

      const adminWaUrl = buildDirectWhatsAppUrl(
        settings.contact.whatsapp,
        adminMessage,
      );
      const requesterWaUrl = buildDirectWhatsAppUrl(
        cleanPhone,
        requesterMessage,
      );

      let autoSend: {
        configured: boolean;
        adminSent: boolean;
        requesterSent: boolean;
        adminError?: string;
        requesterError?: string;
      } = {
        configured: false,
        adminSent: false,
        requesterSent: false,
      };

      try {
        const apiRes = await fetch('/api/whatsapp/send-enquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            brandName: settings.brandName,
            ...messageFields,
          }),
        });
        if (apiRes.ok) {
          const json = (await apiRes.json()) as {
            configured?: boolean;
            adminSent?: boolean;
            requesterSent?: boolean;
            adminError?: string;
            requesterError?: string;
          };
          autoSend = {
            configured: Boolean(json.configured),
            adminSent: Boolean(json.adminSent),
            requesterSent: Boolean(json.requesterSent),
            adminError: typeof json.adminError === 'string' ? json.adminError : undefined,
            requesterError:
              typeof json.requesterError === 'string' ? json.requesterError : undefined,
          };
        }
      } catch {
        // Gracefully fall back to one-tap WhatsApp links if backend endpoint is unavailable
      }

      setCopiedRequesterMsg(false);
      setConfirmation({
        id: shortRef,
        adminWaUrl,
        requesterWaUrl,
        requesterMessage,
        requesterPhone: cleanPhone,
        summaryDestination: routeLabel,
        autoSend,
      });

      // Fallback: open Admin WhatsApp automatically only if Cloud API did not already send it
      if (!autoSend.adminSent) {
        const link = document.createElement('a');
        link.href = adminWaUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (err) {
      console.error(err);
      setSubmitError(
        'Could not send your enquiry right now. Please try again shortly or call us directly.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div
          className="rounded-2xl border p-8 sm:p-10 text-center"
          style={{
            backgroundColor: 'var(--brand-surface)',
            borderColor: 'var(--brand-border)',
          }}
        >
          <CheckCircle2
            className="w-12 h-12 mx-auto mb-4"
            style={{ color: 'var(--brand-accent)' }}
          />
          <h1 className="font-heading text-3xl font-bold mb-3">
            Thank You, {customerName.trim()}!
          </h1>
          <p className="text-base leading-relaxed mb-6" style={{ color: 'var(--brand-muted)' }}>
            Your enquiry for{' '}
            <strong style={{ color: 'var(--brand-text)' }}>
              {confirmation.summaryDestination}
            </strong>{' '}
            {confirmation.autoSend.adminSent && confirmation.autoSend.requesterSent
              ? `has been saved and sent automatically via WhatsApp to both our desk (${settings.contact.phone}) and ${phone}.`
              : `has been saved and prepared for our WhatsApp (${settings.contact.phone}). Our team will contact you at ${phone} shortly.`}
          </p>

          {confirmation.autoSend.configured && (
            <div
              className="rounded-lg p-3.5 mb-5 text-xs sm:text-sm border text-left space-y-1.5"
              style={{
                backgroundColor:
                  confirmation.autoSend.adminSent && confirmation.autoSend.requesterSent
                    ? '#F0FDF4'
                    : '#FFFBEB',
                borderColor:
                  confirmation.autoSend.adminSent && confirmation.autoSend.requesterSent
                    ? '#BBF7D0'
                    : '#FDE68A',
                color: '#1F1B18',
              }}
            >
              <div>
                <strong>Admin WhatsApp:</strong>{' '}
                {confirmation.autoSend.adminSent
                  ? 'Sent automatically'
                  : confirmation.autoSend.adminError || 'Pending — use the button below'}
              </div>
              <div>
                <strong>Requester WhatsApp:</strong>{' '}
                {confirmation.autoSend.requesterSent
                  ? 'Sent automatically'
                  : confirmation.autoSend.requesterError || 'Pending — use the button below'}
              </div>
            </div>
          )}

          <div
            className="rounded-lg p-4 mb-5 text-sm border"
            style={{
              backgroundColor: 'var(--brand-surface-soft)',
              borderColor: 'var(--brand-border)',
            }}
          >
            <span style={{ color: 'var(--brand-muted)' }}>Enquiry Reference: </span>
            <strong className="tabular-nums font-mono">{confirmation.id}</strong>
          </div>

          <div
            className="rounded-xl p-4 sm:p-5 mb-7 text-left border"
            style={{
              backgroundColor: 'var(--brand-bg)',
              borderColor: 'var(--brand-border)',
            }}
          >
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span
                className="text-xs font-semibold"
                style={{ color: 'var(--brand-primary)' }}
              >
                Requester Confirmation Copy
              </span>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(confirmation.requesterMessage);
                    setCopiedRequesterMsg(true);
                    window.setTimeout(() => setCopiedRequesterMsg(false), 2000);
                  } catch {
                    setCopiedRequesterMsg(false);
                  }
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md border cursor-pointer hover:opacity-85"
                style={{
                  borderColor: 'var(--brand-border)',
                  color: 'var(--brand-text)',
                  backgroundColor: 'var(--brand-surface)',
                }}
              >
                {copiedRequesterMsg ? (
                  <>
                    <Check className="w-3.5 h-3.5" style={{ color: 'var(--brand-accent)' }} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Message</span>
                  </>
                )}
              </button>
            </div>
            <pre
              className="text-xs sm:text-sm whitespace-pre-wrap break-words font-sans leading-relaxed"
              style={{ color: 'var(--brand-text)' }}
            >
              {confirmation.requesterMessage}
            </pre>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3">
            <a
              href={confirmation.adminWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 btn-accent px-5 py-2.5 rounded-lg text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Open Admin WhatsApp ({settings.contact.phone})</span>
            </a>
            <a
              href={confirmation.requesterWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send Copy to Requester ({confirmation.requesterPhone})</span>
            </a>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg text-sm font-semibold border cursor-pointer"
              style={{
                borderColor: 'var(--brand-border)',
                color: 'var(--brand-text)',
              }}
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-8">
        <p className="text-xs font-semibold mb-2" style={{ color: 'var(--brand-primary)' }}>
          Hubballi Pickups · All Over India
        </p>
        <h1 className="font-heading text-3xl sm:text-5xl font-bold leading-tight mb-3">
          Send Enquiry
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--brand-muted)' }}>
          Enter your trip details below. When you click <strong>Submit Booking Enquiry</strong>, your enquiry is saved and sent directly to our WhatsApp ({settings.contact.phone}).
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border p-6 sm:p-8 space-y-5"
        style={{
          backgroundColor: 'var(--brand-surface)',
          borderColor: 'var(--brand-border)',
        }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bk-pickup" className="block text-sm font-semibold mb-1.5">
              Pickup City *
            </label>
            <input
              id="bk-pickup"
              type="text"
              required
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              placeholder="Hubballi"
              className="w-full h-11 px-3.5 rounded-lg border text-sm"
              style={{
                backgroundColor: 'var(--brand-bg)',
                borderColor: 'var(--brand-border)',
                color: 'var(--brand-text)',
              }}
            />
          </div>

          <div>
            <label htmlFor="bk-destination" className="block text-sm font-semibold mb-1.5">
              Destination / Route *
            </label>
            <input
              id="bk-destination"
              type="text"
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. Goa, Bengaluru, Mumbai, Delhi..."
              className="w-full h-11 px-3.5 rounded-lg border text-sm"
              style={{
                backgroundColor: 'var(--brand-bg)',
                borderColor: errors.destination ? '#B91C1C' : 'var(--brand-border)',
                color: 'var(--brand-text)',
              }}
            />
            {errors.destination && (
              <p className="text-xs text-red-700 mt-1">{errors.destination}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bk-name" className="block text-sm font-semibold mb-1.5">
              Full Name *
            </label>
            <input
              id="bk-name"
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Amit Kulkarni"
              className="w-full h-11 px-3.5 rounded-lg border text-sm"
              style={{
                backgroundColor: 'var(--brand-bg)',
                borderColor: errors.customerName ? '#B91C1C' : 'var(--brand-border)',
                color: 'var(--brand-text)',
              }}
            />
            {errors.customerName && (
              <p className="text-xs text-red-700 mt-1">{errors.customerName}</p>
            )}
          </div>

          <div>
            <label htmlFor="bk-phone" className="block text-sm font-semibold mb-1.5">
              Mobile / WhatsApp Number *
            </label>
            <input
              id="bk-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91-7829667820"
              className="w-full h-11 px-3.5 rounded-lg border text-sm tabular-nums"
              style={{
                backgroundColor: 'var(--brand-bg)',
                borderColor: errors.phone ? '#B91C1C' : 'var(--brand-border)',
                color: 'var(--brand-text)',
              }}
            />
            {errors.phone && (
              <p className="text-xs text-red-700 mt-1">{errors.phone}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="bk-email" className="block text-sm font-semibold mb-1.5">
            Email Address <span className="font-normal" style={{ color: 'var(--brand-muted)' }}>(optional)</span>
          </label>
          <input
            id="bk-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com (optional)"
            className="w-full h-11 px-3.5 rounded-lg border text-sm"
            style={{
              backgroundColor: 'var(--brand-bg)',
              borderColor: errors.email ? '#B91C1C' : 'var(--brand-border)',
              color: 'var(--brand-text)',
            }}
          />
          {errors.email && <p className="text-xs text-red-700 mt-1">{errors.email}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bk-date" className="block text-sm font-semibold mb-1.5">
              Preferred Travel Date *
            </label>
            <input
              id="bk-date"
              type="date"
              required
              value={travelDate}
              onChange={(e) => setTravelDate(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border text-sm tabular-nums"
              style={{
                backgroundColor: 'var(--brand-bg)',
                borderColor: errors.travelDate ? '#B91C1C' : 'var(--brand-border)',
                color: 'var(--brand-text)',
              }}
            />
            {errors.travelDate && (
              <p className="text-xs text-red-700 mt-1">{errors.travelDate}</p>
            )}
          </div>

          <div>
            <label htmlFor="bk-travelers" className="block text-sm font-semibold mb-1.5">
              Number of Travelers *
            </label>
            <input
              id="bk-travelers"
              type="number"
              min={1}
              max={50}
              required
              value={travelers}
              onChange={(e) => setTravelers(Number(e.target.value))}
              className="w-full h-11 px-3.5 rounded-lg border text-sm tabular-nums"
              style={{
                backgroundColor: 'var(--brand-bg)',
                borderColor: errors.travelers ? '#B91C1C' : 'var(--brand-border)',
                color: 'var(--brand-text)',
              }}
            />
            {errors.travelers && (
              <p className="text-xs text-red-700 mt-1">{errors.travelers}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="bk-message" className="block text-sm font-semibold mb-1.5">
            Notes or Pickup Landmark <span className="font-normal" style={{ color: 'var(--brand-muted)' }}>(optional)</span>
          </label>
          <textarea
            id="bk-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share pickup time, railway station/airport/home area in Hubballi, one-way or round trip, or car preference (Sedan/SUV/Innova)..."
            className="w-full p-3.5 rounded-lg border text-sm leading-relaxed"
            style={{
              backgroundColor: 'var(--brand-bg)',
              borderColor: errors.message ? '#B91C1C' : 'var(--brand-border)',
              color: 'var(--brand-text)',
            }}
          />
          {errors.message && (
            <p className="text-xs text-red-700 mt-1">{errors.message}</p>
          )}
        </div>

        {submitError && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
            {submitError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full btn-primary py-3.5 px-6 rounded-lg text-base font-semibold cursor-pointer disabled:opacity-60"
        >
          {submitting ? 'Submitting Enquiry...' : 'Submit Booking Enquiry'}
        </button>

        <p className="text-xs text-center pt-1" style={{ color: 'var(--brand-muted)' }}>
          Need immediate assistance? Call{' '}
          <a
            href={`tel:${settings.contact.phone.replace(/\s+/g, '')}`}
            className="font-semibold underline tabular-nums"
            style={{ color: 'var(--brand-text)' }}
          >
            {settings.contact.phone}
          </a>{' '}
          ({settings.contact.hours}).
        </p>
      </form>
    </div>
  );
}
