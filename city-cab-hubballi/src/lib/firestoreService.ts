import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_PACKAGES, DEFAULT_SITE_SETTINGS } from '../data/defaults';
import type {
  AdminMember,
  BookingEnquiry,
  BookingStatus,
  MediaAsset,
  SiteSettings,
  TravelPackage,
} from '../types';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import { sanitizeImageUrl } from './validation';

/**
 * Load global site settings (theme, fonts, logo, layout, contact, about).
 * Returns null if not yet initialized in Firestore.
 */
export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  const path = 'siteSettings/main';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<SiteSettings>;
    const rawBrand = (data.brandName || '').trim();
    const isLegacyName =
      !rawBrand ||
      rawBrand.toLowerCase().includes('safar rang') ||
      rawBrand === 'City Cab';
    const isLegacyContact =
      !data.contact?.whatsapp || data.contact.whatsapp === '919876543210';

    const resolvedStory = (data.about?.story || DEFAULT_SITE_SETTINGS.about.story).replace(
      /Safar Rang/gi,
      'City Cab Hubballi',
    );

    return {
      ...DEFAULT_SITE_SETTINGS,
      ...data,
      brandName: isLegacyName ? DEFAULT_SITE_SETTINGS.brandName : rawBrand,
      tagline:
        isLegacyName && data.tagline?.includes('Comfortable journeys across India')
          ? DEFAULT_SITE_SETTINGS.tagline
          : data.tagline || DEFAULT_SITE_SETTINGS.tagline,
      heroTitle:
        isLegacyName && data.heroTitle?.includes('Thoughtful India Journeys')
          ? DEFAULT_SITE_SETTINGS.heroTitle
          : data.heroTitle || DEFAULT_SITE_SETTINGS.heroTitle,
      heroSubtitle:
        isLegacyName && data.heroSubtitle?.includes('Clean hotels, reliable AC vehicles')
          ? DEFAULT_SITE_SETTINGS.heroSubtitle
          : data.heroSubtitle || DEFAULT_SITE_SETTINGS.heroSubtitle,
      heroCtaText:
        !data.heroCtaText ||
        data.heroCtaText === 'Explore Routes' ||
        data.heroCtaText === 'Explore Packages'
          ? 'Send Enquiry'
          : data.heroCtaText,
      aboutImageUrl: data.aboutImageUrl || data.heroImageUrl || DEFAULT_SITE_SETTINGS.aboutImageUrl,
      galleryEnabled: data.galleryEnabled !== false,
      galleryItems: Array.isArray(data.galleryItems)
        ? data.galleryItems
            .filter((item) => item && typeof item.url === 'string' && item.url.trim())
            .slice(0, 25)
            .map((item) => ({
              url: sanitizeImageUrl(item.url),
              label: String(item.label ?? '').trim().slice(0, 60),
            }))
            .filter((item) => Boolean(item.url))
        : [],
      theme: { ...DEFAULT_SITE_SETTINGS.theme, ...(data.theme || {}) },
      layout: {
        ...DEFAULT_SITE_SETTINGS.layout,
        ...(data.layout || {}),
        visibleSections: {
          ...DEFAULT_SITE_SETTINGS.layout.visibleSections,
          ...(data.layout?.visibleSections || {}),
          search: false,
          featured: false,
          cta: false,
        },
      },
      contact: isLegacyContact
        ? { ...DEFAULT_SITE_SETTINGS.contact }
        : { ...DEFAULT_SITE_SETTINGS.contact, ...(data.contact || {}) },
      about: {
        ...DEFAULT_SITE_SETTINGS.about,
        ...(data.about || {}),
        story: resolvedStory,
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Save site settings (admin only). Strips undefined fields and sets server timestamp.
 */
export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const path = 'siteSettings/main';
  const ALLOWED_SECTIONS = new Set([
    'hero',
    'search',
    'featured',
    'reasons',
    'testimonials',
    'cta',
  ]);
  const ALLOWED_HEADING_FONTS = new Set([
    'Playfair Display',
    'Cormorant Garamond',
    'Bricolage Grotesque',
    'Outfit',
    'Cinzel',
  ]);
  const ALLOWED_BODY_FONTS = new Set([
    'Plus Jakarta Sans',
    'DM Sans',
    'Manrope',
    'Lora',
  ]);
  const hex = (val: string | undefined, fallback: string) =>
    typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim())
      ? val.trim().toUpperCase()
      : fallback;
  const str = (val: string | undefined, max: number) =>
    String(val ?? '').trim().slice(0, max);

  const safeBrand = str(settings.brandName, 60);
  const safeHeroTitle = str(settings.heroTitle, 120);
  const safeCta = str(settings.heroCtaText, 40);
  const safePreset = str(settings.theme?.presetName, 40);
  const safeHeadingFont = ALLOWED_HEADING_FONTS.has(settings.theme?.headingFont)
    ? settings.theme.headingFont
    : DEFAULT_SITE_SETTINGS.theme.headingFont;
  const safeBodyFont = ALLOWED_BODY_FONTS.has(settings.theme?.bodyFont)
    ? settings.theme.bodyFont
    : DEFAULT_SITE_SETTINGS.theme.bodyFont;
  const safeSectionOrder = (settings.layout?.sectionOrder || [])
    .filter((id) => ALLOWED_SECTIONS.has(id))
    .slice(0, 8);

  const payload = {
    brandName: safeBrand.length >= 2 ? safeBrand : DEFAULT_SITE_SETTINGS.brandName,
    tagline: str(settings.tagline, 140),
    logoUrl: sanitizeImageUrl(settings.logoUrl || ''),
    heroTitle: safeHeroTitle.length >= 3 ? safeHeroTitle : DEFAULT_SITE_SETTINGS.heroTitle,
    heroSubtitle: str(settings.heroSubtitle, 320),
    heroImageUrl: sanitizeImageUrl(settings.heroImageUrl || ''),
    aboutImageUrl: sanitizeImageUrl(settings.aboutImageUrl || settings.heroImageUrl || ''),
    heroCtaText: safeCta.length >= 1 ? safeCta : 'Send Enquiry',
    galleryEnabled: settings.galleryEnabled !== false,
    galleryItems: (settings.galleryItems || [])
      .slice(0, 25)
      .map((item) => ({
        url: sanitizeImageUrl(item.url || ''),
        label: str(item.label, 60),
      }))
      .filter((item) => Boolean(item.url)),
    theme: {
      primary: hex(settings.theme?.primary, DEFAULT_SITE_SETTINGS.theme.primary),
      secondary: hex(settings.theme?.secondary, DEFAULT_SITE_SETTINGS.theme.secondary),
      accent: hex(settings.theme?.accent, DEFAULT_SITE_SETTINGS.theme.accent),
      gold: hex(settings.theme?.gold, DEFAULT_SITE_SETTINGS.theme.gold),
      background: hex(settings.theme?.background, DEFAULT_SITE_SETTINGS.theme.background),
      surface: hex(settings.theme?.surface, DEFAULT_SITE_SETTINGS.theme.surface),
      text: hex(settings.theme?.text, DEFAULT_SITE_SETTINGS.theme.text),
      headingFont: safeHeadingFont,
      bodyFont: safeBodyFont,
      presetName: safePreset.length >= 1 ? safePreset : 'Custom',
    },
    layout: {
      sectionOrder:
        safeSectionOrder.length > 0
          ? safeSectionOrder
          : DEFAULT_SITE_SETTINGS.layout.sectionOrder,
      visibleSections: {
        hero: Boolean(settings.layout?.visibleSections?.hero ?? true),
        search: Boolean(settings.layout?.visibleSections?.search ?? false),
        featured: Boolean(settings.layout?.visibleSections?.featured ?? false),
        reasons: Boolean(settings.layout?.visibleSections?.reasons ?? true),
        testimonials: Boolean(settings.layout?.visibleSections?.testimonials ?? true),
        cta: Boolean(settings.layout?.visibleSections?.cta ?? false),
      },
      heroStyle: settings.layout?.heroStyle === 'fullbleed' ? 'fullbleed' : 'split',
    },
    contact: {
      phone: str(settings.contact?.phone, 30),
      whatsapp: str(settings.contact?.whatsapp, 25),
      email: str(settings.contact?.email, 120),
      address: str(settings.contact?.address, 240),
      hours: str(settings.contact?.hours, 100),
      mapEmbedLabel: str(settings.contact?.mapEmbedLabel, 120),
    },
    about: {
      title: str(settings.about?.title, 120),
      story: str(settings.about?.story, 1500),
      promise: str(settings.about?.promise, 400),
      yearsExperience: str(settings.about?.yearsExperience, 20),
      happyTravelers: str(settings.about?.happyTravelers, 20),
      destinationsCount: str(settings.about?.destinationsCount, 20),
    },
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'siteSettings', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Fetch active travel packages for public pages (enforces active == true in query).
 */
export async function fetchPublicPackages(): Promise<TravelPackage[]> {
  const path = 'packages';
  try {
    const q = query(
      collection(db, path),
      where('active', '==', true),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<TravelPackage, 'id'>) }))
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Fetch all packages including hidden drafts (admin only).
 */
export async function fetchAllPackagesAdmin(): Promise<TravelPackage[]> {
  const path = 'packages';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<TravelPackage, 'id'>) }))
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Create or update a travel package (admin only).
 */
