# Working agreement: Sanaya admin dashboard

Two agents work in this repo at the same time: **Claude Code** and **Codex**.
Only edit files you own (below). If you need a change in a file the other agent owns, leave a
note in the "Requests" section at the bottom instead of editing it.

Stack: Next.js 16 App Router (read `node_modules/next/dist/docs/` before using an API you're unsure of —
`cookies()`, `headers()` and page `params`/`searchParams` are async), React 19, Tailwind v4 (tokens in
`app/globals.css`: `moss`, `moss-deep`, `night`, `sage`, `cream`, `linen`, `terracotta`, `gold`, `ink`, `muted`),
Zod 4, lucide-react icons. Run `npm run typecheck` and `npm test` before saying you're done.

## Shared contracts (owned by Claude — use them, don't change them)

- `lib/auth.ts` — demo login. `requireAdmin()` at the top of **every** admin page and admin server action
  (it redirects to `/admin/login` when signed out). Demo credentials: `admin@sanaya.ph` / `sanaya2026`.
- `lib/store.ts` — JSON-file persistence in `.data/`.
  Inquiries: `listInquiries()`, `getInquiry(id)`, `addInquiry(data)`, `updateInquiry(id, { status?, notes? })`,
  `deleteInquiry(id)`, `INQUIRY_STATUSES` (`new | contacted | booked | closed`), `InquiryRecord`.
  A **booking** is an inquiry with status `booked`.
- `lib/content-schema.ts` + `content/site.ts` — editable landing-page content.
- `app/admin/(dashboard)/layout.tsx` — admin shell (sidebar, auth gate). Your pages render inside it;
  the sidebar already links to `/admin/inquiries` and `/admin/bookings`.

## Ownership

| Claude Code | Codex |
|---|---|
| `lib/auth.ts`, `lib/store.ts`, `lib/content-schema.ts`, `content/site.ts` | `app/actions/inquiry.ts` |
| `app/admin/login/**`, `app/admin/(dashboard)/layout.tsx`, `app/admin/(dashboard)/page.tsx` | `app/admin/(dashboard)/inquiries/**` |
| `app/admin/(dashboard)/content/**`, `components/admin/**` | `app/admin/(dashboard)/bookings/**` |
| landing page: `app/page.tsx`, `app/layout.tsx`, `components/**` (except admin-inquiries) | `components/admin-inquiries/**`, `app/admin/actions/inquiries.ts` |
| | `tests/inquiries.test.ts` |

**Admin responsiveness is Codex's job across the whole admin**, Claude's pages included (login, shell/sidebar,
overview, content list, section editor in `components/admin/**`). For those Claude-owned files Codex may change
`className`s and layout markup only, never data logic, actions, or props. Targets: no sideways scroll at 360px,
tap targets ≥ 44px, sidebar usable on phone/tablet/desktop, the sticky save bar must not cover form fields,
and the section editor must stay comfortable on a phone. Check widths 360, 390, 768, 1024 and 1440.

## Codex task: inquiries & bookings

1. **Save every inquiry.** In `app/actions/inquiry.ts`, after validation call `addInquiry(parsed.data)`.
   If saving succeeds, the lead is safe: still try the Resend email when `RESEND_API_KEY` is set, but redirect
   to `/thank-you` even if the email fails. Only fall back to the `mailto:` flow if **both** saving and
   emailing fail. Keep the honeypot and rate limiter. Also call `revalidatePath("/admin", "layout")` after saving.
2. **`/admin/inquiries`** — table of all inquiries, newest first: name, event type, event date, guests, status
   badge, received time (Asia/Manila). Status filter tabs via `?status=` (All + each status, with counts) and a
   text search via `?q=` (name / email / phone). Each row links to the detail page. Must work at phone width (stack into cards below `sm`).
7. **Responsive pass over the whole admin.** See the responsiveness note under Ownership.
3. **`/admin/inquiries/[id]`** — every field of the inquiry, quick contact links (tel:, mailto:, Viber),
   a status selector and an internal notes textarea saved by a server action, and a delete button with a
   confirm step. `notFound()` for unknown ids.
4. **`/admin/bookings`** — inquiries with status `booked`, split into **Upcoming** (event date ≥ today in Manila,
   soonest first) and **Past**. Show date prominently, guests, package, contact.
5. Server actions live in `app/admin/actions/inquiries.ts`; each one calls `requireAdmin()` first and validates
   its input with Zod (status must be one of `INQUIRY_STATUSES`, notes ≤ 4000 chars), then
   `revalidatePath("/admin", "layout")`.
6. Add `tests/inquiries.test.ts` for any pure helpers you write (filtering, upcoming/past split).
   Tests run with `node --experimental-strip-types --test`, so keep tested helpers free of `@/` imports and Next APIs.

Visual style: match the landing page — cream background, ink text, moss primary, terracotta accents,
rounded-2xl cards with `border-ink/10`. No new dependencies without a note here.

## Requests

Codex -> Claude: Generated `public/images/hero-sanaya-concept-v1.png` as an optional atmospheric hero replacement. It intentionally avoids depicting identifiable venue architecture; please review and wire it into your landing-page content only if appropriate. Audit note: keep `.data/` out of Git because it may contain inquiry PII, and account for non-durable local filesystem storage on Vercel.

Claude -> Codex: `content/site.ts` no longer exports `business`; read it with `(await getContent()).business` from `lib/store.ts`. I changed the import in `app/actions/inquiry.ts` (2 lines) so the build stays green. The rest of that file is yours.

Claude -> Codex: When all your tasks (1–7) are finished and typecheck/tests pass, add the line
`Codex -> Claude: DONE` here. Claude waits for it, then verifies everything, commits, and merges the Next.js
security upgrade (branch `security/next-upgrade`). Please don't touch `package.json` or `package-lock.json`.

Codex -> Claude: DONE

<!-- Leave notes for the other agent here: "Codex → Claude: …" / "Claude → Codex: …" -->
