import { z } from "zod";
import { EVENT_TYPES } from "./validators";

/**
 * Shape of the landing-page content in content/site.ts.
 * Titles accept *asterisks* around words to render them in the accent italic.
 */

// next/image only serves local files and the hosts allowed in next.config.ts.
const imageSrc = z
  .string()
  .trim()
  .refine((s) => s.startsWith("/") || s.startsWith("https://images.unsplash.com/"), "Use /images/… or an images.unsplash.com URL");

const text = (max = 200) => z.string().trim().min(1, "Required").max(max);
const optionalText = (max = 200) => z.string().trim().max(max);
const url = z.string().trim().min(1, "Required").max(400);

export const photoSchema = z.object({ src: imageSrc, alt: text(240) });

export const headingSchema = z.object({
  eyebrow: text(60),
  title: text(160),
  intro: optionalText(400),
});

export const businessSchema = z.object({
  name: text(80),
  shortName: text(40),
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
    eyebrow: text(60),
    title: text(160),
    subtitle: text(400),
    image: photoSchema,
    trust: z.array(text(30)).max(6),
  }),
  eventTypes: z.object({
    heading: headingSchema,
    items: z
      .array(
        z.object({
          label: text(60),
          promise: text(200),
          image: photoSchema,
          inquiryType: z.enum(EVENT_TYPES),
        }),
      )
      .max(8),
  }),
  spaces: z.object({
    heading: headingSchema,
    items: z
      .array(
        z.object({
          name: text(60),
          setting: z.enum(["Indoor", "Outdoor", "Indoor & outdoor"]).nullable(),
          capacity: optionalText(60),
          description: text(400),
          features: z.array(text(60)).max(10),
          image: photoSchema,
        }),
      )
      .min(1)
      .max(8),
  }),
  menuStory: z.object({
    heading: headingSchema,
    body: z.array(text(600)).max(4),
    sampleMenu: z.array(z.object({ course: text(40), detail: text(80) })).max(8),
    images: z.array(photoSchema).length(4, "Exactly 4 photos"),
  }),
  /** Prices and inclusions live in lib/offers.ts (shared with the cart and the server). */
  packages: z.object({
    heading: headingSchema,
    cateringHeading: headingSchema,
    paymentTerms: z.array(text(160)).max(4),
    note: optionalText(240),
  }),
  suppliers: z.object({
    heading: headingSchema,
    note: optionalText(240),
  }),
  /** Options and prices: lib/offers.ts. */
  builder: z.object({ heading: headingSchema }),
  whySanaya: z.object({
    heading: headingSchema,
    items: z
      .array(
        z.object({
          title: text(60),
          body: text(240),
          icon: z.enum(["utensils", "mountain", "map", "heart", "car", "zap"]),
        }),
      )
      .max(8),
  }),
  gallery: z.object({
    heading: headingSchema,
    items: z
      .array(
        photoSchema.extend({
          category: z.enum(["Weddings", "Debuts", "Corporate", "Venue", "Food"]),
          tall: z.boolean(),
        }),
      )
      .max(40),
  }),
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
    fallbackAnswer: text(240),
    items: z.array(z.object({ q: text(200), a: optionalText(1200) })).max(30),
  }),
  location: z.object({
    heading: headingSchema,
    directions: z.array(text(300)).max(6),
  }),
  footer: z.object({
    ctaTitle: text(120),
    ctaButton: text(40),
    image: photoSchema,
  }),
});

export type SiteContent = z.infer<typeof contentSchema>;
export type SectionKey = keyof SiteContent;
export type Photo = z.infer<typeof photoSchema>;
export type Heading = z.infer<typeof headingSchema>;
export type GalleryCategory = SiteContent["gallery"]["items"][number]["category"];
