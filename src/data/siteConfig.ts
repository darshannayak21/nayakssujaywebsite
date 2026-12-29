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
    /** Confirmed factual specs */
    facts: [
      { value: "26", label: "TOTAL ROOMS", note: "Five distinct room categories" },
      { value: "2026", label: "OPENED", note: "Nayak Plaza, Temple Highway" },
      { value: "123 ft", label: "SHIVA STATUE", note: "Murdeshwar temple landmark" },
      { value: "05", label: "WAYS TO STAY", note: "Double, Twin, Deluxe, Four Bed & Suite" },
    ],
  },
  numbers: {
    roomsCount: 26,
    openedYear: 2026,
    statueHeight: "123 ft",
    roomCategoriesCount: 5,
  },
  amenities: [
    {
      id: "parking",
      name: "Underground parking",
      line: "Dedicated sheltered parking beneath the stay.",
      note: "A rare find in Murdeshwar",
    },
    {
      id: "lift",
      name: "Lift",
      line: "Direct quiet access from parking to every floor.",
    },
    {
      id: "ac",
      name: "AC rooms",
      line: "Calm, cool climate control throughout the coastal day.",
    },
    {
      id: "wifi",
      name: "Free WiFi",
      line: "Reliable complimentary access across every room.",
    },
    {
      id: "hot-water",
      name: "24/7 hot water",
      line: "Warm showers waiting at any hour of day or night.",
    },
    {
      id: "electricity",
      name: "24 hour electricity",
      line: "Continuous power backup for an uninterrupted stay.",
    },
    {
      id: "clean",
      name: "Clean and comfortable",
      line: "Crisp linen, housekeeping, and quiet restful rooms.",
    },
    {
      id: "safe",
      name: "Safe and secure",
      line: "Calm, well-kept premises for worry-free evenings.",
    },
    {
      id: "family",
      name: "Family friendly",
      line: "Generous warmth and calm suited for every generation.",
    },
    {
      id: "balcony",
      name: "Balcony",
      line: "Open air, coastal breeze, and evening sky views.",
    },
  ] satisfies AmenityData[],
  rooms: [
    {
      id: "ac-double-bed",
      indexLabel: "01",
      name: "A/C Double Bed",
      shortName: "Double Bed",
      price: "Subject to request",
      priceNote: "WhatsApp enquiry",
      capacity: "Ideal for 2 guests · 1 double bed",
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
      image: "/images/rooms/double-bed-1.webp",
      imageAlt: "A/C Double Bed room at Nayak's Sujay with queen bed, warm wood headboard, and green window view",
      gallery: [
        {
          src: "/images/rooms/double-bed-1.webp",
          alt: "A/C Double Bed room with framed artwork, reading lamps, and window foliage",
          caption: "Queen bed & warm lighting",
        },
        {
          src: "/images/rooms/double-bed-2.webp",
          alt: "A/C Double Bed side angle showing crisp linen, curtained window, and embroidered Sujay towel",
          caption: "Crisp linen & drapes",
        },
        {
          src: "/images/rooms/double-bed-3.webp",
          alt: "A/C Double Bed TV console, wardrobe, mirror, and kettle station",
          caption: "TV desk & wardrobe",
        },
      ],
      highlights: ["1 double bed", "Air-conditioned", "Free WiFi", "Free parking"],
      placeholderNote: "",
    },
    {
      id: "ac-deluxe-balcony",
      indexLabel: "02",
      name: "A/C Deluxe with Balcony",
      shortName: "Deluxe Balcony",
      price: "Subject to request",
      priceNote: "WhatsApp enquiry",
      capacity: "Ideal for 2 guests · 1 double bed",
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
      image: "/images/rooms/deluxe-balcony-1.webp",
      imageAlt: "A/C Deluxe with Balcony room at Nayak's Sujay with double bed, armchair, framed artwork, and bright curtained window",
      gallery: [
        {
          src: "/images/rooms/deluxe-balcony-1.webp",
          alt: "A/C Deluxe with Balcony wide view showing double bed, armchair, framed artwork, and window",
          caption: "Double bed & lounge seating",
        },
        {
          src: "/images/rooms/deluxe-balcony-2.webp",
          alt: "A/C Deluxe with Balcony showing round dining table, chairs, armchair, double bed, and balcony door",
          caption: "Private balcony & dining nook",
        },
      ],
      highlights: ["Private balcony", "Seating area", "1 double bed", "Air-conditioned"],
      placeholderNote: "",
    },
    {
      id: "ac-four-bed",
      indexLabel: "03",
      name: "A/C Four Bed",
      shortName: "Four Bed",
      price: "Subject to request",
      priceNote: "WhatsApp enquiry",
      capacity: "4 single beds · Families & groups",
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
      image: "/images/rooms/four-bed-1.webp",
      imageAlt: "A/C Four Bed room at Nayak's Sujay with ducted AC, intercom bedside table, single beds, and washbasin alcove",
      gallery: [
        {
          src: "/images/rooms/four-bed-1.webp",
          alt: "A/C Four Bed view showing ducted AC vent, entrance, intercom bedside table, single beds, and washbasin alcove",
          caption: "Ducted AC & washbasin alcove",
        },
        {
          src: "/images/rooms/four-bed-2.webp",
          alt: "A/C Four Bed room with single beds, curtained window, study desk, and warm wall lighting",
          caption: "Four single beds & study desk",
        },
      ],
      highlights: ["4 single beds", "Families & groups", "Air-conditioned", "Free WiFi"],
      placeholderNote: "",
    },
    {
      id: "ac-suite",
      indexLabel: "04",
      name: "A/C Suite",
      shortName: "A/C Suite",
      price: "Subject to request",
      priceNote: "WhatsApp enquiry",
      capacity: "Families & groups · 1 double bed & seating",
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
      image: "/images/rooms/suite-1.webp",
      imageAlt: "A/C Suite at Nayak's Sujay with double bed, lounge sofa, framed artwork, and bright window with green view",
      gallery: [
        {
          src: "/images/rooms/suite-1.webp",
          alt: "A/C Suite bedroom with double bed, lounge sofa, reading lamps, and window foliage",
          caption: "Suite bedroom & lounge sofa",
        },
        {
          src: "/images/rooms/suite-2.webp",
          alt: "A/C Suite separate seating area with round dining table, chairs, TV partition, and framed artwork",
          caption: "Separate seating & dining area",
        },
      ],
      highlights: ["Separate seating area", "1 double bed", "Families & groups", "Air-conditioned"],
      placeholderNote: "",
    },
    {
      id: "ac-twin-bed",
      indexLabel: "05",
      name: "A/C Twin Bed",
      shortName: "Twin Bed",
      price: "Subject to request",
      priceNote: "WhatsApp enquiry",
      capacity: "Ideal for 2 guests · 2 separate single beds",
      lightingLabel: "MORNING",
      atmosphere: {
        bg: "#14110F",
        overlay:
          "linear-gradient(180deg, rgba(14,14,14,0.28) 0%, rgba(14,14,14,0.16) 48%, rgba(14,14,14,0.86) 100%)",
        text: "#FFFFFF",
        subtext: "rgba(255,255,255,0.85)",
        doorBg: "#14110F",
        doorAccent: "#E3593C",
      },
      image: "/images/rooms/twin-bed-1.webp",
      imageAlt: "A/C Twin Bed room at Nayak's Sujay with two separate single beds, warm wood headboard, and bedside sconce lighting",
      gallery: [
        {
          src: "/images/rooms/twin-bed-1.webp",
          alt: "A/C Twin Bed room with two separate single beds, crisp white linen, intercom, and warm headboard light",
          caption: "Two separate single beds",
        },
        {
          src: "/images/rooms/twin-bed-2.webp",
          alt: "A/C Twin Bed TV console, kettle tray, wardrobe, and ducted AC vent",
          caption: "TV desk, kettle & wardrobe",
        },
      ],
      highlights: ["2 single beds", "Air-conditioned", "Free WiFi", "Free parking"],
      placeholderNote: "",
    },
  ] satisfies RoomData[],
  roomsPreview: [
    { name: "A/C Double Bed", price: "Subject to request", capacity: "Ideal for 2 guests · 1 double bed" },
    { name: "A/C Deluxe with Balcony", price: "Subject to request", capacity: "Ideal for 2 guests · 1 double bed" },
    { name: "A/C Four Bed", price: "Subject to request", capacity: "4 single beds · Families & groups" },
    { name: "A/C Suite", price: "Subject to request", capacity: "Families & groups · 1 double bed & seating" },
    { name: "A/C Twin Bed", price: "Subject to request", capacity: "Ideal for 2 guests · 2 separate single beds" },
  ],
  attractions: [
    {
      kicker: "Western Ghats · Karnataka",
      title: "Yana Caves",
      caption:
        "Explore magnificent limestone rock formations hidden within the lush Western Ghats. A scenic destination for trekking, nature lovers and adventure seekers.",
      image: "/attractions/yana-caves.webp",
      alt: "Yana Caves towering black karst rock spires surrounded by misty Western Ghats forest in Karnataka",
    },
    {
      kicker: "Murdeshwar · 123 ft",
      title: "Shiva Statue",
      caption:
        "Witness the magnificent 123-foot Lord Shiva statue overlooking the Arabian Sea. Experience the spiritual atmosphere and breathtaking coastal views of Murudeshwar.",
      image: "/attractions/shiva-statue.webp",
      alt: "The 123-foot seated Lord Shiva statue in Murdeshwar overlooking the Arabian Sea",
    },
    {
      kicker: "Quiet Shoreline · Coast",
      title: "Eco Beach",
      caption:
        "Escape to a peaceful stretch of coastline surrounded by natural beauty. Perfect for relaxing by the shore, enjoying the sea breeze and soaking in the sunset.",
      image: "/attractions/eco-beach.webp",
      alt: "Peaceful coastline and gentle waves at Eco Beach along the Karnataka coast",
    },
    {
      kicker: "Sharavathi Valley · Ghats",
      title: "Jog Falls",
      caption:
        "Discover the spectacular beauty of one of India's most famous waterfalls. Surrounded by lush greenery, Jog Falls offers breathtaking views, especially during monsoon.",
      image: "/attractions/jog-falls.webp",
      alt: "Jog Falls waterfalls plunging down sheer dark cliffs into a misty Western Ghats gorge",
    },
    {
      kicker: "Coastal Highway · Scenic Views",
      title: "Maravanthe",
      caption:
        "Experience a stunning coastal stretch where the Arabian Sea and Souparnika River flow alongside each other. A picturesque destination for scenic drives and photography.",
      image: "/attractions/maravanthe-boating.webp",
      alt: "Aerial view of the Maravanthe coastal highway between the Arabian Sea and Souparnika River",
    },
    {
      kicker: "Honnavar · Honnemaradu",
      title: "Sharavati Backwaters",
      caption:
        "Paddle through beautiful waterways surrounded by mangroves and lush greenery. Enjoy kayaking experiences around Honnavar's Sharavati Backwaters and Honnemaradu, with other nearby options depending on availability.",
      image: "/attractions/kayaking.webp",
      alt: "Kayakers paddling through calm coconut-palm-lined Sharavati Backwaters near Honnavar",
    },
    {
      kicker: "Beach Adventures · Bungee Jumping",
      title: "Murudeshwar Beach",
      caption:
        "Enjoy golden sands, refreshing waves and exciting beachside adventures. From water activities to thrilling bungee jumping overlooking the Arabian Sea, there's something for every explorer.",
      image: "/attractions/murdeshwar-beach.webp",
      alt: "Murudeshwar Beach with boats and coastal water activities along the Arabian Sea",
    },
    {
      kicker: "~10 Nautical Miles Offshore",
      title: "Netrani Island",
      caption:
        "Explore a beautiful island surrounded by crystal-clear waters and vibrant marine life. Famous for scuba diving and snorkelling, it's a paradise for underwater explorers.",
      image: "/attractions/netrani-scuba.webp",
      alt: "Aerial view of Netrani Island surrounded by clear turquoise waters and dive boats",
    },
    {
      kicker: "Sacred Temple · Honnavar",
      title: "Idgunji Temple",
      caption:
        "Visit the renowned Shri Vinayaka Temple, a cherished spiritual destination near Honnavar. Experience its peaceful surroundings and rich cultural heritage.",
      image: "/attractions/idgunji-temple.webp",
      alt: "Temple gopuram against clear skies",
    },
    {
      kicker: "Honnavar · Boating & Kayaking",
      title: "Sharavati Backwaters",
      caption:
        "Discover the serene backwaters of Honnavar, surrounded by lush mangroves and scenic waterways. Enjoy boating, kayaking and peaceful boat rides through nature's beautiful landscapes.",
      image: "/attractions/sharavati-backwater.webp",
      alt: "Wooden boats gliding through calm coconut-palm-lined Sharavati backwaters in Honnavar at dusk",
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
    note: "Full sea / hotel video hero — scroll to watch Nayak's Sujay dock into the top bar.",
  },
} as const;
