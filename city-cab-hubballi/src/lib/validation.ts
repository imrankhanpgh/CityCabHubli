import type { SiteSettings, TravelPackage } from '../types';

/**
 * Client-side validation mirroring firebase-blueprint.json & firestore.rules constraints.
 */
export const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const PHONE_REGEX = /^[0-9+()\-\s]{7,25}$/;
export const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;
export const SLUG_REGEX = /^[a-z0-9-]+$/;

export interface BookingFormInput {
  customerName: string;
  phone: string;
  email: string;
  travelDate: string;
  travelers: number;
  packageId: string;
  packageTitle: string;
  message: string;
}

export function validateBookingForm(input: BookingFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = input.customerName.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();
  const date = input.travelDate.trim();
  const message = input.message.trim();

  if (name.length < 2 || name.length > 100) {
    errors.customerName = 'Please enter your full name (2–100 characters).';
  }
  if (!PHONE_REGEX.test(phone)) {
    errors.phone = 'Please enter a valid mobile or phone number.';
  }
  if (email.length > 0 && (!EMAIL_REGEX.test(email) || email.length > 120)) {
    errors.email = 'Please enter a valid email address or leave it blank.';
  }
  if (date.length < 8 || date.length > 20) {
    errors.travelDate = 'Please select your preferred travel date.';
  }
  if (!Number.isFinite(input.travelers) || input.travelers < 1 || input.travelers > 50) {
    errors.travelers = 'Number of travelers must be between 1 and 50.';
  }
  if (message.length > 1200) {
    errors.message = 'Message must be 1,200 characters or fewer.';
  }

  return errors;
}

export function sanitizeImageUrl(raw: string): string {
  const trimmed = raw.trim().slice(0, 500);
  if (!trimmed) return '';
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/assets/') ||
    /^media:[a-zA-Z0-9_\-]+$/.test(trimmed)
  ) {
    return trimmed;
  }
  return '';
}

export function validatePackageInput(pkg: Omit<TravelPackage, 'id'>): string | null {
  if (pkg.title.trim().length < 3 || pkg.title.trim().length > 120) {
    return 'Package title must be between 3 and 120 characters.';
  }
  if (!SLUG_REGEX.test(pkg.slug) || pkg.slug.length < 2) {
    return 'URL slug can only contain lowercase letters, numbers, and hyphens.';
  }
  if (pkg.destination.trim().length < 2 || pkg.destination.trim().length > 100) {
    return 'Destination must be between 2 and 100 characters.';
  }
  if (pkg.duration.trim().length < 2 || pkg.duration.trim().length > 40) {
    return 'Duration label must be between 2 and 40 characters.';
  }
  if (pkg.days < 1 || pkg.days > 30 || pkg.nights < 0 || pkg.nights > 30) {
    return 'Days must be 1–30 and nights must be 0–30.';
  }
  if (!Number.isFinite(pkg.price) || pkg.price < 500 || pkg.price > 1000000) {
    return 'Price must be between ₹500 and ₹10,00,000.';
  }
  if (pkg.shortDescription.trim().length < 10 || pkg.shortDescription.trim().length > 280) {
    return 'Short description must be between 10 and 280 characters.';
  }
  if (pkg.imageUrl && !sanitizeImageUrl(pkg.imageUrl)) {
    return 'Image URL must start with https://, http://, or /src/assets/.';
  }
  if (pkg.highlights.length > 10) return 'Maximum 10 highlights allowed.';
  if (pkg.inclusions.length > 15) return 'Maximum 15 inclusions allowed.';
  if (pkg.exclusions.length > 15) return 'Maximum 15 exclusions allowed.';
  if (pkg.itinerary.length > 15) return 'Maximum 15 itinerary days allowed.';
  return null;
}

export function validateSiteSettings(settings: SiteSettings): string | null {
  if (settings.brandName.trim().length < 2 || settings.brandName.trim().length > 60) {
    return 'Brand name must be between 2 and 60 characters.';
  }
  if (settings.heroTitle.trim().length < 3 || settings.heroTitle.trim().length > 120) {
    return 'Hero heading must be between 3 and 120 characters.';
  }
  const colorFields = [
    settings.theme.primary,
    settings.theme.secondary,
    settings.theme.accent,
    settings.theme.gold,
    settings.theme.background,
    settings.theme.surface,
    settings.theme.text,
  ];
  if (colorFields.some((c) => !HEX_COLOR_REGEX.test(c))) {
    return 'All theme colors must be valid 6-digit hex codes (e.g. #D95F0E).';
  }
  if (settings.logoUrl && !sanitizeImageUrl(settings.logoUrl)) {
    return 'Logo URL must start with https://, http://, or /src/assets/.';
  }
  if (settings.heroImageUrl && !sanitizeImageUrl(settings.heroImageUrl)) {
    return 'Banner image URL must start with https://, http://, or /src/assets/.';
  }
  if (settings.aboutImageUrl && !sanitizeImageUrl(settings.aboutImageUrl)) {
    return 'About image URL must start with https://, http://, or /src/assets/.';
  }
  return null;
}
