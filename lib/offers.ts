/**
 * Everything a client can put in their event on /customize, with prices from the owner's 2026 price sheets:
 * Sanaya Catering, the Sanaya venue, and partner suppliers.
 * Also the pricing rules, used by the cart (estimate) and the server (which re-prices, never trusting the browser).
 * No imports, so tests can load it directly.
 */

export type Price =
  | { type: "fixed"; amount: number }
  | { type: "perGuest"; amount: number }
  | { type: "tiers"; unit: "guests" | "cups"; tiers: { qty: number; amount: number }[]; extraPerGuest?: number }
  /** No list price yet (style, chairs, hosts…): Sanaya prices it in the quote. */
  | { type: "quote"; note: string };

export type Offer = {
  id: string;
  name: string;
  tagline: string;
  price: Price;
  highlights: string[];
  includes: { title?: string; items: string[] }[];
  featured?: boolean;
  /** Colours shown on the Event Builder tile (styles and motifs). */
  swatch?: string[];
  /** A Facebook reel/video, YouTube link or /videos/*.mp4, played in the details sheet. */
  video?: string;
  /** Hosts: opening lines, shown by the animated sample until the host's own video is added. */
  script?: string[];
};

export type CategoryId = "catering" | "venue" | "style" | "chairs" | "motif" | "host" | "photo" | "photoAddOns" | "coffee" | "bar" | "makeup" | "coordination" | "lights";

export type Category = {
  id: CategoryId;
  title: string;
  provider: string;
  /** "one": choosing another option replaces the first (one venue package, one caterer…). */
  pick: "one" | "many";
  /** Placeholder options, labelled as samples on the page until the owner sends the real ones. */
  sample?: boolean;
  offers: Offer[];
};

const fixed = (amount: number): Price => ({ type: "fixed", amount });
const cupTiers = (amounts: number[]): Price => ({
  type: "tiers",
  unit: "cups",
  tiers: [60, 100, 150, 200, 250, 300, 400, 500].map((qty, i) => ({ qty, amount: amounts[i] })),
});
const barTiers = (for50: number, for100: number): Price => ({
  type: "tiers",
  unit: "guests",
  tiers: [
    { qty: 50, amount: for50 },
    { qty: 100, amount: for100 },
  ],
});
const addOn = (id: string, name: string, amount: number): Offer => ({ id, name, tagline: "", price: fixed(amount), highlights: [], includes: [] });

/** Detail on lines whose price Sanaya still has to quote. */
export const TO_QUOTE = "Priced in your quote";
const inQuote: Price = { type: "quote", note: TO_QUOTE };
const pref = (id: string, name: string, tagline: string, swatch?: string[], price: Price = inQuote): Offer => ({
  id,
  name,
  tagline,
  price,
  highlights: [],
  includes: [],
  ...(swatch ? { swatch } : {}),
});

const cateringStyling = ["Stage backdrop", "Buffet setup", "Table napkins", "Round tables for guests", "Rectangular table for VIPs"];

