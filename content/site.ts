import type { Photo, SiteContent } from "@/lib/content-schema";

/**
 * Landing-page content. Edit it here; the page reads it through getContent() in lib/store.ts.
 * Search for "TODO(owner)" to find details still waiting on Sanaya's management.
 * Leave a value empty (or `null`) and the page shows a graceful "on request" fallback instead.
 */

// Placeholder photography (Unsplash). TODO(owner): replace with Sanaya's own photos in /public/images.
const u = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`;

const photos = {
  heroArch: { src: u("photo-1529636798458-92182e662485"), alt: "Floral ceremony arch with white drapes overlooking green highland hills" },
  greeneryTable: { src: u("photo-1522413452208-996ff3f3e740"), alt: "Wooden banquet table dressed with eucalyptus garland, white plates and glassware" },
  coupleDusk: { src: u("photo-1532712938310-34cb3982ef74"), alt: "Couple walking hand in hand across a misty hilltop at dusk" },
  stringLights: { src: u("photo-1517457373958-b7bdd4587205"), alt: "Guests mingling under warm string lights at an evening party" },
  dessertTable: { src: u("photo-1478146059778-26028b07395a"), alt: "Celebration dessert table with cake, candles and fresh flowers" },
  drapedHall: { src: u("photo-1510076857177-7470076d4098"), alt: "Reception hall with draped ceiling fabric and warm fairy lights" },
  gardenGazebo: { src: u("photo-1523438885200-e635ba2c371e"), alt: "White garden gazebo with flower garlands set for a ceremony" },
  holdingHands: { src: u("photo-1520854221256-17451cc331bf"), alt: "Bride and groom holding hands on the lawn" },
  longTable: { src: u("photo-1519225421980-715cb0215aed"), alt: "Long reception table with linen, flowers and wooden chairs" },
  floralTable: { src: u("photo-1511795409834-ef04bbd61622"), alt: "Table set with wine glasses and a colorful floral centerpiece" },
  balloons: { src: u("photo-1530103862676-de8c9debad1d"), alt: "Bunch of pastel balloons floating for a birthday celebration" },
  gardenAisle: { src: u("photo-1469371670807-013ccf25f16a"), alt: "Garden ceremony aisle lined with rose arrangements and white chairs" },
  platedDinner: { src: u("photo-1414235077428-338989a2e8c0"), alt: "Plated dinner course served at a candlelit table" },
  buffet: { src: u("photo-1555244162-803834f70033"), alt: "Catered buffet spread in chafing dishes with garnishes" },
  sharedDishes: { src: u("photo-1504674900247-0877df9cc836"), alt: "Overhead view of grilled meat and fresh salad dishes" },
  seminar: { src: u("photo-1540575467063-178a50c2df87"), alt: "Audience seated for a company talk in a darkened hall" },
  functionRoom: { src: u("photo-1511578314322-379afb476865"), alt: "Function room with round tables and projector screens set for a company event" },
  bouquet: { src: u("photo-1519741497674-611481863552"), alt: "Bride holding a white bouquet in soft golden light" },
  friendsDining: { src: u("photo-1528605248644-14dd04022da1"), alt: "Friends laughing and sharing food around a long table" },
  cocktail: { src: u("photo-1470337458703-46ad1756a187"), alt: "Bartender pouring a drink over a large ice cube" },
} satisfies Record<string, Photo>;

export const defaultContent: SiteContent = {
  business: {
    name: "Sanaya Events Place",
    shortName: "Sanaya",
    tagline: "Your special event starts with the perfect menu.",
    description:
      "An events place in Tagaytay for weddings, debuts, corporate gatherings and private celebrations — where the food is the highlight.",
    address: {
      street: "582 Maitim 2nd East",
      city: "Tagaytay City",
      region: "Cavite",
      postalCode: "4120",
      country: "PH",
      full: "582 Maitim 2nd East, Tagaytay City, 4120 Cavite, Philippines",
    },
    geo: { lat: 14.1307004, lng: 120.9570701 },
    // From the 2026 price sheets.
    phoneDisplay: "0905 408 4076",
    phoneHref: "tel:+639054084076",
    viberHref: "viber://chat?number=%2B639054084076",
    phoneAlt: { display: "0906 414 2491", href: "tel:+639064142491" },
    email: "sanayas.eventplace@gmail.com",
    facebook: "https://www.facebook.com/sanayaeventsplacetagaytay",
    messenger: "https://m.me/sanayaeventsplacetagaytay",
    instagram: "https://www.instagram.com/sanaya.eventplace/",
    instagramHandle: "@sanaya.eventplace",
    mapsUrl: "https://maps.google.com/?q=14.1307004,120.9570701",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=14.1307004,120.9570701",
    listedOn: "Weddings and Beyond",
    // TODO(owner): typical reply time you can commit to, e.g. "within 2 hours". Leave empty to hide.
    replyPromise: "",
  },

  nav: [
    { label: "Events", href: "/#events" },
    { label: "Spaces", href: "/#spaces" },
    { label: "Menu", href: "/#menu" },
    { label: "Packages", href: "/#packages" },
    { label: "Suppliers", href: "/#suppliers" },
    { label: "Customize", href: "/customize" },
    { label: "Gallery", href: "/#gallery" },
    { label: "FAQ", href: "/#faq" },
  ],

  hero: {
    eyebrow: "Events place · Tagaytay City",
    title: "Where Tagaytay celebrations *begin at the table.*",
    subtitle:
      "Weddings, debuts and company events in the cool highland air of Maitim 2nd East, with warm Filipino hospitality and a menu your guests will remember.",
    image: photos.heroArch,
    trust: ["Weddings", "Debuts", "Corporate", "Private parties"],
  },

  eventTypes: {
    heading: {
      eyebrow: "Celebrations we host",
      title: "One venue, every *milestone* worth gathering for.",
      intro: "From a two-hundred-guest wedding to a quiet anniversary dinner, each event gets its own menu and plan.",
    },
    items: [
      { label: "Weddings", promise: "Ceremony, dinner and dancing in one unhurried highland evening.", image: photos.gardenAisle, inquiryType: "Wedding" },
      { label: "Debuts & Birthdays", promise: "Eighteen roses, a grand entrance, and a buffet the titas will approve.", image: photos.dessertTable, inquiryType: "Debut / Birthday" },
      { label: "Corporate & Team Events", promise: "Christmas parties, seminars and team days, an easy drive from Manila.", image: photos.functionRoom, inquiryType: "Corporate / Team event" },
      { label: "Intimate Celebrations", promise: "Anniversaries, baptisms and reunions with family-style warmth.", image: photos.friendsDining, inquiryType: "Intimate celebration" },
    ],
  },

  // TODO(owner): confirm the real spaces, their names, indoor/outdoor, capacity and features.
  spaces: {
    heading: {
      eyebrow: "The venue",
      title: "Garden air, a sheltered hall, and a *long table* in between.",
      intro: "Walk through the spaces where your day happens. Book an ocular visit to see them in person.",
    },
    items: [
      {
        name: "The Garden",
        setting: null,
        capacity: "",
        description: "Say your vows in the cool Tagaytay air, then let the evening unfold under warm lights as dinner is served.",
        features: [], // TODO(owner) e.g. "Ceremony arch", "String lights", "Lawn for cocktails"
        image: photos.gardenGazebo,
      },
      {
        name: "The Hall",
        setting: null,
        capacity: "",
        description: "A sheltered space for receptions, debuts and company programs — styled to your theme, whatever the weather.",
        features: [], // TODO(owner) e.g. "Air-conditioned", "Stage", "Sound system & projector"
        image: photos.drapedHall,
      },
      {
        name: "The Table",
        setting: null,
        capacity: "",
        description: "Every Sanaya celebration is planned around the meal — from cocktail hour bites to the last plate of dessert.",
        features: [], // TODO(owner) e.g. "In-house catering", "Food tasting", "Buffet or plated"
        image: photos.longTable,
      },
    ],
  },

  menuStory: {
    heading: { eyebrow: "The Sanaya table", title: "Your special event starts with the *perfect menu.*", intro: "" },
    body: [
      "Ask anyone what they remember about a celebration and they will tell you about the food. At Sanaya, the menu is not an add-on — it is where planning begins.",
      "Sit down with us for a food tasting, choose dishes that feel like your family, and we will build the whole evening around them.",
    ],
    // A few dishes from the Sanaya Catering Co. menu (2026 price sheet). Clients choose theirs at the food tasting.
    sampleMenu: [
      { course: "Appetizers", detail: "Bruschetta, beef & mushroom croquettes, Vietnamese rolls" },
      { course: "Soup", detail: "Cream of mushroom, chicken & corn, creamy potato" },
      { course: "Mains", detail: "Beef kare-kare, honey-glazed pork, chicken à la king, baked salmon" },
      { course: "Pasta", detail: "Truffle pasta with butter-seared salmon, Filipino-style spaghetti" },
      { course: "Dessert", detail: "Banoffee, mango tapioca, buko pandan, coffee jelly" },
    ],
    images: [photos.platedDinner, photos.buffet, photos.sharedDishes, photos.greeneryTable],
  },

  // Prices and inclusions: lib/offers.ts (from the owner's 2026 price sheets).
  packages: {
    heading: {
      eyebrow: "Packages",
      title: "Pick a package, *add what you need*.",
      intro: "Start with the venue on its own or the all-in Garnet package, add catering and suppliers, and see an estimate before you send your inquiry.",
    },
    cateringHeading: {
      eyebrow: "Catering by Sanaya Catering Co.",
      title: "Catering, *priced per guest*.",
      intro: "Every catering package comes with styling, waiters and the tables, plus rice, water and juice. Choose your dishes from our menu at the food tasting.",
    },
    paymentTerms: [
      "A ₱20,000 non-refundable reservation fee secures your date.",
      "Pay the balance in monthly installments, starting with a downpayment in the first month.",
      "The full amount is settled one week before your event.",
    ],
    note: "Package inclusions can be adjusted, upgraded or tailored to your event.",
  },

  suppliers: {
    heading: {
      eyebrow: "Partner suppliers",
      title: "Photo, video, coffee and drinks from *suppliers we trust*.",
      intro: "Add them to your event here and we will coordinate them with you, from the food tasting to the last song.",
    },
    note: "Crew meals for supplier teams are ₱200–220 per meal and quoted separately.",
  },

  builder: {
    heading: {
      eyebrow: "Build your event",
      title: "Plan your celebration, one choice at a time.",
      intro: "Pick your venue, style, chairs, food and suppliers, and watch your estimate update as you go. Nothing is booked until we confirm with you.",
    },
  },

  // Only confirmed points. TODO(owner): confirm or add parking, backup power, styling support, etc.
  whySanaya: {
    heading: { eyebrow: "Why Sanaya", title: "Tagaytay has many venues. Few put the *table* first.", intro: "" },
    items: [
      { title: "Catering-first", body: "Your menu is planned with you from the very first visit — the food is the highlight, not an afterthought.", icon: "utensils" },
      { title: "Cool highland setting", body: "Tagaytay's breezy climate makes long celebrations comfortable for guests of every age.", icon: "mountain" },
      { title: "Easy to reach", body: "In Maitim 2nd East, Tagaytay — a straightforward drive from Manila and the rest of Cavite.", icon: "map" },
      { title: "Personal & warm", body: "Talk to real people who answer your messages and walk you through every detail.", icon: "heart" },
    ],
  },

  // TODO(owner): replace with real Sanaya events.
  gallery: {
    heading: { eyebrow: "Gallery", title: "Moments from the *highlands*.", intro: "" },
    items: [
      { ...photos.bouquet, category: "Weddings", tall: true },
      { ...photos.greeneryTable, category: "Food", tall: false },
      { ...photos.balloons, category: "Debuts", tall: false },
      { ...photos.drapedHall, category: "Venue", tall: true },
      { ...photos.holdingHands, category: "Weddings", tall: false },
      { ...photos.seminar, category: "Corporate", tall: false },
      { ...photos.floralTable, category: "Food", tall: true },
      { ...photos.stringLights, category: "Venue", tall: false },
      { ...photos.dessertTable, category: "Debuts", tall: false },
      { ...photos.coupleDusk, category: "Weddings", tall: true },
      { ...photos.functionRoom, category: "Corporate", tall: false },
      { ...photos.cocktail, category: "Food", tall: false },
    ],
  },

  bookingSteps: {
    heading: { eyebrow: "How booking works", title: "From first message to *last dance*, in four steps.", intro: "" },
    items: [
      { title: "Inquire", body: "Send your date, guest count and event type. We reply with availability and a quote." },
      { title: "Visit & taste", body: "Tour the venue on an ocular visit and sample the menu at a food tasting." },
      { title: "Reserve", body: "Secure your date with a ₱20,000 reservation fee, then pay the balance in installments until one week before the event." },
      { title: "Celebrate", body: "We handle the setup, the kitchen and the timeline. You enjoy the day." },
    ],
  },

  inquiry: {
    heading: {
      eyebrow: "Check your date",
      title: "Tell us about your *celebration*.",
      intro: "Share a few details and we will reply with availability, a quote, and a schedule for your ocular visit and food tasting.",
    },
    budgetRanges: ["Below ₱100k", "₱100k – ₱200k", "₱200k – ₱350k", "₱350k and up", "Not sure yet"],
    contactMethods: ["Call", "Viber", "Messenger", "Email"],
  },

  // Answers come from the 2026 price sheets. TODO(owner): answer the empty ones; they show the fallback line.
  faq: {
    heading: { eyebrow: "FAQ", title: "Questions couples and planners *ask us*.", intro: "" },
    fallbackAnswer: "Message us for details and we will walk you through it.",
    items: [
      {
        q: "How many guests can Sanaya accommodate?",
        a: "The fully air-conditioned venue fits up to 150 guests. The all-in Garnet package is priced for 70, 100 or 150 guests, with ₱1,400 for each additional guest.",
      },
      { q: "Can we hold the ceremony and reception in one place?", a: "" },
      {
        q: "What is included in your packages?",
        a: "Opal is the venue on its own: up to 6 hours of private use, stage, ceiling treatment, basic backdrop, tables and chairs. Garnet is all-in: the venue plus catering with styling, photo and video, hair and makeup, coordination, emcee, cake, florists and a hotel stay. Open “Everything included” on each package above for the full list.",
      },
      { q: "Can we bring an outside caterer or suppliers? Is there a corkage fee?", a: "" },
      { q: "What are the ingress, egress and event hours?", a: "Packages include up to 6 hours of private use of the venue. Message us for ingress and egress times on your date." },
      { q: "Is there parking for guests?", a: "Yes, there is parking for up to 30 cars, and a lounge for your suppliers." },
      {
        q: "Do you have a bridal room or accommodations?",
        a: "The Garnet package includes a couple room and a deluxe room, with use of the swimming pool, hot and cold shower, fresh towels, Wi-Fi and a Smart TV.",
      },
      { q: "What happens if it rains?", a: "" },
      {
        q: "How much is the reservation fee and what are the payment terms?",
        a: "A ₱20,000 non-refundable reservation fee secures your date. The balance is paid in monthly installments, starting with a downpayment, and settled in full one week before your event.",
      },
      { q: "When can we schedule an ocular visit or food tasting?", a: "" },
    ],
  },

  location: {
    heading: { eyebrow: "Find us", title: "Up in the cool air of *Tagaytay*.", intro: "" },
    // TODO(owner): confirm landmarks and typical travel times.
    directions: [
      "Located at 582 Maitim 2nd East, Tagaytay City.",
      "From Manila, take SLEX or CAVITEX–CALAX toward Tagaytay, then follow your map app to the pin.",
    ],
  },

  footer: {
    ctaTitle: "Your table is waiting. *Let’s plan the menu.*",
    ctaButton: "Check your date",
    image: photos.stringLights,
  },
};
