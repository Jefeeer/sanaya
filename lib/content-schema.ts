import { z } from "zod";
import { EVENT_TYPES } from "./validators";

/** Shape of the landing-page content in content/site.ts. */

const imageSrc = z.string().trim().startsWith("/images/", "Put the photo in public/images");

const text = (max = 200) => z.string().trim().min(1, "Required").max(max);
const optionalText = (max = 200) => z.string().trim().max(max);
const url = z.string().trim().min(1, "Required").max(400);

export const photoSchema = z.object({ src: imageSrc, alt: text(240) });

export const headingSchema = z.object({
  title: text(160),
  intro: optionalText(400),
});

export const businessSchema = z.object({
  name: text(80),
  /** The venue is a part of Sanaya Catering and keeps its own name on maps and Facebook. */
  venueName: text(80),
  tagline: text(160),
  description: text(400),
  address: z.object({
    street: text(120),
    city: text(80),
    region: text(80),
    postalCode: text(12),
    country: text(4),
    full: text(240),
  }),
  geo: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }),
  phoneDisplay: text(30),
  phoneHref: url,
  viberHref: url,
  /** Second number, shown in the footer. */
  phoneAlt: z.object({ display: text(30), href: url }).nullable(),
  email: z.email().max(160),
  facebook: url,
  messenger: url,
  instagram: url,
  instagramHandle: text(60),
  mapsUrl: url,
  directionsUrl: url,
  listedOn: optionalText(80),
  replyPromise: optionalText(60),
});

export const contentSchema = z.object({
  business: businessSchema,
  nav: z.array(z.object({ label: text(30), href: text(60) })).max(10),
  hero: z.object({
    title: text(80),
    subtitle: text(300),
    image: photoSchema,
    facts: z.array(z.object({ value: text(40), label: text(60) })).length(3),
  }),
  occasions: z.object({
    heading: headingSchema,
    items: z.array(z.object({ title: text(40), eventType: z.enum(EVENT_TYPES), body: text(160), image: photoSchema })).length(4),
  }),
  catering: z.object({ heading: headingSchema }),
  /** Dishes from the menu. Prices and inclusions live in lib/offers.ts. */
  menu: z.object({
    heading: headingSchema,
    courses: z.array(z.object({ course: text(40), dishes: z.array(text(80)).min(1).max(8) })).max(8),
    images: z.array(photoSchema).length(4),
  }),
  /** Teaser that opens the kiosk at /customize. */
  create: z.object({ heading: headingSchema }),
  venue: z.object({
    heading: headingSchema,
    /** The first one is the large one. */
    photos: z.array(photoSchema).length(3),
    facts: z.array(text(60)).max(8),
    reel: url,
  }),
  suppliers: z.object({ heading: headingSchema, note: optionalText(240) }),
  bookingSteps: z.object({
    heading: headingSchema,
    items: z.array(z.object({ title: text(40), body: text(240) })).min(1).max(6),
  }),
  inquiry: z.object({
    heading: headingSchema,
    budgetRanges: z.array(text(40)).max(8),
    contactMethods: z.array(text(20)).max(6),
  }),
  faq: z.object({
    heading: headingSchema,
    items: z.array(z.object({ q: text(200), a: optionalText(1200) })).max(30),
  }),
  location: z.object({
    heading: headingSchema,
    directions: z.array(text(300)).max(6),
  }),
  footer: z.object({
    ctaTitle: text(120),
  }),
});

export type SiteContent = z.infer<typeof contentSchema>;
export type SectionKey = keyof SiteContent;
export type Photo = z.infer<typeof photoSchema>;
export type Heading = z.infer<typeof headingSchema>;
