import type { BookingEnquiry } from '../types';

export interface EnquiryMessageFields {
  ref: string;
  name: string;
  phone: string;
  email?: string;
  pickupCity: string;
  destination: string;
  travelDate: string;
  travelers: number;
  notes?: string;
}

/**
 * Normalize Indian or international phone numbers to digits suitable for wa.me links.
 * Bare 10-digit numbers (and 11-digit numbers starting with 0) default to India (+91).
 */
export function normalizeWhatsAppDigits(rawPhone: string, fallback = ''): string {
  let digits = rawPhone.replace(/[^0-9]/g, '');
  if (!digits) return fallback.replace(/[^0-9]/g, '');
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (digits.length === 10) {
    digits = `91${digits}`;
  }
  return digits;
}

/**
 * Build a WhatsApp chat URL targeting a normalized phone number.
 */
export function buildDirectWhatsAppUrl(phone: string, message: string): string {
  const digits = normalizeWhatsAppDigits(phone, '917829667820');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Build the enquiry message body with a custom heading and identical details
 * so both Admin and Requester copies match line for line.
 */
export function buildEnquiryMessage(
  heading: string,
  fields: EnquiryMessageFields,
): string {
  return [
    heading,
    `Ref: ${fields.ref}`,
    `Name: ${fields.name}`,
    `Phone: ${fields.phone}`,
    fields.email?.trim() ? `Email: ${fields.email.trim()}` : '',
    `Pickup City: ${fields.pickupCity}`,
    `Destination: ${fields.destination}`,
    `Travel Date: ${fields.travelDate}`,
    `Travelers: ${fields.travelers}`,
    fields.notes?.trim() ? `Notes: ${fields.notes.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

/**
 * Reconstruct structured enquiry fields from a stored Firestore BookingEnquiry
 * document so Admin can send the exact requester confirmation copy later too.
 */
export function parseBookingEnquiryFields(booking: BookingEnquiry): EnquiryMessageFields {
  const parts = (booking.message || '')
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);

  let pickupCity = 'Hubballi';
  let destination = '';
  const extraNotes: string[] = [];

  for (const part of parts) {
    if (part.startsWith('Pickup:')) {
      pickupCity = part.slice('Pickup:'.length).trim() || 'Hubballi';
    } else if (part.startsWith('Destination:')) {
      destination = part.slice('Destination:'.length).trim();
    } else if (part.startsWith('Notes:')) {
      extraNotes.push(part.slice('Notes:'.length).trim());
    } else {
      extraNotes.push(part);
    }
  }

  if (!destination && booking.packageTitle) {
    const toIndex = booking.packageTitle.toLowerCase().indexOf(' to ');
    destination =
      toIndex >= 0
        ? booking.packageTitle.slice(toIndex + 4).trim()
        : booking.packageTitle.trim();
  }

  return {
    ref: booking.id.slice(0, 8).toUpperCase(),
    name: booking.customerName,
    phone: booking.phone,
    email: booking.email || undefined,
    pickupCity,
    destination: destination || 'Anywhere in India',
    travelDate: booking.travelDate,
    travelers: booking.travelers,
    notes: extraNotes.filter(Boolean).join(' | ') || undefined,
  };
}
