import type {
  BodyFont,
  HeadingFont,
  HomeSectionId,
  SiteSettings,
  ThemeSettings,
  TravelPackage,
  TravelRegion,
} from '../types';

/**
 * Generated high-resolution Indian travel photography assets.
 * Referenced via /src/assets/images/... so Vite copies them cleanly in dev and build.
 */
export const STOCK_IMAGES = {
  heroRamparts: '/src/assets/images/hero_india_journey_1798562947735.jpg',
  rajasthan: '/src/assets/images/pkg_rajasthan_palace_1798562948081.jpg',
  kerala: '/src/assets/images/pkg_kerala_backwaters_1798562947933.jpg',
  goa: '/src/assets/images/pkg_goa_coast_1798562950016.jpg',
  kashmir: '/src/assets/images/pkg_kashmir_lake_1798562950380.jpg',
  varanasi: '/src/assets/images/pkg_varanasi_ghats_1798562950434.jpg',
};

export const IMAGE_PRESET_OPTIONS = [
  { label: 'Amber Fort & Lake (Jaipur)', url: STOCK_IMAGES.rajasthan },
  { label: 'Kerala Backwaters Houseboat', url: STOCK_IMAGES.kerala },
  { label: 'South Goa Beach Cove', url: STOCK_IMAGES.goa },
  { label: 'Dal Lake Shikara (Kashmir)', url: STOCK_IMAGES.kashmir },
  { label: 'Varanasi Ghats Sunrise', url: STOCK_IMAGES.varanasi },
  { label: 'Jaipur Hills Sunset', url: STOCK_IMAGES.heroRamparts },
];

export const TRAVEL_REGIONS: TravelRegion[] = [
  'North India',
  'South India',
  'West India',
  'East India',
  'Heritage',
  'Beach',
  'Hills',
];

export const HEADING_FONTS: HeadingFont[] = [
  'Playfair Display',
  'Cormorant Garamond',
  'Bricolage Grotesque',
  'Outfit',
  'Cinzel',
];

export const BODY_FONTS: BodyFont[] = [
  'Plus Jakarta Sans',
  'DM Sans',
  'Manrope',
  'Lora',
];

export const SECTION_LABELS: Record<HomeSectionId, string> = {
  hero: 'Hero Banner',
  search: 'Quick Route Enquiry (Removed)',
  featured: 'Featured Travel Packages (Disabled)',
  reasons: 'Why Travel With Us',
  testimonials: 'Guest Stories',
  cta: 'Bottom Enquiry Banner (Removed)',
};