export async function savePackageAdmin(
  id: string,
  data: Omit<TravelPackage, 'id' | 'createdAt' | 'updatedAt'>,
  isNew: boolean,
): Promise<void> {
  const path = `packages/${id}`;
  const cleanPayload: Record<string, unknown> = {
    title: data.title.trim().slice(0, 120),
    slug: data.slug.trim().slice(0, 120),
    destination: data.destination.trim().slice(0, 100),
    region: data.region,
    duration: data.duration.trim().slice(0, 40),
    days: Number(data.days),
    nights: Number(data.nights),
    price: Number(data.price),
    imageUrl: sanitizeImageUrl(data.imageUrl),
    shortDescription: data.shortDescription.trim().slice(0, 280),
    highlights: data.highlights.map((s) => s.trim()).filter(Boolean).slice(0, 10),
    inclusions: data.inclusions.map((s) => s.trim()).filter(Boolean).slice(0, 15),
    exclusions: data.exclusions.map((s) => s.trim()).filter(Boolean).slice(0, 15),
    itinerary: data.itinerary.slice(0, 15).map((item, idx) => ({
      day: Number(item.day || idx + 1),
      title: String(item.title || '').trim().slice(0, 120),
      description: String(item.description || '').trim().slice(0, 600),
    })),
    featured: Boolean(data.featured),
    bestTime: data.bestTime.trim().slice(0, 80),
    groupSize: data.groupSize.trim().slice(0, 60),
    active: Boolean(data.active),
    sortOrder: Number(data.sortOrder ?? 10),
    updatedAt: serverTimestamp(),
  };

  if (data.originalPrice && data.originalPrice > 0) {
    cleanPayload.originalPrice = Number(data.originalPrice);
  }

  try {
    if (isNew) {
      cleanPayload.createdAt = serverTimestamp();
      await setDoc(doc(db, 'packages', id), cleanPayload);
    } else {
      await updateDoc(doc(db, 'packages', id), cleanPayload);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      path,
    );
  }
}

