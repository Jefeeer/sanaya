# Working notes: Sanaya Catering

The brand is **Sanaya Catering**; the venue, Sanaya Events Place, is a section inside it (owner, 2026-12-23).

**Claude Code owns this whole repo** (decided by the owner, 2026-12-17). The earlier Claude/Codex split is retired;
Codex finished its inquiries & bookings work and handed off. Any other agent: ask the owner before editing.

Stack: Next.js 16 App Router (read `node_modules/next/dist/docs/` before using an API you are unsure of;
`cookies()`, `headers()` and page `params`/`searchParams` are async), React 19, Tailwind v4 (tokens in
`app/globals.css`: `leaf`, `leaf-deep`, `night`, `paper`, `mist`, `marigold`, `ink`, `muted`),
Zod 4, lucide-react icons, motion. Run `npm run typecheck` and `npm test` before saying you are done.

## Design

- Fonts: **Reem Kufi** (headings, `font-display`) + **Albert Sans** (body, `font-sans`), set in `app/layout.tsx`. The owner rejected
  thin wedding serifs, big hero type and saturated colour. Keep grounds quiet (`paper`, `mist`), `leaf` for every action, `marigold` only as
  a small accent, and let the food photos be the colour.
- Landing page (redone 2026-12-24 to look like an established caterer; the owner's reference is maviscatering.com): photos do the talking, near-square
  corners (`--radius-*`), 1320px wide, plain section titles that name the content. The drawn room and banana-leaf table (`leaf-table.tsx`) belong to the kiosk.
- Hero (owner, 2026-12-28): one photo covering the whole first screen, a small headline and two buttons. No big type, no extra text.
- Landing order: hero → events → menu → packages (guest slider) → venue → kiosk teaser → suppliers → how booking works → inquire → FAQ → map.
  Unanswered FAQs (empty `a`) stay hidden.
- Admin: dark sidebar on desktop, top bar + bottom tab bar on phones. Shared pieces in `components/admin/ui.tsx`
  (`card`, `PageHeader`, `Avatar`, `DateTile`, `EmptyState`, `pill`). Status colours in `components/admin-inquiries/status-badge.tsx`.
- Check admin and site at 360, 390, 768, 1024 and 1440: no sideways scroll, tap targets ≥ 44px.

## Contracts

- `lib/auth.ts`: one admin account. `requireAdmin()` at the top of **every** admin page and admin server action.
  On Vercel the password is `ADMIN_PASSWORD` and the cookie key `ADMIN_SESSION_SECRET`; without both nobody can sign in. Locally: `admin@sanaya.ph` / `sanaya2026`.
- `lib/store.ts`: inquiries in Supabase once `SUPABASE_URL` and `SUPABASE_SECRET_KEY` are set (table in `supabase/migrations`; the owner supplies the project).
  Without them it is demo mode: sample data and JSON files in `.data/` (gitignored: it holds inquiry PII). On Vercel an inquiry that cannot be saved falls back to a prefilled email, never a false thank-you.
  A **booking** is an inquiry with status `booked`.
- `content/site.ts` (shape in `lib/content-schema.ts`): all landing-page copy and photos, edited in code.
- `lib/offers.ts`: venue packages, catering and partner suppliers (Memoir Studio, Two in a Cup) with prices from the
  owner's 2026 price sheets, plus the pricing rules. The cart (`components/cart/`, saved in localStorage) sends only ids
  and tiers; `submitInquiry` re-prices with `resolveCart` and stores `selections` + `estimate` on the inquiry.
  Tested by `tests/offers.test.ts`. Keep it import-free.
- Kiosk (`/customize`, `components/kiosk/kiosk.tsx`): idle screen, then `?at=start|sets|food|venue|style|chairs|host|photo|drinks|crew|review|send`
  over the shared cart. Tiles add directly or open `offer-sheet.tsx` (details, video, previous/next). `scene.tsx` draws the room from the picked
  offer ids: a new style or chair in `offers.ts` needs a drawing there. Event type and date are in localStorage (`sanaya:builder:v1`).
- Venue tablet: open `/customize?kiosk=1` once. That tab then asks "Still there?" after 90 s, clears everything and returns to the idle screen
  (also from the thank-you page). `?kiosk=0` turns it off. Normal visitors never time out.
- Photos and videos on the site come from the owner's Drive folder "PORTFOLIO - SANAYA EVENTS PLACE" (December 2026): web-sized copies only, in `public/images` and
  `public/videos` (H.264, faststart, under about 12 MB). `tests/media.test.ts` fails if a referenced file is missing. `components/clip.tsx` loads a video only when pressed.
- Supplier photos and videos: set `image` and `video` on an offer (Facebook reel, YouTube link or a local mp4). Categories with `sample: true` are placeholders, labelled
  as samples and priced `{ type: "quote" }`; a test stops invented prices. Ready-made events are `SETS` in `offers.ts`.
- Phone speed: client components import `EVENT_TYPES` and `manilaToday` from `lib/inquiry-basics.ts`, never `lib/validators.ts` (it ships Zod; `tests/client-bundle.test.ts`).
  Landing sections below the first screens use `content-visibility` (`globals.css`), so jump to them with a real `#hash` link, never `scrollIntoView` or `next/link`.
- Pure helpers in `components/admin-inquiries/inquiry-utils.ts` are tested by `tests/inquiries.test.ts`
  (`node --experimental-strip-types --test`), so keep them free of `@/` imports and Next APIs.

## Next phase: booking system & inbound (demo mode first)

Build the admin booking system (calendar, date holds, reservation fee / payment tracking) and inbound
(new-inquiry notifications) in **demo mode first**: sample data, simulated notifications and payments, clearly
labelled as demo, no real money or outbound messages until the owner approves going live.

## Open items (owner)

- Rates for the hosts (Emzie Madrigal, Gee Santos, Nick Jagger), makeup (Ervin Braga, KM Modern Beauty) and cakes; the baker's name. Coordination and lights are still samples.
- Memoir Studio prices: the August 2026 brochure in Drive lists lower prices than `lib/offers.ts`. Which are current?
- Garnet: the updated flyer and brochure say 1 room, so the site does too (it said a couple room and a deluxe room). Amethyst: the brochure adds 1 soup, the flyer does not.
- Parking: 30 cars in most places, 50 on one brochure page. The site says 30.
- Permission from the people shown in photos and videos, and for the music in the film.
- Sharper food photos (the four on the landing page are from the brochure and a reel), and top-down plates for the kiosk (`penne`, `chicken`, `beef` and the others in `public/images/food` are
  still Unsplash stock). A Sanaya Catering logo file, remaining FAQ answers (`TODO(owner)`).
- Which phone and email are right: Facebook's intro differs from the price sheets.
- Confirm partner suppliers may be listed with their prices.
- `public/images/hero-sanaya-concept-v1.png` is AI-generated; not used, since an AI image could mislead clients about the real venue.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