export const THEME_PRESETS: ThemeSettings[] = [
  {
    presetName: 'Classic Saffron',
    primary: '#D95F0E',
    secondary: '#8E1B24',
    accent: '#14532D',
    gold: '#B9820B',
    background: '#FFFDF9',
    surface: '#FFFFFF',
    text: '#1F1B18',
    headingFont: 'Playfair Display',
    bodyFont: 'Plus Jakarta Sans',
  },
  {
    presetName: 'Royal Jaipur',
    primary: '#1E3A8A',
    secondary: '#9F1239',
    accent: '#B45309',
    gold: '#C89211',
    background: '#FCFBF8',
    surface: '#FFFFFF',
    text: '#1A1E2B',
    headingFont: 'Cinzel',
    bodyFont: 'DM Sans',
  },
  {
    presetName: 'Emerald Kerala',
    primary: '#0F6B4E',
    secondary: '#7C2D12',
    accent: '#D97706',
    gold: '#B58900',
    background: '#FAFDFB',
    surface: '#FFFFFF',
    text: '#182420',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Plus Jakarta Sans',
  },
  {
    presetName: 'Festive Sindoor',
    primary: '#A61C3C',
    secondary: '#D95F0E',
    accent: '#0E5A4C',
    gold: '#C49102',
    background: '#FFFBF7',
    surface: '#FFFFFF',
    text: '#23171A',
    headingFont: 'Bricolage Grotesque',
    bodyFont: 'Manrope',
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'City Cab Hubballi',
  tagline: 'Comfortable cab pickups from Hubballi to anywhere in India.',
  logoUrl: '',
  heroTitle: 'Hubballi Pickups to Anywhere in India',
  heroSubtitle:
    'Clean AC cabs, trusted drivers, and comfortable outstation trips starting right from Hubballi — covering Goa, Rajasthan, Kerala, Kashmir, Varanasi, and all of India at honest prices.',
  heroImageUrl: STOCK_IMAGES.rajasthan,
  aboutImageUrl: STOCK_IMAGES.heroRamparts,
  heroCtaText: 'Send Enquiry',
  galleryEnabled: true,
  galleryItems: [],
  theme: THEME_PRESETS[0],
  layout: {
    sectionOrder: ['hero', 'reasons', 'testimonials'],
    visibleSections: {
      hero: true,
      search: false,
      featured: false,
      reasons: true,
      testimonials: true,
      cta: false,
    },
    heroStyle: 'split',
  },
  contact: {
    phone: '+91-7829667820',
    whatsapp: '917829667820',
    email: 'hello@citycabhubballi.in',
    address: 'Station Road, Near Hubballi Railway Junction, Hubballi, Karnataka 580020',
    hours: 'Open 24×7 · Hubballi Pickup & All-India Desk',
    mapEmbedLabel: 'Hubballi Railway Junction & City Cab Desk, Karnataka',
  },
  about: {
    title: 'From Hubballi to Every Corner of India, Safely & Comfortably',
    story:
      'City Cab Hubballi started with one promise: families, senior citizens, couples, and business travelers deserve clean AC cars, punctual local drivers, and transparent rupee fares without hidden agency markups. Every journey starts with a doorstep, railway station, or airport pickup in Hubballi and connects you comfortably to destinations all across India.',
    promise:
      'Clear written quotes in Indian Rupees, direct 24×7 WhatsApp support on +91-7829667820, and flexible pickup timings tailored to your schedule.',
    yearsExperience: '12+',
    happyTravelers: '4,800+',
    destinationsCount: '28+',
  },
};

export const DEFAULT_PACKAGES: TravelPackage[] = [
  {
    id: 'royal-rajasthan-jaipur-udaipur',
    title: 'Hubballi to Royal Rajasthan Circuit',
    slug: 'royal-rajasthan-jaipur-udaipur',
    destination: 'Pickup Hubballi → Jaipur · Jodhpur · Udaipur',
    region: 'Heritage',
    duration: '5 Nights / 6 Days',
    days: 6,
    nights: 5,
    price: 18500,
    originalPrice: 22900,
    imageUrl: STOCK_IMAGES.rajasthan,
    shortDescription:
      'Starts with convenient Hubballi pickup and connects you to Amber Fort, Mehrangarh, and Lake Pichola with AC heritage stays and private cab.',
    highlights: [
      'Doorstep / Railway Station / Airport pickup in Hubballi',
      'Guided morning tour of Amber Fort & City Palace',
      'Evening boat ride on Udaipur’s Lake Pichola',
      'Comfortable private AC sedan/Innova for sightseeing',
    ],
    inclusions: [
      'Hubballi transfer assistance + 5 nights in clean AC 3-star hotels',
      'Daily buffet breakfast',
      'Private AC vehicle with experienced Hindi/English/Kannada coordinator',
      'All toll taxes, parking, and driver allowance',
      'Station/airport pickup & return drop support',
    ],
    exclusions: [
      'Flight or train tickets to/from Rajasthan',
      'Monument entry tickets and camera fees',
      'Lunches, dinners, and personal expenses',
      'Optional cultural show tickets',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Jaipur & Evening Markets',
        description:
          'Meet your driver at Jaipur airport or railway station, check in to your hotel, and enjoy a relaxed evening walk through Bapu Bazaar and Birla Temple.',
      },
      {
        day: 2,
        title: 'Jaipur Forts & Pink City Sightseeing',
        description:
          'Visit Amber Fort, Jal Mahal viewpoint, Hawa Mahal, Jantar Mantar, and City Palace with comfortable breaks for lunch and local shopping.',
      },
      {
        day: 3,
        title: 'Drive to Jodhpur via Ajmer or Pushkar',
        description:
          'Scenic highway drive to the Blue City with an optional stop at Pushkar Lake. Evening check-in and rest at your hotel.',
      },
      {
        day: 4,
        title: 'Mehrangarh Fort & Jaswant Thada',
        description:
          'Explore the majestic Mehrangarh Fort overlooking Jodhpur, visit Jaswant Thada marble cenotaph, and stroll near Clock Tower Market.',
      },
      {
        day: 5,
        title: 'Drive to Udaipur & Lake Pichola Boat Ride',
        description:
          'Journey through the Aravalli hills to Udaipur. Unwind with a peaceful sunset boat ride on Lake Pichola.',
      },
      {
        day: 6,
        title: 'City Palace & Departure',
        description:
          'Morning visit to Udaipur City Palace and Saheliyon Ki Bari before comfortable drop-off at Udaipur airport or railway station.',
      },
    ],
    featured: true,
    bestTime: 'October to March',
    groupSize: '2 to 12 Travelers',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'kerala-backwaters-munnar',
    title: 'Hubballi to Kerala Backwaters Retreat',
    slug: 'kerala-backwaters-munnar',
    destination: 'Pickup Hubballi → Munnar · Thekkady · Alleppey',
    region: 'South India',
    duration: '4 Nights / 5 Days',
    days: 5,
    nights: 4,
    price: 16200,
    originalPrice: 19800,
    imageUrl: STOCK_IMAGES.kerala,
    shortDescription:
      'Begins with pickup from Hubballi to explore misty tea gardens in Munnar, spice trails in Thekkady, and a private Alleppey houseboat.',
    highlights: [
      'Hubballi home, station, or airport departure pickup',
      '1 night in a private AC wooden houseboat with all meals',
      'Rolling tea gardens & Eravikulam view points in Munnar',
      'Calm, family-friendly pacing ideal for all ages',
    ],
    inclusions: [
      'Hubballi pickup coordination + 3 nights resorts & 1 night houseboat',
      'Daily breakfast; lunch, evening snacks & dinner on houseboat',
      'Private AC cab throughout sightseeing',
      'All fuel, tolls, parking, and driver batta',
    ],
    exclusions: [
      'Airfare or train tickets to Kochi',
      'Boat safari tickets in Thekkady & park entry fees',
      'Lunches and dinners at hotels',
      'Ayurvedic spa treatments',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Kochi Pickup to Munnar Tea Hills',
        description:
          'Scenic uphill drive past Cheeyappara waterfalls into cool, misty Munnar. Check in to your resort and enjoy a restful evening.',
      },
      {
        day: 2,
        title: 'Munnar Full-Day Sightseeing',
        description:
          'Explore tea gardens, Mattupetty Dam, Echo Point, and Tea Museum at a comfortable unhurried pace.',
      },
      {
        day: 3,
        title: 'Thekkady Spice Plantations',
        description:
          'Drive to Thekkady, tour an aromatic cardamom and pepper plantation, and enjoy an optional evening Kathakali performance.',
      },
      {
        day: 4,
        title: 'Alleppey Backwaters Houseboat',
        description:
          'Board your private kettuvallam houseboat around noon. Glide past emerald paddy fields and coconut palms while enjoying freshly cooked Kerala meals.',
      },
      {
        day: 5,
        title: 'Disembark & Kochi Departure',
        description:
          'After breakfast on deck, disembark at Alleppey and transfer comfortably to Kochi airport or railway station.',
      },
    ],
    featured: true,
    bestTime: 'September to March',
    groupSize: '2 to 8 Travelers',
    active: true,
    sortOrder: 2,
  },
  {
    id: 'south-goa-coastal-escape',
    title: 'Hubballi to Goa Scenic Road Trip',
    slug: 'south-goa-coastal-escape',
    destination: 'Pickup Hubballi → North & South Goa',
    region: 'Beach',
    duration: '3 Nights / 4 Days',
    days: 4,
    nights: 3,
    price: 11900,
    originalPrice: 14500,
    imageUrl: STOCK_IMAGES.goa,
    shortDescription:
      'Direct AC cab pickup from Hubballi via the lush Western Ghats to sunlit Goa beaches, Portuguese churches, and calm coastal stays.',
    highlights: [
      'Direct doorstep AC cab pickup & drop back to Hubballi',
      'Clean resort stay within walking reach of the beach',
      '1 day South Goa heritage churches & calm beaches tour',
      '1 day North Goa forts, Panjim & sunset viewpoints',
    ],
    inclusions: [
      'Direct Hubballi – Goa – Hubballi private AC cab',
      '3 nights in clean AC beach-area hotel/resort',
      'Daily breakfast',
      'All toll taxes, parking, and driver allowance',
    ],
    exclusions: [
      'Flights or train tickets',
      'Water sports and Mandovi cruise tickets',
      'Lunches, dinners, and beverages',
      'Early check-in or late check-out charges',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Pickup in Hubballi & Scenic Drive to Goa',
        description:
          'Doorstep, station, or airport pickup in Hubballi. Drive comfortably through the Western Ghats, check in to your coastal stay, and enjoy a relaxed sunset by the Arabian Sea.',
      },
      {
        day: 2,
        title: 'North Goa Forts & Beaches',
        description:
          'Visit Aguada Fort, Calangute, Baga, and Vagator cliff viewpoints with plenty of time for lunch and beach walks.',
      },
      {
        day: 3,
        title: 'Old Goa Heritage & Peaceful South Goa',
        description:
          'Tour Basilica of Bom Jesus, colorful Fontainhas lanes in Panjim, and quiet golden stretches of Colva and Palolem.',
      },
      {
        day: 4,
        title: 'Morning Leisure & Departure',
        description:
          'Enjoy breakfast, shop for cashews and local spices, and head to the airport or station on time.',
      },
    ],
    featured: true,
    bestTime: 'November to March',
    groupSize: '2 to 10 Travelers',
    active: true,
    sortOrder: 3,
  },
  {
    id: 'kashmir-paradise-valley',
    title: 'Hubballi to Kashmir Dal Lake Tour',
    slug: 'kashmir-paradise-valley',
    destination: 'Pickup Hubballi → Srinagar · Gulmarg · Pahalgam',
    region: 'Hills',
    duration: '4 Nights / 5 Days',
    days: 5,
    nights: 4,
    price: 19800,
    originalPrice: 24200,
    imageUrl: STOCK_IMAGES.kashmir,
    shortDescription:
      'Starts with Hubballi airport/station pickup connecting you to Srinagar Dal Lake Shikara rides, Pahalgam valleys, and Gulmarg snow peaks.',
    highlights: [
      'Hubballi departure pickup & seamless onward coordination',
      '1-hour private Shikara ride on Dal Lake included',
      '1 night stay on a charming wooden houseboat',
      'Scenic day excursion to Gulmarg meadows',
    ],
    inclusions: [
      'Hubballi drop/pickup transfer + 3 nights hotel & 1 night houseboat',
      'Daily breakfast and dinner (MAP meal plan)',
      'Private cab for all transfers and sightseeing',
      'Complimentary 1-hour Dal Lake Shikara ride',
    ],
    exclusions: [
      'Flight tickets to/from Srinagar',
      'Gulmarg Gondola cable car tickets & pony rides',
      'Local union cabs inside Aru/Betaab Valley if required',
      'Lunches and personal woolens',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Srinagar Arrival & Shikara Ride',
        description:
          'Warm welcome at Srinagar airport. Transfer to your houseboat on Dal Lake and enjoy a serene golden-hour Shikara glide.',
      },
      {
        day: 2,
        title: 'Gulmarg Alpine Day Trip',
        description:
          'Drive past apple orchards to Gulmarg’s sweeping meadows and optional Gondola cable car ride to snow peaks.',
      },
      {
        day: 3,
        title: 'Srinagar to Pahalgam Valley',
        description:
          'Stop at saffron fields in Pampore and Awantipora ruins before reaching the quiet riverside town of Pahalgam.',
      },
      {
        day: 4,
        title: 'Pahalgam Leisure & Return to Srinagar',
        description:
          'Enjoy calm morning views of the Lidder River, return to Srinagar, and visit Mughal Gardens before dinner.',
      },
      {
        day: 5,
        title: 'Departure from Srinagar',
        description:
          'Breakfast at the hotel and comfortable drop-off at Srinagar airport with warm memories.',
      },
    ],
    featured: true,
    bestTime: 'March to October & Dec–Feb for snow',
    groupSize: '2 to 10 Travelers',
    active: true,
    sortOrder: 4,
  },
  {
    id: 'varanasi-ayodhya-spiritual',
    title: 'Hubballi to Varanasi Spiritual Tour',
    slug: 'varanasi-ayodhya-spiritual',
    destination: 'Pickup Hubballi → Varanasi · Sarnath',
    region: 'North India',
    duration: '2 Nights / 3 Days',
    days: 3,
    nights: 2,
    price: 9400,
    originalPrice: 11800,
    imageUrl: STOCK_IMAGES.varanasi,
    shortDescription:
      'Senior-friendly spiritual journey starting from Hubballi covering Kashi Vishwanath, sunrise Ganga boat ride, Ganga Aarti, and Sarnath.',
    highlights: [
      'Comfortable Hubballi railway station / airport pickup',
      'Reserved sunrise boat ride along Varanasi’s ancient ghats',
      'Guided assistance for Kashi Vishwanath darshan & Ganga Aarti',
      'Peaceful half-day visit to Sarnath Buddhist stupa',
    ],
    inclusions: [
      'Hubballi pickup coordination + 2 nights clean AC hotel',
      'Daily vegetarian breakfast',
      'Private AC vehicle for transfers & sightseeing',
      'Morning sunrise boat ride on the River Ganges',
    ],
    exclusions: [
      'Train or flight tickets to Varanasi',
      'Special temple VIP darshan passes or donations',
      'Lunches, dinners, and guide tips',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Varanasi & Evening Ganga Aarti',
        description:
          'Smooth pickup from railway station or airport. Check in, rest, and attend the moving evening Ganga Aarti at Dashashwamedh Ghat.',
      },
      {
        day: 2,
        title: 'Sunrise Boat Ride, Kashi Vishwanath & Sarnath',
        description:
          'Witness dawn over the ghats by boat, visit Kashi Vishwanath Temple, and drive to calm Sarnath after lunch.',
      },
      {
        day: 3,
        title: 'Local Temples & Departure',
        description:
          'Morning visit to Sankat Mochan & Banaras Hindu University campus before comfortable transfer for your journey home.',
      },
    ],
    featured: false,
    bestTime: 'October to March',
    groupSize: '2 to 14 Travelers',
    active: true,
    sortOrder: 5,
  },
];

