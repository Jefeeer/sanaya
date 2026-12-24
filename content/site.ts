import type { SiteContent } from "@/lib/content-schema";

/**
 * Landing-page content. Edit it here; the page reads it through getContent() in lib/store.ts.
 * Search for "TODO(owner)" to find details still waiting on Sanaya's management.
 * Leave a value empty (or `null`) and the page shows a graceful "on request" fallback instead.
 */

export const defaultContent: SiteContent = {
  business: {
    name: "Sanaya Catering",
    venueName: "Sanaya Events Place",
    tagline: "Wedding and event catering in Tagaytay",
    description: "Catering for weddings, debuts, company events and family celebrations in Tagaytay, with our own venue, Sanaya Events Place.",
    address: {
      street: "582 Maitim 2nd East",
      city: "Tagaytay City",
      region: "Cavite",
      postalCode: "4120",
      country: "PH",
      full: "582 Maitim 2nd East, Tagaytay City, 4120 Cavite, Philippines",
    },
    geo: { lat: 14.1307004, lng: 120.9570701 },
    // From the 2026 price sheets. TODO(owner): the Facebook page intro shows 0906 234 7800 and sanaya.eventplace@gmail.com. Which are right?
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
    { label: "Menu", href: "/#menu" },
    { label: "Packages", href: "/#catering" },
    { label: "Venue", href: "/#venue" },
    { label: "Suppliers", href: "/#suppliers" },
    { label: "FAQ", href: "/#faq" },
  ],

  hero: {
    title: "Wedding and event catering in Tagaytay",
    subtitle: "We cook, style the tables and serve your guests. If you still need a place, we have our own venue too.",
    // Stock photo (CC0). TODO(owner): a wide, high-resolution photo of a table Sanaya styled.
    image: { src: "/images/events/table.webp", alt: "Round table set with white linen, gold-ribboned napkins and a tall white flower centerpiece" },
    // The lowest catering price is added in front of these by the hero.
    facts: [
      { value: "Styling included", label: "tables, flowers and backdrop" },
      { value: "7 to 10 waiters", label: "depending on the package" },
      { value: "Our own venue", label: "air-conditioned, up to 150 guests" },
    ],
  },

  // Stock photos (CC0). TODO(owner): replace with photos of events Sanaya catered.
  occasions: {
    heading: { title: "Events we cater", intro: "" },
    items: [
      { title: "Weddings", eventType: "Wedding", body: "Buffet for your guests, plated service for the VIP table.", image: { src: "/images/events/wedding.webp", alt: "Long wedding table with white linen, folded napkins and flower arrangements" } },
      { title: "Debuts and birthdays", eventType: "Debut / Birthday", body: "Stage backdrop, cake table and a styled hall.", image: { src: "/images/events/debut.webp", alt: "Ballroom with round tables and tall pink rose centerpieces under purple light" } },
      { title: "Company events", eventType: "Corporate / Team event", body: "Year-end parties, launches and team dinners.", image: { src: "/images/events/company.webp", alt: "Waiter in black holding a silver tray of sparkling wine" } },
      { title: "Family celebrations", eventType: "Intimate celebration", body: "Smaller gatherings, with the same care at every table.", image: { src: "/images/events/family.webp", alt: "Small table with a blue runner, white plates and a green hydrangea arrangement" } },
    ],
  },

  catering: {
    heading: {
      title: "Catering packages",
      intro: "Every package comes with rice, dessert, waiters, table styling and Tiffany chairs. Set your guest count to see the price.",
    },
  },

  menu: {
    heading: { title: "The menu", intro: "A selection from our 2026 catering menu." },
    // From the 2026 catering menu. TODO(owner): send the full dish list.
    courses: [
      { course: "To start", dishes: ["Bruschetta", "Beef and mushroom croquettes", "Vietnamese rolls"] },
      { course: "Soup", dishes: ["Cream of mushroom", "Chicken and corn", "Creamy potato"] },
      { course: "Mains", dishes: ["Beef kare-kare", "Honey-glazed pork", "Chicken à la king", "Baked salmon"] },
      { course: "Pasta", dishes: ["Truffle pasta with butter-seared salmon", "Filipino-style spaghetti"] },
      { course: "Dessert", dishes: ["Banoffee", "Mango tapioca", "Buko pandan", "Coffee jelly"] },
    ],
    // Stock photos (CC0). TODO(owner): replace with photos of Sanaya's own food.
    images: [
      { src: "/images/food/plate-salmon.webp", alt: "Salmon fillet on greens with a diced vegetable salsa" },
      { src: "/images/food/plate-beef.webp", alt: "Beef tenderloin in gravy with asparagus and baked tomato" },
      { src: "/images/food/plate-pasta.webp", alt: "Pesto farfalle with cherry tomatoes" },
      { src: "/images/food/dessert.webp", alt: "Small jars of cream dessert topped with strawberries" },
    ],
  },

  create: {
    heading: {
      title: "Plan it yourself, see the full price",
      intro: "Choose the food, hall, chairs, host and photographer. The room changes as you pick, and the total adds up as you go.",
    },
  },

  // Photos from Sanaya's own Facebook reels. TODO(owner): send the originals for sharper copies.
  venue: {
    heading: {
      title: "Sanaya Events Place, our own venue",
      intro: "A hall in Maitim 2nd East with draped ceilings and hanging wisteria, and a pool outside for the ceremony.",
    },
    photos: [
      { src: "/images/venue/hall.webp", alt: "Hall entrance with hanging greenery and lamps, a lit glass floor and a red carpet to the stage" },
      { src: "/images/venue/pool.webp", alt: "Glass-topped aisle built across the swimming pool, with white chairs on both sides" },
      { src: "/images/venue/cottages.webp", alt: "A-frame cottages under coconut palms during an outdoor ceremony" },
    ],
    facts: ["Up to 150 guests", "Fully air-conditioned", "6 hours of private use", "Parking for 30 cars", "Suppliers' lounge"],
    reel: "https://www.facebook.com/reel/1395873542680824/",
  },

  suppliers: {
    heading: { title: "Suppliers we work with", intro: "Add any of them to your event. We coordinate them for you." },
    note: "Crew meals for supplier teams are ₱200–220 per meal and quoted separately.",
  },

  bookingSteps: {
    heading: { title: "How booking works", intro: "" },
    items: [
      { title: "Inquire", body: "Send your date, guest count and event type. We reply with availability and a quote." },
      { title: "Visit & taste", body: "Tour the venue on an ocular visit and sample the menu at a food tasting." },
      { title: "Reserve", body: "Secure your date with a ₱20,000 reservation fee, then pay the balance in installments until one week before the event." },
      { title: "Celebrate", body: "We handle the setup, the kitchen and the timeline. You enjoy the day." },
    ],
  },

  inquiry: {
    heading: {
      title: "Check your date",
      intro: "Share a few details and we will reply with availability, a quote, and a schedule for your ocular visit and food tasting.",
    },
    budgetRanges: ["Below ₱100k", "₱100k – ₱200k", "₱200k – ₱350k", "₱350k and up", "Not sure yet"],
    contactMethods: ["Call", "Viber", "Messenger", "Email"],
  },

  // Answers come from the 2026 price sheets. TODO(owner): answer the empty ones; they stay hidden until then.
  faq: {
    heading: { title: "Common questions", intro: "" },
    items: [
      {
        q: "How many guests fit in the venue?",
        a: "The fully air-conditioned venue fits up to 150 guests. The all-in Garnet package is priced for 70, 100 or 150 guests, with ₱1,400 for each additional guest.",
      },
      { q: "Can we hold the ceremony and reception in one place?", a: "" },
      {
        q: "What is included in your packages?",
        a: "Opal is the venue on its own: up to 6 hours of private use, stage, ceiling treatment, basic backdrop, tables and chairs. Garnet is all-in: the venue plus catering with styling, photo and video, hair and makeup, coordination, emcee, cake, florists and a hotel stay. Open a package on the Create your event page for the full list.",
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
    heading: { title: "Find us in Tagaytay", intro: "" },
    // TODO(owner): confirm landmarks and typical travel times.
    directions: [
      "Located at 582 Maitim 2nd East, Tagaytay City.",
      "From Manila, take SLEX or CAVITEX–CALAX toward Tagaytay, then follow your map app to the pin.",
    ],
  },

  footer: {
    ctaTitle: "Let’s plan your event.",
  },
};