export const CATEGORIES: Category[] = [
  {
    id: "catering",
    title: "Catering",
    provider: "Sanaya Catering",
    pick: "one",
    offers: [
      {
        id: "spinel",
        name: "Spinel",
        tagline: "3 main courses: fish, chicken & pork",
        price: { type: "perGuest", amount: 1_199 },
        highlights: ["3 main courses, 1 pasta, 1 dessert", "Rice, purified water & juice", "7 waiters, plated service for VIPs", "Tiffany chairs & table centerpieces"],
        includes: [
          { title: "Food", items: ["3 main courses (fish, chicken, pork)", "1 pasta", "1 dessert", "Steamed rice", "Purified water", "1 juice drink"] },
          { title: "Styling", items: [...cateringStyling, "Tiffany chairs for all guests", "Artificial flower centerpieces for all tables", "Table numbers"] },
          { title: "Service", items: ["7 professional waiters", "Buffet service for guests", "Plated service for VIPs"] },
          { title: "Also included", items: ["1 bottle of wine", "Cake table", "Gift table", "Registration table", "Ceiling treatment"] },
        ],
      },
      {
        id: "amethyst",
        name: "Amethyst",
        tagline: "4 main courses: fish, chicken, pork & beef",
        featured: true,
        price: { type: "perGuest", amount: 1_349 },
        highlights: ["4 main courses, 1 pasta, 1 dessert", "Rice, purified water & juice", "8 waiters, plated service for VIPs", "Entrance arc & fresh flowers for the VIP table"],
        includes: [
          { title: "Food", items: ["4 main courses (fish, chicken, pork, beef)", "1 pasta", "1 dessert", "Steamed rice", "Purified water", "1 juice drink"] },
          {
            title: "Styling",
            items: [...cateringStyling, "Tiffany chairs for all guests", "Artificial flower centerpieces for all tables", "Mixed fresh & artificial flowers for the VIP table", "Table numbers"],
          },
          { title: "Service", items: ["8 professional waiters", "Buffet service for guests", "Plated service for VIPs"] },
          { title: "Also included", items: ["1 bottle of wine", "Cake table", "Gift table", "Registration table", "Entrance arc", "Ceiling treatment"] },
        ],
      },
      {
        id: "emerald",
        name: "Emerald",
        tagline: "5 main courses: beef, fish, chicken, pork & vegetables",
        price: { type: "perGuest", amount: 1_499 },
        highlights: ["5 main courses, 1 pasta, 1 dessert", "Rice, purified water & juice", "10 waiters, plated service for VIPs", "Fresh flowers on every table, Phoenix chairs for VIPs"],
        includes: [
          { title: "Food", items: ["5 main courses (beef, fish, chicken, pork, vegetables)", "1 pasta", "1 dessert", "Steamed rice", "Purified water", "1 juice drink"] },
          { title: "Styling", items: [...cateringStyling, "Tiffany chairs for all guests", "Phoenix chairs for VIPs", "Fresh flowers for all tables", "Table numbers"] },
          { title: "Service", items: ["10 professional waiters", "Buffet service for guests", "Plated service for VIPs"] },
          { title: "Also included", items: ["1 bottle of wine", "Cake table", "Gift table", "Registration table", "Entrance arc", "Ceiling treatment"] },
        ],
      },
    ],
  },
  {
    id: "venue",
    title: "Venue packages",
    provider: "Sanaya Venue",
    pick: "one",
    offers: [
      {
        id: "opal",
        name: "Opal",
        tagline: "The venue, ready for your own suppliers",
        video: "https://www.facebook.com/reel/1395873542680824/",
        price: fixed(70_000),
        highlights: ["Air-conditioned venue, up to 150 guests", "Up to 6 hours of private use", "Stage, ceiling treatment & basic backdrop", "Tables & chairs"],
        includes: [
          {
            items: [
              "Fully air-conditioned venue for up to 6 hours of private use, up to 150 guests",
              "Ceiling treatment, stage and basic backdrop",
              "Tables & chairs",
              "Complete venue facilities, including restrooms and parking for up to 30 cars",
              "Suppliers' lounge for organizers and service providers",
            ],
          },
        ],
      },
      {
        id: "garnet",
        name: "Garnet",
        tagline: "All-in: venue, catering, suppliers and a hotel stay",
        video: "https://www.facebook.com/reel/996165376910211/",
        featured: true,
        price: {
          type: "tiers",
          unit: "guests",
          tiers: [
            { qty: 70, amount: 415_000 },
            { qty: 100, amount: 435_000 },
            { qty: 150, amount: 469_000 },
          ],
          extraPerGuest: 1_400,
        },
        highlights: [
          "Venue for up to 6 hours, with ceiling treatment",
          "Catering with styling, cake, florists & emcee",
          "Photo & video, hair & makeup, photobooth",
          "Couple room & deluxe room with pool access",
        ],
        includes: [
          {
            title: "Venue",
            items: [
              "Exclusive use of the fully air-conditioned venue for up to 6 hours",
              "Restrooms and parking for up to 30 cars",
              "Suppliers' lounge",
              "Complimentary ceiling treatment",
            ],
          },
          {
            title: "Hotel accommodation",
            items: ["1 couple room and 1 deluxe room", "Complimentary use of the swimming pool", "Smart TV and free Wi-Fi", "Hot and cold shower, fresh towels and toiletries"],
          },
          {
            title: "Event services",
            items: [
              "Catering with styling: 3 main courses, 1 pasta, 1 vegetable dish, 1 soup & 1 dessert",
              "Basic lights & sounds",
              "Photo & video coverage",
              "Professional hair & makeup",
              "On-the-day coordination",
              "Emcee / host",
              "Florists",
              "Customized cake",
              "Bridal car",
              "Grazing table or pasta bar",
              "Mobile bar or coffee bar",
              "Content creator",
              "Photobooth (3 hours)",
              "Live feed",
              "2 LED walls (8×6)",
            ],
          },
        ],
      },
    ],
  },
  // TODO(owner): confirm these styles, chairs and motifs, and give prices for any that cost extra.
  {
    id: "style",
    title: "Venue style",
    provider: "Sanaya Venue",
    pick: "one",
    offers: [
      pref("style-garden", "Garden romance", "Greenery, soft florals and warm string lights", ["#5f7a52", "#e9efe1", "#f3e3c3"]),
      pref("style-classic", "Classic elegance", "White linens, candles and crystal touches", ["#f7f3ec", "#d9c7a1", "#2b2b2b"]),
      pref("style-rustic", "Rustic warmth", "Wood, dried flowers and earthy tones", ["#8a5a3b", "#d8bf9f", "#efe4d3"]),
      pref("style-modern", "Modern minimal", "Clean lines, neutral tones and statement lighting", ["#1f2320", "#c9c4ba", "#ffffff"]),
    ],
  },
  {
    id: "chairs",
    title: "Chairs",
    provider: "Sanaya Venue",
    pick: "one",
    offers: [
      pref("chairs-tiffany", "Tiffany chairs", "The classic, with seat cushions", undefined, { type: "quote", note: "Included with Sanaya catering" }),
      pref("chairs-crossback", "Crossback wooden chairs", "Natural wood for a garden or rustic look"),
      pref("chairs-ghost", "Ghost chairs", "Clear acrylic, light and modern"),
      pref("chairs-phoenix", "Phoenix chairs", "Elegant backs, often used for VIP tables"),
    ],
  },
  {
    id: "motif",
    title: "Colour motif",
    provider: "Sanaya Venue",
    pick: "one",
    offers: [
      pref("motif-sage", "Sage & cream", "Fresh and calm", ["#a7b49e", "#f7f3ec", "#3f4f3a"]),
      pref("motif-blush", "Blush & gold", "Soft and romantic", ["#e8c4bf", "#b8975a", "#fbf3ef"]),
      pref("motif-dusty-blue", "Dusty blue & white", "Cool and airy", ["#8aa1b8", "#ffffff", "#d6dee6"]),
      pref("motif-burgundy", "Burgundy & champagne", "Rich and formal", ["#6d1f2b", "#e5d3b3", "#2b1a1c"]),
      pref("motif-earth", "Earth tones", "Terracotta, olive and sand", ["#c0754d", "#7d7a4f", "#e6d6bd"]),
    ],
  },
  // TODO(owner): replace these sample profiles with your real hosts: name, rate (price: fixed(…)) and video link.
  {
    id: "host",
    title: "Host / emcee",
    provider: "Partner host",
    pick: "one",
    sample: true,
    offers: [
      {
        id: "host-storyteller",
        name: "The Storyteller",
        tagline: "Warm and unhurried, for weddings and anniversaries",
        price: inQuote,
        highlights: ["Taglish, at an easy pace", "Tells the couple's story between parts of the program", "Gentle with shy families and long guest lists"],
        includes: [{ title: "Usually covers", items: ["Program flow planned with you before the day", "Grand entrance, toasts, first dance and cake", "Cues for the band, caterer and photographers"] }],
        script: ["Magandang gabi po sa inyong lahat!", "Tonight is about two families and one long table.", "Please raise your glasses to the couple."],
      },
      {
        id: "host-hype",
        name: "The Hype Host",
        tagline: "High energy, for debuts and birthdays",
        price: inQuote,
        highlights: ["Games that get every table playing", "18 roses, 18 candles and surprise numbers", "Works closely with the DJ"],
        includes: [{ title: "Usually covers", items: ["Program flow planned with you before the day", "Two or three games with a prize list", "Raffles and table contests"] }],
        script: ["Are we ready to party, Tagaytay?", "Table seven, I can't hear you!", "Make some noise for our debutante!"],
      },
      {
        id: "host-classic",
        name: "The Classic Emcee",
        tagline: "Polished and on time, for company events",
        price: inQuote,
        highlights: ["English-led, formal program", "Keeps speeches and awards on schedule", "Clear introductions for guests of honour"],
        includes: [{ title: "Usually covers", items: ["Script reviewed with your team", "Awards, speeches and acknowledgments", "Timekeeping through the whole program"] }],
        script: ["Good evening, ladies and gentlemen.", "It is my pleasure to welcome you tonight.", "May I now call on our guest of honour."],
      },
    ],
  },
  {
    id: "photo",
    title: "Photo & video",
    provider: "Memoir Studio",
    pick: "one",
    offers: [
      {
        id: "memoir-ultimate",
        name: "Ultimate",
        tagline: "The full team, from pre-engagement to aerial coverage",
        featured: true,
        price: fixed(149_000),
        highlights: ["4 photographers, 3 videographers", "Same-day photo & video edit", "Save-the-date video & prenup AVP", "Magnetic photobooth (2 hours)"],
        includes: [
          {
            items: [
              "4 professional photographers, 3 creative videographers, 2 editors",
              "Pre-engagement photo session",
              "Save-the-date video (2–4 minutes)",
              "12×12 imported digital album and 12×12 guest book album",
              "Same-day photo & video edit",
              "Integrated magnetic photobooth (2 hours)",
              "High-resolution photos & 4K video",
              "Prenuptial AVP",
              "Aerial photo & video coverage",
            ],
          },
        ],
      },
      {
        id: "memoir-premium",
        name: "Premium",
        tagline: "Same-day edits and a photobooth",
        price: fixed(134_000),
        highlights: ["3 photographers, 3 videographers", "Same-day edited photos & video", "Save-the-date video", "Magnetic photobooth (2 hours)"],
        includes: [
          {
            items: [
              "3 professional photographers, 3 creative videographers, 2 editors",
              "Pre-engagement photoshoot",
              "Save-the-date video (2–4 minutes)",
              "10×10 imported digital album",
              "Same-day edited photos and video",
              "Integrated magnetic photobooth (2 hours)",
              "High-resolution photos & 4K video",
            ],
          },
        ],
      },
      {
        id: "memoir-elite",
        name: "Elite",
        tagline: "Photo and video with aerial coverage",
        price: fixed(99_000),
        highlights: ["2 photographers, 2 videographers", "Same-day edited photos", "Aerial coverage (prenup & wedding)", "10×10 imported glass album"],
        includes: [
          {
            items: [
              "2 professional photographers, 2 creative videographers, 2 editors",
              "Pre-engagement photoshoot",
              "Same-day edited photos",
              "10×10 imported glass album",
              "Aerial coverage (prenup & wedding)",
              "High-resolution photos & 4K video",
            ],
          },
        ],
      },
      {
        id: "memoir-superior",
        name: "Superior",
        tagline: "Photo or video only",
        price: fixed(89_000),
        highlights: ["3 videographers, 2 editors", "Same-day edit video", "Cinematic storytelling", "Drone coverage, 4K output"],
        includes: [
          {
            items: [
              "3 videographers, 2 creative editors",
              "Same-day edit video",
              "Pre-engagement video session",
              "Full cinematic storytelling",
              "AVP slideshow / prenuptial AVP",
              "Aerial videography (drone coverage)",
              "4K video output",
            ],
          },
        ],
      },
      {
        id: "memoir-prenup",
        name: "Prenup only",
        tagline: "Pre-wedding photos and a save-the-date video",
        price: fixed(75_000),
        highlights: ["Pre-wedding photos", "Save-the-date video (2–3 minutes)", "8×8 full-wrap album", "Raw and edited photos & videos"],
        includes: [
          { items: ["Pre-wedding photos", "Save-the-date video (2–3 minutes)", "Raw and edited photos and videos", "8×8 full-wrap album", "Customized USB"] },
        ],
      },
    ],
  },
  {
    id: "photoAddOns",
    title: "Photo & video add-ons",
    provider: "Memoir Studio",
    pick: "many",
    offers: [
      addOn("memoir-livestream", "Live streaming of the wedding", 35_000),
      addOn("memoir-same-day-photo", "Same-day edit photos", 20_000),
      addOn("memoir-same-day-video", "Same-day edit video", 20_000),
      addOn("memoir-photobooth", "Studio set-up photo booth", 25_000),
      addOn("memoir-led-wall", "9×12 P3 LED wall", 22_000),
      addOn("memoir-bridal-car", "Bridal car", 15_000),
      addOn("memoir-live-feed", "Live feed at the reception", 15_000),
      addOn("memoir-reels", "Reels for social media", 15_000),
      addOn("memoir-bts", "Behind-the-scenes wedding video", 15_000),
      addOn("memoir-photographer", "Extra photographer", 15_000),
      addOn("memoir-videographer", "Extra videographer", 15_000),
      addOn("memoir-aerial", "Aerial videography", 15_000),
      addOn("memoir-prenup-makeup", "Makeup artist for the prenup", 15_000),
      addOn("memoir-album-12", "12×12 polyglass album", 14_500),
      addOn("memoir-album-10", "10×10 polyglass album", 11_000),
      addOn("memoir-standee", "Life-size standee", 8_000),
      addOn("memoir-parents-album", "Parents' album", 8_000),
    ],
  },
  {
    id: "coffee",
    title: "Coffee bar",
    provider: "Two in a Cup",
    pick: "one",
    offers: [
      {
        id: "coffee-classic",
        name: "Classic coffee bar",
        tagline: "Choose 5 espresso and 3 non-espresso flavors",
        price: cupTiers([18_000, 20_000, 23_000, 28_000, 33_000, 38_000, 48_000, 58_000]),
        highlights: ["Americano, Spanish latte, caramel macchiato…", "Matcha, milk tea, fruit pops…", "Complete bar setup", "Freebies worth ₱10,000"],
        includes: [
          { title: "Espresso (choose 5)", items: ["Americano", "Cafe latte", "Cappuccino", "Spanish latte", "Caramel macchiato", "Hazelnut latte"] },
          { title: "Non-espresso (choose 3)", items: ["Chocolate", "Matcha", "Classic milk tea", "Strawberry milk", "Blueberry milk", "Mango pop", "Strawberry pop", "Watermelon pop"] },
        ],
      },
      {
        id: "coffee-premium",
        name: "Premium coffee bar",
        tagline: "Signature lattes and dessert drinks",
        price: cupTiers([20_000, 23_000, 28_000, 33_000, 38_000, 43_000, 53_000, 63_000]),
        highlights: ["Sea salt latte, Biscoff latte…", "Mango tiramisu, pistachio cream…", "Complete bar setup", "Freebies worth ₱10,000"],
        includes: [
          { title: "Espresso (choose 5)", items: ["Espresso", "Americano", "Cafe latte", "Cappuccino", "Sea salt latte", "Biscoff latte"] },
          {
            title: "Non-espresso (choose 3)",
            items: ["Toffee cloud", "Mango tiramisu", "Black forest", "Strawberry matcha", "Pistachio cream", "Strawberry aloe", "Berry vanilla", "Chai vanilla"],
          },
        ],
      },
    ],
  },
  {
    id: "bar",
    title: "Mobile bar",
    provider: "Two in a Cup",
    pick: "one",
    offers: [
      {
        id: "bar-classic",
        name: "Classic bar",
        tagline: "Cocktails, mocktails and shooters",
        price: barTiers(25_000, 35_000),
        highlights: ["4 hours of service", "2 bartenders, 1 barback", "Cocktails, mocktails & shooters", "Freebies worth ₱10,000"],
        includes: [{ items: ["Classic bar set-up", "4-hour straight service", "2 professional bartenders, 1 barback", "Cocktails", "Mocktails", "Shooters"] }],
      },
      {
        id: "bar-signature",
        name: "Signature bar",
        tagline: "Premium spirits and welcome drinks",
        featured: true,
        price: barTiers(40_000, 50_000),
        highlights: ["4 hours of premium service", "Welcome drinks & signature drinks", "Premium spirits, international cocktails", "Coffee included"],
        includes: [
          {
            items: [
              "Premium bar set-up",
              "4-hour premium service",
              "Welcome drinks",
              "2 professional bartenders, 2 barbacks",
              "Premium spirits",
              "Signature drinks, mocktails & international cocktails",
              "Shooters",
              "Coffee",
            ],
          },
        ],
      },
      {
        id: "bar-deluxe",
        name: "Deluxe bar",
        tagline: "High-end spirits, four bartenders",
        price: barTiers(75_000, 110_000),
        highlights: ["4 hours of premium service", "4 bartenders, 2 barbacks", "High-end spirits & whiskey, tequila, beer shots", "Iced & hot coffee"],
        includes: [
          {
            items: [
              "Premium & elegant bar set-up",
              "4-hour premium service",
              "Welcome drinks",
              "4 professional bartenders, 2 barbacks",
              "High-end spirits",
              "Whiskey, tequila & beer shots",
              "Signature drinks, mocktails & international cocktails",
              "Shooters",
              "Iced & hot coffee",
            ],
          },
        ],
      },
    ],
  },
  // Names from Sanaya's December 2026 food-tasting poster. TODO(owner): confirm the names, packages, rates and videos.
  {
    id: "makeup",
    title: "Hair & makeup",
    provider: "KM Modern Beauty by Khai",
    pick: "one",
    sample: true,
    offers: [
      pref("makeup-soft", "Soft and natural", "Light base, fresh skin, loose hair"),
      pref("makeup-classic", "Classic bridal", "Defined eyes, polished updo, made to last"),
      pref("makeup-glam", "Full glam", "Bold eyes and volume for debuts and evening parties"),
    ],
  },
  {
    id: "coordination",
    title: "Coordination",
    provider: "BD Seamless Events Management",
    pick: "one",
    sample: true,
    offers: [
      pref("coord-day", "On-the-day coordination", "You plan it, they run it on the day"),
      pref("coord-full", "Full planning", "From the first supplier call to the last song"),
    ],
  },
  {
    id: "lights",
    title: "Lights & sounds",
    provider: "Partner supplier",
    pick: "one",
    sample: true,
    offers: [
      pref("lights-basic", "Basic lights & sounds", "Speakers, microphones and simple stage lighting"),
      pref("lights-party", "Party rig", "Truss towers, moving heads and a full sound system"),
    ],
  },
];

