import { z } from "zod";
import { EVENT_TYPES } from "./validators";

/**
 * Shape of everything editable on the landing page. The admin editor renders its forms
 * straight from these schemas, and every save is validated against them.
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
  marquee: z.array(text(40)).min(1).max(16),
  eventTypes: z.object({
    heading: headingSchema,
    items: z
      .array(
        z.object({
          label: text(60),
          promise: text(200),
          image: photoSchema,
          inquiryType: z.enum(EVENT_TYPES),
          packageId: optionalText(40),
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
  packages: z.object({
    heading: headingSchema,
    items: z
      .array(
        z.object({
          id: text(40).regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and dashes"),
          name: text(40),
          forWho: text(120),
          startingPrice: z.number().int().positive().nullable(),
          pax: z.number().int().positive().nullable(),
          inclusions: z.array(text(80)).max(12),
          featured: z.boolean(),
        }),
      )
      .max(6),
    note: optionalText(240),
  }),
  whySanaya: z.object({
    heading: headingSchema,
    image: photoSchema,
    quote: optionalText(160),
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
  }),
});

export type SiteContent = z.infer<typeof contentSchema>;
export type SectionKey = keyof SiteContent;
export type Photo = z.infer<typeof photoSchema>;
export type Heading = z.infer<typeof headingSchema>;
export type GalleryCategory = SiteContent["gallery"]["items"][number]["category"];

/** Admin-facing names and order of the editable sections. */
export const sections: { key: SectionKey; label: string; hint: string }[] = [
  { key: "business", label: "Business & contact", hint: "Name, address, phone, social links" },
  { key: "nav", label: "Navigation", hint: "Header and footer menu links" },
  { key: "hero", label: "Hero", hint: "Top banner, headline and photo" },
  { key: "marquee", label: "Marquee", hint: "Scrolling list of occasions" },
  { key: "eventTypes", label: "Event types", hint: "Celebrations you host" },
  { key: "spaces", label: "Spaces", hint: "Venue areas, capacity, features" },
  { key: "menuStory", label: "Menu", hint: "Story, sample menu and food photos" },
  { key: "packages", label: "Packages", hint: "Names, prices and inclusions" },
  { key: "whySanaya", label: "Why Sanaya", hint: "Reasons to choose the venue" },
  { key: "gallery", label: "Gallery", hint: "Photos and categories" },
  { key: "bookingSteps", label: "Booking steps", hint: "How booking works" },
  { key: "inquiry", label: "Inquiry form", hint: "Heading, budget ranges, contact options" },
  { key: "faq", label: "FAQ", hint: "Questions and answers" },
  { key: "location", label: "Location", hint: "Directions copy" },
  { key: "footer", label: "Footer", hint: "Closing call to action" },
];
