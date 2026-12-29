export interface EditorialImage {
  id: string;
  src: string;
  alt: string;
  romanNumeral: string;
  label: string;
  caption: string;
  frame: "tall-rect" | "petal-tr-bl" | "petal-tl-br";
  hingeOrigin: string;
  placeholderTag: string;
}

export interface RoomData {
  id: string;
  indexLabel: string;
  name: string;
  shortName: string;
  price: string;
  priceNote: string;
  capacity: string;
  lightingLabel: "MORNING" | "NOON" | "SUNSET" | "NIGHT";
  atmosphere: {
    bg: string;
    overlay: string;
    text: string;
    subtext: string;
    doorBg: string;
    doorAccent: string;
  };
  image: string;
  imageAlt: string;
  highlights: string[];
  placeholderNote: string;
}

export interface SampleReview {
  id: string;
  author: string;
  meta: string;
  rating: number;
  text: string;
  stayLabel: string;
}

export const SITE_CONFIG = {
  brandPrefix: "Nayak's",
  brandName: "SUJAY",
  hotelName: "Nayak's Sujay",
  tagline: "Experience the Divine Comfort",
  locationShort: "Murdeshwar, Karnataka",
  instagramHandle: "@nayaks_sujay",
  instagramUrl: "https://www.instagram.com/nayaks_sujay/",
  contact: {
    phoneDisplay: "+91 91647 67677",
    phoneHref: "tel:+919164767677",
    whatsappNumber: "919164767677",
    addressLine1: "Nayak Plaza, Murudeshwar Temple Highway",
    addressLine2: "Murdeshwar, Karnataka 581350",
    fullAddress:
      "Nayak Plaza, Murudeshwar Temple Highway, Murdeshwar, Karnataka 581350",
  },
  isPlaceholderMode: true,
  about: {
    eyebrow: "01 — ABOUT",
    kicker: "MURDESHWAR · KARNATAKA COAST",
    manifestoSegments: [
      { text: "A quiet coastal stay shaped by", accent: false },
      { text: "temple-town calm & sunset light,", accent: true },
      { text: "where the Arabian Sea breeze meets warm plaster", accent: false },
      { text: "along Murudeshwar Temple Highway.", accent: false },
      { text: "Experience the Divine Comfort.", accent: true },
    ],
    bodyParagraphs: [
      "Located at Nayak Plaza on Murudeshwar Temple Highway, Nayak's Sujay offers a calm base in Karnataka's coastal temple town—minutes from the shoreline and sacred landmarks.",
      "[Placeholder paragraph — Share your property's story, founding background, or hosting philosophy to replace this note without inventing facts.]",
    ],
    ctaLabel: "Share Your Details",
    images: [
      {
        id: "coastal-corridor",
        src: "/images/about-coastal-corridor.webp",
        alt: "Placeholder coastal Karnataka photo — minimal white balcony corridor facing Arabian Sea sunset light",
        romanNumeral: "I",
        label: "[COASTAL ARCHITECTURE]",
        caption:
          "[Placeholder Photo — Replace with Nayak's Sujay exterior, facade, or balcony photo]",
        frame: "tall-rect",
        hingeOrigin: "bottom center",
        placeholderTag: "Placeholder Photo 01",
      },
      {
        id: "arabian-sea",
        src: "/images/about-arabian-sea.webp",
        alt: "Placeholder coastal Karnataka photo — calm Arabian Sea waves reflecting vermilion sunset light over dark volcanic shore",
        romanNumeral: "II",
        label: "[SEA & SUNSET]",
        caption:
          "[Placeholder Photo — Replace with Murdeshwar beach or sea-view photograph]",
        frame: "petal-tr-bl",
        hingeOrigin: "bottom left",
        placeholderTag: "Placeholder Photo 02",
      },
      {
        id: "lamp-palm",
        src: "/images/about-palm-diya.webp",
        alt: "Placeholder coastal Karnataka still life — palm leaf sunset shadows beside a brass diya lamp on dark stone",
        romanNumeral: "III",
        label: "[DIVINE COMFORT]",
        caption:
          "[Placeholder Photo — Replace with lobby, hospitality detail, or serene interior photo]",
        frame: "petal-tl-br",
        hingeOrigin: "bottom right",
        placeholderTag: "Placeholder Photo 03",
      },
    ] satisfies EditorialImage[],
    /** Confirmed factual specs */
    facts: [
      { value: "26", label: "TOTAL ROOMS", note: "Four distinct room categories" },
      { value: "2026", label: "OPENED", note: "Nayak Plaza, Temple Highway" },
      { value: "123 ft", label: "SHIVA STATUE", note: "Murdeshwar temple landmark" },
      { value: "04", label: "WAYS TO STAY", note: "Double, Deluxe, Four Bed & Suite" },
    ],
  },
  numbers: {
    roomsCount: 26,
    openedYear: 2026,
    statueHeight: "123 ft",
    roomCategoriesCount: 4,
  },
  rooms: [
    {
      id: "ac-double-bed",
      indexLabel: "01",
      name: "A/C Double Bed",
      shortName: "Double Bed",
      price: "₹2,540",
      priceNote: "per night",
      capacity: "2 adults + 1 child",
      lightingLabel: "MORNING",
      atmosphere: {
        bg: "#F8F6F2",
        overlay:
          "linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(14,14,14,0.18) 55%, rgba(14,14,14,0.72) 100%)",
        text: "#FFFFFF",
        subtext: "rgba(255,255,255,0.85)",
        doorBg: "#FFFFFF",
        doorAccent: "#E3593C",
      },
      image: "/images/room-double-morning.webp",
      imageAlt: "Placeholder interior photo — A/C Double Bed room in soft morning light",
      highlights: ["Air-conditioned", "Housekeeping", "Free WiFi", "Free parking"],
      placeholderNote: "Placeholder image — swap easily in src/data/siteConfig.ts",
    },
    {
      id: "ac-deluxe-balcony",
      indexLabel: "02",
      name: "A/C Deluxe with Balcony",
      shortName: "Deluxe Balcony",
      price: "₹3,300",
      priceNote: "per night",
      capacity: "2 adults + 1 child",
      lightingLabel: "NOON",
      atmosphere: {
        bg: "#FFFFFF",
        overlay:
          "linear-gradient(180deg, rgba(14,14,14,0.22) 0%, rgba(14,14,14,0.12) 48%, rgba(14,14,14,0.76) 100%)",
        text: "#FFFFFF",
        subtext: "rgba(255,255,255,0.88)",
        doorBg: "#0E0E0E",
        doorAccent: "#E3593C",
      },
      image: "/images/room-deluxe-noon.webp",
      imageAlt: "Placeholder interior photo — A/C Deluxe with Balcony in bright noon daylight",
      highlights: ["Private balcony", "Air-conditioned", "Free WiFi", "Housekeeping"],
      placeholderNote: "Placeholder image — swap easily in src/data/siteConfig.ts",
    },
    {
      id: "ac-four-bed",
      indexLabel: "03",
      name: "A/C Four Bed",
      shortName: "Four Bed",
      price: "₹3,340",
      priceNote: "per night",
      capacity: "4 adults + 2 children",
      lightingLabel: "SUNSET",
      atmosphere: {
        bg: "#261512",
        overlay:
          "linear-gradient(180deg, rgba(227,89,60,0.24) 0%, rgba(14,14,14,0.28) 52%, rgba(14,14,14,0.86) 100%)",
        text: "#FFFFFF",
        subtext: "rgba(255,255,255,0.85)",
        doorBg: "#E3593C",
        doorAccent: "#FFFFFF",
      },
      image: "/images/room-fourbed-sunset.webp",
      imageAlt: "Placeholder interior photo — A/C Four Bed family room at vermilion sunset",
      highlights: ["Family room", "Air-conditioned", "Free WiFi", "Free parking"],
      placeholderNote: "Placeholder image — swap easily in src/data/siteConfig.ts",
    },
    {
      id: "ac-suite",
      indexLabel: "04",
      name: "A/C Suite",
      shortName: "A/C Suite",
      price: "Price on request",
      priceNote: "WhatsApp enquiry",
      capacity: "On enquiry",
      lightingLabel: "NIGHT",
      atmosphere: {
        bg: "#0E0E0E",
        overlay:
          "linear-gradient(180deg, rgba(14,14,14,0.62) 0%, rgba(14,14,14,0.22) 50%, rgba(14,14,14,0.92) 100%)",
        text: "#FFFFFF",
        subtext: "rgba(255,255,255,0.8)",
        doorBg: "#0E0E0E",
        doorAccent: "#E3593C",
      },
      image: "/images/room-suite-night.webp",
      imageAlt: "Placeholder interior photo — A/C Suite illuminated gently at night",
      highlights: ["Suite layout", "Air-conditioned", "Housekeeping", "Free WiFi"],
      placeholderNote: "Placeholder image — swap easily in src/data/siteConfig.ts",
    },
  ] satisfies RoomData[],
  roomsPreview: [
    { name: "A/C Double Bed", price: "₹2,540", capacity: "2 adults + 1 child" },
    { name: "A/C Deluxe with Balcony", price: "₹3,300", capacity: "2 adults + 1 child" },
    { name: "A/C Four Bed", price: "₹3,340", capacity: "4 adults + 2 children" },
    { name: "A/C Suite", price: "Price on request", capacity: "On enquiry" },
  ],
  /** Verified summary from user prompt (4.8 / 186 reviews). Review cards intentionally await attached Google screenshots so zero text is invented. */
  reviews: {
    ratingDisplay: "4.8",
    reviewCount: 186,
    totalLabel: "186 reviews",
    bars: [
      { stars: 5, pct: 86 },
      { stars: 4, pct: 9 },
      { stars: 3, pct: 3 },
      { stars: 2, pct: 1 },
      { stars: 1, pct: 1 },
    ],
    items: [] as SampleReview[],
  },
  hero: {
    badge: "MURDESHWAR · KARNATAKA 581350",
    note: "Full sea / hotel video hero arrives in the final step — scroll to watch Nayak's Sujay dock into the top bar.",
    image: "/images/hero-murdeshwar-sunset.webp",
    imageAlt:
      "Placeholder hero photograph of a serene coastal Karnataka terrace overlooking the Arabian Sea at vermilion sunset",
  },
} as const;