export const RESERVATION_FEE = 20_000;

/** Garnet already includes these, so picks here are upgrades. */
export const GARNET_COVERS = new Set<CategoryId>(["catering", "host", "photo", "coffee", "bar", "makeup", "coordination", "lights"]);

/** Ready-made events: a starting cart the client can change. Prices come from the offers themselves. */
export const SETS: { id: string; name: string; tagline: string; ids: string[] }[] = [
  { id: "set-simple", name: "Food and venue", tagline: "Three mains, the hall, and tables ready to sit at", ids: ["spinel", "opal", "chairs-tiffany"] },
  { id: "set-full", name: "The full table", tagline: "Four mains, the hall, photo and video, and a coffee bar", ids: ["amethyst", "opal", "chairs-tiffany", "memoir-elite", "coffee-classic"] },
  { id: "set-garnet", name: "Garnet all-in", tagline: "Venue, catering, host, photo, makeup, cake and a hotel stay", ids: ["garnet"] },
];

const index = new Map(CATEGORIES.flatMap((c) => c.offers.map((o) => [o.id, { offer: o, category: c }] as const)));
export const findOffer = (id: string) => index.get(id);

export const peso = (n: number) => new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 }).format(n);

/* ---------- Cart ---------- */

/** What the browser keeps and sends: offer ids and, for tiered prices, the chosen tier. Never prices. */
export type CartLine = { id: string; qty?: number };

