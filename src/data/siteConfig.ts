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

export interface AmenityData {
  id: string;
  name: string;
  line: string;
  note?: string;
  image: string;
  imageAlt: string;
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
  gallery: { src: string; alt: string; caption: string }[];
  highlights: string[];
  placeholderNote: string;
}

export interface AttractionItem {
  kicker: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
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
  amenities: [
    {
      id: "parking",
      name: "Underground parking",
      line: "Dedicated sheltered parking beneath the stay.",
      note: "A rare find in Murdeshwar",
      image: "/amenities/01-underground-parking.webp",
      imageAlt: "Placeholder photo for underground parking at Nayak's Sujay",
    },
    {
      id: "lift",
      name: "Lift",
      line: "Direct quiet access from parking to every floor.",
      image: "/amenities/02-lift.webp",
      imageAlt: "Placeholder photo for elevator access at Nayak's Sujay",
    },
    {
      id: "ac",
      name: "AC rooms",
      line: "Calm, cool climate control throughout the coastal day.",
      image: "/amenities/03-ac-rooms.webp",
      imageAlt: "Placeholder photo for air-conditioned rooms at Nayak's Sujay",
    },
    {
      id: "wifi",
      name: "Free WiFi",
      line: "Reliable complimentary access across every room.",
      image: "/amenities/05-free-wifi.webp",
      imageAlt: "Placeholder photo for complimentary WiFi at Nayak's Sujay",
    },
    {
      id: "hot-water",
      name: "24/7 hot water",
      line: "Warm showers waiting at any hour of day or night.",
      image: "/amenities/06-hot-water.webp",
      imageAlt: "Placeholder photo for 24/7 hot water at Nayak's Sujay",
    },
    {
      id: "electricity",
      name: "24 hour electricity",
      line: "Continuous power backup for an uninterrupted stay.",
      image: "/amenities/07-electricity.webp",
      imageAlt: "Placeholder photo for 24 hour electricity at Nayak's Sujay",
    },
    {
      id: "clean",
      name: "Clean and comfortable",
      line: "Crisp linen, housekeeping, and quiet restful rooms.",
      image: "/amenities/04-clean-and-comfortable.webp",
      imageAlt: "Placeholder photo for clean and comfortable interiors",
    },
    {
      id: "safe",
      name: "Safe and secure",
      line: "Calm, well-kept premises for worry-free evenings.",
      image: "/amenities/08-safe-and-secure.webp",
      imageAlt: "Placeholder photo for safe and secure stay at Nayak's Sujay",
    },
    {
      id: "family",
      name: "Family friendly",
      line: "Generous warmth and calm suited for every generation.",
      image: "/amenities/09-family-friendly.webp",
      imageAlt: "Placeholder photo for family friendly stays at Nayak's Sujay",
    },
    {
      id: "balcony",
      name: "Balcony",
      line: "Open air, coastal breeze, and evening sky views.",
      image: "/amenities/10-balcony.webp",
      imageAlt: "Placeholder photo for balcony spaces at Nayak's Sujay",
    },
  ] satisfies AmenityData[],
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
          "linear-gradient(180deg, rgba(14,14,14,0.22) 0%, rgba(14,14,14,0.12) 48%, rgba(14,14,14,0.82) 100%)",
        text: "#FFFFFF",
        subtext: "rgba(255,255,255,0.85)",
        doorBg: "#FFFFFF",
        doorAccent: "#E3593C",
      },
      image: "/images/room-double-morning.webp",
      imageAlt: "Placeholder interior photo — A/C Double Bed room in soft morning light",
      gallery: [
        {
          src: "/images/room-double-morning.webp",
          alt: "A/C Double Bed primary view in morning light",
          caption: "Morning light — placeholder photo",
        },
        {
          src: "/images/about-coastal-corridor.webp",
          alt: "Coastal balcony corridor view",
          caption: "Property ambiance — placeholder photo",
        },
        {
          src: "/images/about-palm-diya.webp",
          alt: "Coastal hospitality detail still life",
          caption: "Quiet details — placeholder photo",
        },
      ],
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
          "linear-gradient(180deg, rgba(14,14,14,0.22) 0%, rgba(14,14,14,0.12) 48%, rgba(14,14,14,0.82) 100%)",
        text: "#FFFFFF",
        subtext: "rgba(255,255,255,0.88)",
        doorBg: "#0E0E0E",
        doorAccent: "#E3593C",
      },
      image: "/images/room-deluxe-noon.webp",
      imageAlt: "Placeholder interior photo — A/C Deluxe with Balcony in bright noon daylight",
      gallery: [
        {
          src: "/images/room-deluxe-noon.webp",
          alt: "A/C Deluxe with Balcony primary view",
          caption: "Daylight & balcony — placeholder photo",
        },
        {
          src: "/images/about-arabian-sea.webp",
          alt: "Arabian Sea sunset horizon",
          caption: "Coastal breeze — placeholder photo",
        },
        {
          src: "/images/about-coastal-corridor.webp",
          alt: "Minimal coastal corridor",
          caption: "Balcony light — placeholder photo",
        },
      ],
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
          "linear-gradient(180deg, rgba(14,14,14,0.24) 0%, rgba(14,14,14,0.16) 48%, rgba(14,14,14,0.85) 100%)",
        text: "#FFFFFF",
        subtext: "rgba(255,255,255,0.85)",
        doorBg: "#E3593C",
        doorAccent: "#FFFFFF",
      },
      image: "/images/room-fourbed-sunset.webp",
      imageAlt: "Placeholder interior photo — A/C Four Bed family room at sunset",
      gallery: [
        {
          src: "/images/room-fourbed-sunset.webp",
          alt: "A/C Four Bed family room view",
          caption: "Family layout — placeholder photo",
        },
        {
          src: "/images/about-palm-diya.webp",
          alt: "Warm coastal lighting detail",
          caption: "Evening calm — placeholder photo",
        },
        {
          src: "/images/about-arabian-sea.webp",
          alt: "Arabian Sea at sunset",
          caption: "Murdeshwar sunset — placeholder photo",
        },
      ],
      highlights: ["Family room", "Air-conditioned", "Free WiFi", "Free parking"],
      placeholderNote: "Placeholder image — swap easily in src/data/siteConfig.ts",
    },
    {
      id: "ac-suite",
      indexLabel: "04",
      name: "A/C Suite",
      shortName: "A/C Suite",
      price: "On request",
      priceNote: "WhatsApp enquiry",
      capacity: "On enquiry",
      lightingLabel: "NIGHT",
      atmosphere: {
        bg: "#0E0E0E",
        overlay:
          "linear-gradient(180deg, rgba(14,14,14,0.34) 0%, rgba(14,14,14,0.18) 46%, rgba(14,14,14,0.88) 100%)",
        text: "#FFFFFF",
        subtext: "rgba(255,255,255,0.8)",
        doorBg: "#0E0E0E",
        doorAccent: "#E3593C",
      },
      image: "/images/room-suite-night.webp",
      imageAlt: "Placeholder interior photo — A/C Suite illuminated gently at night",
      gallery: [
        {
          src: "/images/room-suite-night.webp",
          alt: "A/C Suite illuminated gently at night",
          caption: "Suite evening — placeholder photo",
        },
        {
          src: "/images/hero-murdeshwar-sunset.webp",
          alt: "Murdeshwar coastal sunset terrace",
          caption: "Coastal horizon — placeholder photo",
        },
        {
          src: "/images/about-palm-diya.webp",
          alt: "Warm brass diya lamp detail",
          caption: "Divine comfort — placeholder photo",
        },
      ],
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
  attractions: [
    {
      kicker: "Western Ghats · Karnataka",
      title: "Yana Caves",
      caption:
        "Black crystalline limestone spires rising out of dense forest canopy and quiet mist.",
      image: "/attractions/yana-caves.webp",
      alt: "Yana Caves towering black karst rock spires surrounded by misty Western Ghats forest in Karnataka",
    },
    {
      kicker: "Murdeshwar · 123 ft",
      title: "Shiva Statue",
      caption:
        "The towering 123-foot monument overlooking the Arabian Sea beside the historic temple.",
      image: "/attractions/shiva-statue.webp",
      alt: "The 123-foot seated Lord Shiva statue in Murdeshwar overlooking the Arabian Sea at sunset",
    },
    {
      kicker: "Quiet Shoreline · Coast",
      title: "Eco Beach",
      caption:
        "An unhurried stretch of golden sand, soft waves, and casuarina shade along the coast.",
      image: "/attractions/eco-beach.webp",
      alt: "Peaceful golden-hour shoreline and gentle waves at Eco Beach along the Karnataka coast",
    },
    {
      kicker: "Sharavathi Valley · Ghats",
      title: "Jog Falls",
      caption:
        "Sheer basalt cliffs and plunging waterfalls veiled in mist through the Western Ghats.",
      image: "/attractions/jog-falls.webp",
      alt: "Jog Falls waterfalls plunging down sheer dark cliffs into a misty Western Ghats gorge",
    },
    {
      kicker: "Coastal Backwaters · Boating",
      title: "Maravanthe River",
      caption:
        "Calm river boating framed by leaning palms where quiet waters meet the Arabian Sea.",
      image: "/attractions/maravanthe-boating.webp",
      alt: "A wooden boat gliding on the calm Maravanthe backwater river lined with coconut palms at sunset",
    },
    {
      kicker: "Dawn Waters · Paddle",
      title: "Kayaking",
      caption:
        "Gliding across mirror-still backwaters under early coastal light and coconut palms.",
      image: "/attractions/kayaking.webp",
      alt: "A minimalist kayak gliding across mirror-still Karnataka coastal backwaters at dawn",
    },
    {
      kicker: "Arabian Sea · Activities",
      title: "Murdeshwar Beach",
      caption:
        "Sweeping coastal surf with seaside water activities catching the last amber glow.",
      image: "/attractions/murdeshwar-beach.webp",
      alt: "Murdeshwar Beach at golden sunset with coastal surf and distant seaside water activities",
    },
    {
      kicker: "~10 Nautical Miles Offshore",
      title: "Netrani Island",
      caption:
        "Scuba diving in clear Arabian Sea waters around coral reefs and schooling fish.",
      image: "/attractions/netrani-scuba.webp",
      alt: "Underwater sunlight piercing clear Arabian Sea water near coral reefs around Netrani Island",
    },
  ] satisfies AttractionItem[],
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