/**
 * Update just a package's photo URL from the centralized Admin Images tab.
 */
export async function updatePackageImageAdmin(
  id: string,
  imageUrl: string,
): Promise<void> {
  const path = `packages/${id}`;
  try {
    await updateDoc(doc(db, 'packages', id), {
      imageUrl: sanitizeImageUrl(imageUrl),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Delete a travel package (admin only).
 */
export async function deletePackageAdmin(id: string): Promise<void> {
  const path = `packages/${id}`;
  try {
    await deleteDoc(doc(db, 'packages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Submit a new customer booking or travel enquiry (public).
 * Generates a clean reference ID returned to the customer confirmation screen.
 */
export async function submitBookingEnquiry(input: {
  customerName: string;
  phone: string;
  email: string;
  travelDate: string;
  travelers: number;
  packageId: string;
  packageTitle: string;
  message: string;
}): Promise<string> {
  const bookingRef = doc(collection(db, 'bookings'));
  const path = `bookings/${bookingRef.id}`;
  try {
    await setDoc(bookingRef, {
      customerName: input.customerName.trim().slice(0, 100),
      phone: input.phone.trim().slice(0, 25),
      email: input.email.trim().slice(0, 120),
      travelDate: input.travelDate.trim().slice(0, 20),
      travelers: Number(input.travelers),
      packageId: input.packageId.trim().slice(0, 128),
      packageTitle: input.packageTitle.trim().slice(0, 140),
      message: input.message.trim().slice(0, 1200),
      status: 'new',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return bookingRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Fetch all customer bookings/enquiries ordered newest first (admin only).
 */
export async function fetchBookingsAdmin(): Promise<BookingEnquiry[]> {
  const path = 'bookings';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<BookingEnquiry, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Update booking status and internal owner notes (admin only).
 */
export async function updateBookingStatusAdmin(
  id: string,
  status: BookingStatus,
  adminNotes: string,
): Promise<void> {
  const path = `bookings/${id}`;
  try {
    await updateDoc(doc(db, 'bookings', id), {
      status,
      adminNotes: adminNotes.trim().slice(0, 600),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Delete a booking submission (admin only).
 */
export async function deleteBookingAdmin(id: string): Promise<void> {
  const path = `bookings/${id}`;
  try {
    await deleteDoc(doc(db, 'bookings', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Check whether the currently signed-in user is an authorized admin.
 */
export async function checkIsAdminUser(
  uid: string,
  email: string | null,
  emailVerified: boolean,
): Promise<boolean> {
  if (!emailVerified) return false;
  if (email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

/**
 * Fetch extra admin members (admin only).
 */
export async function fetchAdminsList(): Promise<AdminMember[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => ({
      uid: d.id,
      ...(d.data() as Omit<AdminMember, 'uid'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Explicit user-triggered initial seed: writes default settings and sample packages
 * into Firestore in a single batch (admin only). Never called automatically on mount.
 */
export async function seedSampleDataAdmin(): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'siteSettings', 'main'), {
      ...DEFAULT_SITE_SETTINGS,
      updatedAt: serverTimestamp(),
    });

    for (const pkg of DEFAULT_PACKAGES) {
      const { id, ...rest } = pkg;
      batch.set(doc(db, 'packages', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'packages/seed');
  }
}

/**
 * Fetch uploaded brand images from /media (bounded & public-safe).
 */
export async function fetchMediaGallery(): Promise<MediaAsset[]> {
  const path = 'media';
  try {
    const q = query(
      collection(db, path),
      where('sizeKB', '<=', 400),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<MediaAsset, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Upload a compressed image from the admin's laptop/PC into /media.
 */
export async function uploadMediaAssetAdmin(input: {
  name: string;
  dataUrl: string;
  sizeKB: number;
}): Promise<MediaAsset> {
  const ref = doc(collection(db, 'media'));
  const path = `media/${ref.id}`;
  try {
    await setDoc(ref, {
      name: input.name.trim().slice(0, 80) || 'Uploaded Image',
      dataUrl: input.dataUrl,
      sizeKB: Math.min(400, Math.max(1, Math.round(input.sizeKB))),
      createdAt: serverTimestamp(),
    });
    return {
      id: ref.id,
      name: input.name.trim().slice(0, 80) || 'Uploaded Image',
      dataUrl: input.dataUrl,
      sizeKB: Math.min(400, Math.max(1, Math.round(input.sizeKB))),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Delete an uploaded image from /media (admin only).
 */
export async function deleteMediaAssetAdmin(id: string): Promise<void> {
  const path = `media/${id}`;
  try {
    await deleteDoc(doc(db, 'media', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