export const SAMPLE_TESTIMONIALS = [
  {
    name: 'Rajesh & Sunita Kulkarni',
    city: 'Vidyanagar, Hubballi',
    trip: 'Hubballi to Goa Scenic Road Trip',
    quote:
      'Our driver picked us up from home in Vidyanagar ten minutes early in a spotless Innova. For my parents, the smooth ride down the ghats made all the difference.',
  },
  {
    name: 'Meera Patil',
    city: 'Dharwad, Karnataka',
    trip: 'Hubballi to Kerala Backwaters Retreat',
    quote:
      'We compared four agencies and City Cab Hubballi gave us the clearest rupee quote on WhatsApp with zero surprise extras. Everything ran smoothly from Hubballi pickup to return.',
  },
  {
    name: 'Basavaraj Hiremath',
    city: 'Gokul Road, Hubballi',
    trip: 'Hubballi to Royal Rajasthan Circuit',
    quote:
      'Quick responses on WhatsApp whenever we had a question. Honest pricing, genuinely courteous drivers, and we always call City Cab Hubballi for every outstation family trip.',
  },
];

/**
 * Format a numeric amount in Indian Rupees (e.g. ₹18,500).
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Build a WhatsApp chat URL with a prefilled friendly message.
 */
export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanDigits = phoneDigits.replace(/[^0-9]/g, '') || '917829667820';
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

/**
 * Create a clean URL-friendly slug from any package title.
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
}