/** A priced line, worked out from this file. Stored with the inquiry. */
export type Selection = { id: string; category: CategoryId; provider: string; name: string; detail: string; amount: number };

/** Smallest tier that covers the guest count (one cup per guest), or the biggest tier. */
export function suggestTier(price: Extract<Price, { type: "tiers" }>, guests: number | null) {
  if (!guests) return price.tiers[0].qty;
  return (price.tiers.find((t) => t.qty >= guests) ?? price.tiers[price.tiers.length - 1]).qty;
}

/** Short list price for a tile or menu line. */
export function priceLabel(o: Offer) {
  const p = o.price;
  if (p.type === "fixed") return peso(p.amount);
  if (p.type === "perGuest") return `${peso(p.amount)} / guest`;
  if (p.type === "tiers") return `from ${peso(p.tiers[0].amount)}`;
  return p.note;
}

/** Price of one offer. Per-guest prices need a guest count; without one the amount is 0 and the detail says so. */
export function priceLine(offer: Offer, qty: number | undefined, guests: number | null): { amount: number; detail: string; qty?: number } {
  const p = offer.price;
  if (p.type === "fixed") return { amount: p.amount, detail: "" };
  if (p.type === "quote") return { amount: 0, detail: p.note };
  if (p.type === "perGuest") {
    return guests ? { amount: p.amount * guests, detail: `${guests} guests × ${peso(p.amount)}` } : { amount: 0, detail: `${peso(p.amount)} per guest` };
  }
  const tier = p.tiers.find((t) => t.qty === qty) ?? p.tiers.find((t) => t.qty === suggestTier(p, guests))!;
  const extra = p.extraPerGuest && guests && guests > tier.qty ? guests - tier.qty : 0;
  const detail = `${tier.qty} ${p.unit}` + (extra ? ` + ${extra} extra guests × ${peso(p.extraPerGuest!)}` : "");
  return { amount: tier.amount + extra * (p.extraPerGuest ?? 0), detail, qty: tier.qty };
}

