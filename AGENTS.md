# Working notes: Sanaya Events Place

**Claude Code owns this whole repo** (decided by the owner, 2026-12-17). The earlier Claude/Codex split is retired;
Codex finished its inquiries & bookings work and handed off. Any other agent: ask the owner before editing.

Stack: Next.js 16 App Router (read `node_modules/next/dist/docs/` before using an API you are unsure of;
`cookies()`, `headers()` and page `params`/`searchParams` are async), React 19, Tailwind v4 (tokens in
`app/globals.css`: `moss`, `moss-deep`, `night`, `sage`, `cream`, `linen`, `terracotta`, `gold`, `ink`, `muted`),
Zod 4, lucide-react icons, motion. Run `npm run typecheck` and `npm test` before saying you are done.

## Design

- Fonts: **Bodoni Moda** (headings, `font-serif`) + **Hanken Grotesk** (body, `font-sans`), set in `app/layout.tsx`.
  Avoid AI-default looks: no Inter/Fraunces/Playfair, no coloured accent word in every headline.
- Landing page order follows how clients decide: hero → why → events → spaces → menu → packages → suppliers → gallery → inquire (with booking steps) → FAQ → map.
- Admin: dark sidebar on desktop, top bar + bottom tab bar on phones. Shared pieces in `components/admin/ui.tsx`
  (`card`, `PageHeader`, `Avatar`, `DateTile`, `EmptyState`, `pill`). Status colours in `components/admin-inquiries/status-badge.tsx`.
- Check admin and site at 360, 390, 768, 1024 and 1440: no sideways scroll, tap targets ≥ 44px.

## Contracts

- `lib/auth.ts`: demo login. `requireAdmin()` at the top of **every** admin page and admin server action.
  Demo credentials: `admin@sanaya.ph` / `sanaya2026`.
- `lib/store.ts`: JSON-file persistence in `.data/` (gitignored: it holds inquiry PII). Not durable on Vercel.
  A **booking** is an inquiry with status `booked`.
- `content/site.ts` (shape in `lib/content-schema.ts`): all landing-page copy and photos, edited in code.
- `lib/offers.ts`: venue packages, catering and partner suppliers (Memoir Studio, Two in a Cup) with prices from the
  owner's 2026 price sheets, plus the pricing rules. The cart (`components/cart/`, saved in localStorage) sends only ids
  and tiers; `submitInquiry` re-prices with `resolveCart` and stores `selections` + `estimate` on the inquiry.
  Tested by `tests/offers.test.ts`. Keep it import-free.
- Kiosk (`/customize`, `components/sections/event-builder.tsx`): start screen (`components/kiosk/kiosk-choices.tsx`, also at the top
  of Packages), then `?view=wedding` (7 steps) or `?view=all` (every option), over the same cart. A tile opens its details first;
  "Add to my event" is in that sheet. `components/kiosk/scene.tsx` draws the room from the picked offer ids: a new style or chair in
  `offers.ts` needs a drawing there. Style, chairs and motif are priced `{ type: "quote" }` (`TODO(owner)`). Event type, date and
  step are kept in localStorage (`sanaya:builder:v1`); "Send" prefills the inquiry form, which is also on this page.
- Pure helpers in `components/admin-inquiries/inquiry-utils.ts` are tested by `tests/inquiries.test.ts`
  (`node --experimental-strip-types --test`), so keep them free of `@/` imports and Next APIs.

## Next phase: booking system & inbound (demo mode first)

Build the admin booking system (calendar, date holds, reservation fee / payment tracking) and inbound
(new-inquiry notifications) in **demo mode first**: sample data, simulated notifications and payments, clearly
labelled as demo, no real money or outbound messages until the owner approves going live.

## Open items (owner)

- Real venue photos (all current photos are Unsplash placeholders), space capacities, remaining FAQ answers
  (search `TODO(owner)` in `content/site.ts`).
- Confirm partner suppliers may be listed with their prices.
- `public/images/hero-sanaya-concept-v1.png` is AI-generated; not used, since an AI image could mislead clients about the real venue.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
