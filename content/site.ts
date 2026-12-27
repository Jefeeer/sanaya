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
    image: { src: "/images/events/hall-set.webp", alt: "Sanaya's hall set for a reception: round tables, gold chairs and a hanging flower ceiling" },
    // The lowest catering price is added in front of these by the hero.
    facts: [
      { value: "Styling included", label: "tables, flowers and backdrop" },
      { value: "7 to 10 waiters", label: "depending on the package" },
      { value: "Our own venue", label: "air-conditioned, up to 150 guests" },
    ],
  },

  // Photos from the owner's Drive portfolio (December 2026).
  occasions: {
    heading: { title: "Events we cater", intro: "" },
    items: [
      { title: "Weddings", eventType: "Wedding", body: "Buffet for your guests, plated service for the VIP table.", image: { src: "/images/events/ceremony.webp", alt: "Garden ceremony at Sanaya with a white flower aisle leading to a peach draped backdrop" } },
      { title: "Debuts and birthdays", eventType: "Debut / Birthday", body: "Stage backdrop, cake table and a styled hall.", image: { src: "/images/events/debut-stage.webp", alt: "Sanaya's hall in pink light, with a lit dance floor in front of the stage" } },
      { title: "Company events", eventType: "Corporate / Team event", body: "Year-end parties, launches and team dinners.", image: { src: "/images/events/company-table.webp", alt: "Long table with flowers and gold plates near the lit stage in Sanaya's hall" } },
      { title: "Family celebrations", eventType: "Intimate celebration", body: "Smaller gatherings, with the same care at every table.", image: { src: "/images/events/flowers-table.webp", alt: "Table with folded blue napkins and pink and blue roses" } },
    ],
  },

  catering: {
    heading: {
      title: "Catering packages",
      intro: "Every package comes with rice, dessert, waiters, table styling and Tiffany chairs. Set your guest count to see the price.",
    },
  },

  menu: {
    heading: { title: "The menu", intro: "Pick your dishes from the full 2026 menu. How many you choose depends on the package." },
    // From the 2026 catering flyer. TODO(owner): the brochure also lists five "CW" chicken flavours; confirm what they are.
    courses: [
      { course: "Appetizers", dishes: ["Tomato and cheese roll", "Classic bruschetta", "Fried spinach ravioli with marinara", "Deviled eggs", "Classic French toast", "Beef and mushroom croquettes", "Beef and cheese lumpia", "Vietnamese roll"] },
      { course: "Soup", dishes: ["Egg drop soup", "Chicken and corn soup", "Creamy potato soup", "Cream of mushroom soup"] },
      { course: "Salads", dishes: ["Panzanella", "High-protein cucumber salad", "Green salad with mustard vinaigrette", "Caesar salad"] },
      { course: "Pasta", dishes: ["Garlic butter shrimp pasta", "Fettuccine Alfredo", "French onion pasta", "Sausage pasta", "Authentic French carbonara", "Truffle pasta with butter-seared salmon", "Creamy tuna pesto", "Tuna pesto", "Creamy spicy shrimp", "Filipino-style spaghetti", "Filipino-style carbonara"] },
      { course: "Chicken", dishes: ["Chicken fillet in mango sauce", "Honey garlic chicken fillet", "Chicken à la king", "Chicken Aguinaldo", "Chicken teriyaki", "Pepper cream chicken fillet", "Chicken with cream of mushroom", "Chicken salpicao", "Sweet and sour chicken fillet", "Orange glazed chicken", "Crispy honey garlic chicken fillet", "Classic fried chicken"] },
      { course: "Beef", dishes: ["Manila red wine beef stew", "Beef kare-kare", "Roast beef with mushroom and herbs", "Black pepper beef broccoli", "Beef salpicao", "Beef mechado"] },
      { course: "Pork", dishes: ["Honey-glazed pork", "Lemon ginger pork", "Roast pork in special sauce", "Pork hamonado", "Pork tonkatsu", "Sweet and sour pork", "Garlic and peanut pork", "Pork salpicao", "Cheesy pork lumpiang shanghai", "Kare-kare with lechon kawali"] },
      { course: "Fish", dishes: ["Fish lumpiang shanghai", "Chinese-style sweet and sour fish fillet", "Rellenong bangus", "Spanish-style bangus", "Mixed seafood in Cajun or sweet sauce", "Fish fillet in mustard sauce", "Steamed fish", "Cheesy baked bangus", "Cheesy baked salmon"] },
      { course: "Dessert", dishes: ["Banoffee", "Mango tapioca", "Buko pandan salad", "Coffee jelly", "Macaroni salad"] },
    ],
    // Sanaya's own food, from the owner's catering reel and brochure.
    reel: { src: "/videos/catering.mp4", poster: { src: "/images/food/buffet-line.webp", alt: "Sanaya's buffet line of open chafing dishes under rattan lamps" }, label: "Watch the buffet" },
    images: [
      { src: "/images/food/chicken-tray.webp", alt: "Tray of glazed chicken with pineapple, peppers and lemon" },
      { src: "/images/food/truffle-pasta.webp", alt: "Plate of truffle pasta topped with basil" },
      { src: "/images/food/mushroom-cream.webp", alt: "Tray in mushroom cream sauce with fresh rosemary" },
    ],
  },

  create: {
    heading: {
      title: "Plan it yourself, see the full price",
      intro: "Choose the food, hall, chairs, host and photographer. The room changes as you pick, and the total adds up as you go.",
    },
  },

  // Photos and film from the owner's Drive portfolio (December 2026).
  venue: {
    heading: {
      title: "Sanaya Events Place, our own venue",
      intro: "An air-conditioned hall with a draped, flower-hung ceiling, a garden courtyard for the ceremony, and rooms for the night.",
    },
    photos: [
      { src: "/images/venue/flower-ceiling.webp", alt: "Hanging flower chandelier under a draped, starlit ceiling, with the stage behind" },
      { src: "/images/venue/garden-arch.webp", alt: "White and orange flower arch at the entrance to a garden ceremony" },
      { src: "/images/venue/hall-dusk.webp", alt: "The hall from outside at dusk, with lit steps and string lights" },
    ],
    facts: ["Up to 150 guests", "Fully air-conditioned, with a backup generator", "6 hours of private use", "Garden courtyard for the ceremony", "Parking for 30 cars", "Suppliers' lounge"],
    film: { src: "/videos/sanaya-film.mp4", poster: { src: "/images/venue/couple-steps.webp", alt: "Bride and groom on the flower-lined steps of the hall" }, label: "Watch the venue film, 1 minute" },
    rooms: {
      heading: { title: "Stay the night", intro: "Couple, deluxe and family rooms beside the pool, with a Smart TV, hot and cold showers and Wi-Fi. Ask us for room rates." },
      photos: [
        { src: "/images/venue/pool-cabins.webp", alt: "Swimming pool beside a row of thatched A-frame cabins", caption: "Pool and cabins" },
        { src: "/images/venue/room-cabin.webp", alt: "A-frame cabin room with a double bed, daybed and TV", caption: "A-frame cabin" },
        { src: "/images/venue/room-teal.webp", alt: "Room with a double bed, white panelled walls and teal beams", caption: "Room for two" },
        { src: "/images/venue/room-family.webp", alt: "Large wood-lined room with several double beds, a table and a sofa", caption: "Family room" },
      ],
    },
  },

  suppliers: {
    heading: { title: "Suppliers we work with", intro: "Add any of them to your event. We coordinate them for you." },
    cards: [
      { category: "photo", step: "photo", image: { src: "/images/suppliers/photo.webp", alt: "Bride and groom in Sanaya's hall, lit from behind" } },
      { category: "host", step: "host", names: "Emzie Madrigal, Gee Santos, Nick Jagger", image: { src: "/images/suppliers/host-gee.webp", alt: "Host Gee Santos smiling at a wedding reception" } },
      { category: "makeup", step: "crew", names: "Ervin Braga, KM Modern Beauty by Khai", image: { src: "/images/suppliers/makeup-ervin.webp", alt: "Bride with soft makeup and a lace veil" } },
      { category: "cake", step: "crew", image: { src: "/images/suppliers/cake-roses.webp", alt: "Two-tier white cake with roses down the side" } },
      { category: "lights", step: "crew", image: { src: "/images/suppliers/lights.webp", alt: "Couple dancing in front of warm stage beams" } },
    ],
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
      {
        q: "Can we hold the ceremony and reception in one place?",
        a: "Yes. The garden courtyard is set up for outdoor ceremonies and cocktails, and the reception follows in the air-conditioned hall. If you prefer a church wedding, there are several nearby; see the list beside the map.",
      },
      {
        q: "What is included in your packages?",
        a: "Opal is the venue on its own: up to 6 hours of private use, stage, ceiling treatment, basic backdrop, tables and chairs. Garnet is all-in: the venue plus catering with styling, photo and video, hair and makeup, coordination, emcee, cake, florists and a hotel stay. Open a package on the Create your event page for the full list.",
      },
      { q: "Can we bring an outside caterer or suppliers? Is there a corkage fee?", a: "" },
      { q: "What are the ingress, egress and event hours?", a: "Packages include up to 6 hours of private use of the venue. Message us for ingress and egress times on your date." },
      { q: "Is there parking for guests?", a: "Yes, there is parking for up to 30 cars, and a lounge for your suppliers." },
      {
        q: "Do you have a bridal room or accommodations?",
        a: "Yes, there are couple, deluxe and family rooms on site. The Garnet package includes one room, with use of the swimming pool, hot and cold shower, fresh towels, Wi-Fi and a Smart TV.",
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
    // From the owner's brochure.
    churches: [
      "Our Lady of Lourdes Parish",
      "Our Lady of Ephesus Chapel",
      "St. John Marie Vianney Parish Church",
      "Ina ng Laging Saklolo Parish",
      "St. Augustine Parish Church",
      "Iglesia ni Cristo, Lokal ng Tagaytay",
      "Our Lady of Manaoag Tagaytay",
      "San Antonio de Padua Church",
      "St. Mary Magdalene Parish Church",
      "Santuario di Padre Pio, Capuchins",
    ],
  },

  footer: {
    ctaTitle: "Let’s plan your event.",
  },
};