/**
 * Turns cart lines into priced selections, in page order. Unknown ids are dropped, a "one" category keeps the
 * last choice, and duplicates collapse, so whatever the browser sends, the result is a valid cart.
 */
export function resolveCart(lines: CartLine[], guests: number | null): { items: Selection[]; total: number } {
  const picked = new Map<string, CartLine>();
  for (const line of lines.slice(0, 40)) {
    const found = findOffer(line.id);
    if (!found) continue;
    const key = found.category.pick === "one" ? found.category.id : line.id;
    picked.delete(key); // re-insert so the latest choice wins
    picked.set(key, line);
  }
  const items: Selection[] = [];
  for (const category of CATEGORIES) {
    for (const offer of category.offers) {
      const line = [...picked.values()].find((l) => l.id === offer.id);
      if (!line) continue;
      const { amount, detail } = priceLine(offer, line.qty, guests);
      items.push({ id: offer.id, category: category.id, provider: category.provider, name: offer.name, detail, amount });
    }
  }
  return { items, total: items.reduce((sum, i) => sum + i.amount, 0) };
}

/** Reads the cart the inquiry form sends (a JSON string). Anything malformed becomes an empty cart. */
export function parseCartLines(json: string): CartLine[] {
  try {
    const raw: unknown = JSON.parse(json || "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((l): l is { id: string; qty?: unknown } => typeof l === "object" && l !== null && typeof (l as { id?: unknown }).id === "string")
      .map((l) => (typeof l.qty === "number" && Number.isInteger(l.qty) ? { id: l.id, qty: l.qty } : { id: l.id }));
  } catch {
    return [];
  }
}
