/**
 * Core TypeScript types matching firebase-blueprint.json & firestore.rules.
 */

export type TravelRegion =
  | 'North India'
  | 'South India'
  | 'West India'
  | 'East India'
  | 'Heritage'
  | 'Beach'
  | 'Hills';

export type BookingStatus = 'new' | 'contacted' | 'confirmed' | 'cancelled';

export type HeadingFont =
  | 'Playfair Display'
  | 'Cormorant Garamond'
  | 'Bricolage Grotesque'
  | 'Outfit'
  | 'Cinzel';

export type BodyFont = 'Plus Jakarta Sans' | 'DM Sans' | 'Manrope' | 'Lora';

export type HomeSectionId =
  | 'hero'
  | 'search'
  | 'featured'
  | 'reasons'
  | 'testimonials'
  | 'cta';

export type PageRoute =
  | 'home'
  | 'packages'
  | 'package-detail'
  | 'book'
  | 'about'
  | 'contact'
  | 'admin';

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
}

export interface TravelPackage {
  id: string;
  title: string;
  slug: string;
  destination: string;
  region: TravelRegion;
  duration: string;
  days: number;
  nights: number;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  shortDescription: string;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  itinerary: ItineraryDay[];
  featured: boolean;
  bestTime: string;
  groupSize: string;
  active: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookingEnquiry {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  travelDate: string;
  travelers: number;
  packageId: string;
  packageTitle: string;
  message: string;
  status: BookingStatus;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ThemeSettings {
  primary: string;
  secondary: string;
  accent: string;
  gold: string;
  background: string;
  surface: string;
  text: string;
  headingFont: HeadingFont;
  bodyFont: BodyFont;
  presetName: string;
}

export interface LayoutSettings {
  sectionOrder: HomeSectionId[];
  visibleSections: Record<HomeSectionId, boolean>;
  heroStyle: 'split' | 'fullbleed';
}

export interface ContactSettings {
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  mapEmbedLabel: string;
}

export interface AboutSettings {
  title: string;
  story: string;
  promise: string;
  yearsExperience: string;
  happyTravelers: string;
  destinationsCount: string;
}

export interface GalleryItem {
  url: string;
  label: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  logoUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  aboutImageUrl?: string;
  heroCtaText: string;
  galleryEnabled?: boolean;
  galleryItems?: GalleryItem[];
  theme: ThemeSettings;
  layout: LayoutSettings;
  contact: ContactSettings;
  about: AboutSettings;
  updatedAt?: unknown;
}

export interface AdminMember {
  uid: string;
  email: string;
  addedAt?: unknown;
}

export interface MediaAsset {
  id: string;
  name: string;
  dataUrl: string;
  sizeKB: number;
  createdAt?: unknown;
}
