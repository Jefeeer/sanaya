"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, ChevronLeft, Minus, Pencil, Plus, X } from "lucide-react";
import { CATEGORIES, RESERVATION_FEE, peso, priceLabel, priceLine, suggestTier, type Category, type CategoryId, type Offer } from "@/lib/offers";
import { EVENT_TYPES } from "@/lib/validators";
import { useCart } from "../cart/cart-context";
import { TierPicker } from "../cart/offer-card";
import { ChairPicture, Scene } from "../kiosk/scene";
import { prefillInquiry } from "../prefill";
import { useToday } from "../use-today";

const STEPS: { id: string; label: string; title: string; cats: CategoryId[] }[] = [
  { id: "basics", label: "Event", title: "Tell us about your event", cats: [] },
  { id: "venue", label: "Venue", title: "Choose your venue and its style", cats: ["venue", "style"] },
  { id: "setup", label: "Setup", title: "Pick your chairs and colours", cats: ["chairs", "motif"] },
  { id: "food", label: "Food & drinks", title: "Choose your food and drinks", cats: ["catering", "coffee", "bar"] },
  { id: "suppliers", label: "Suppliers", title: "Add photo and video", cats: ["photo"] },
  { id: "extras", label: "Extras", title: "Add the extras", cats: ["photoAddOns"] },
  { id: "review", label: "Review", title: "Review your event", cats: [] },
];
const LAST = STEPS.length - 1;
/** Garnet already covers these, so picks here are upgrades. */
const GARNET_COVERS = new Set<CategoryId>(["catering", "photo", "coffee", "bar"]);
const KEY = "sanaya:builder:v1";

type Plan = { step: number; eventType: string; date: string };

const byId = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!;

/**
 * The kiosk on /customize: big tiles, a live picture of the room and a live total, over the same cart as "Add to my event".
 * "wedding" goes one step at a time; "all" lists every option on one page.
 */
export function EventBuilder({ view }: { view: "wedding" | "all" }) {
  const cart = useCart();
  const today = useToday();
  const top = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLOListElement>(null);
  const [plan, setPlan] = useState<Plan>({ step: 0, eventType: "Wedding", date: "" });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Plan> | null;
      if (saved)
        setPlan({
          step: Number.isInteger(saved.step) ? Math.min(Math.max(saved.step!, 0), LAST) : 0,
          eventType: EVENT_TYPES.includes(saved.eventType as (typeof EVENT_TYPES)[number]) ? saved.eventType! : "",
          date: typeof saved.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(saved.date) ? saved.date : "",
        });
    } catch {
      // Corrupt or blocked storage: start fresh.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(plan));
    } catch {
      // Private mode: the builder still works for this visit.
    }
  }, [plan, loaded]);

  // Tells the corner cart bar to step aside while this section, with its own total bar, is on screen.
  useEffect(() => {
    const el = top.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) document.documentElement.dataset.builder = "in";
      else delete document.documentElement.dataset.builder;
    });
    io.observe(el);
    return () => {
      io.disconnect();
      delete document.documentElement.dataset.builder;
    };
  }, []);

  // On phones the step chips scroll sideways: keep the current one centred (scrollLeft only, so the page never jumps).
  useEffect(() => {
    const list = chips.current;
    const chip = list?.querySelector<HTMLElement>('[aria-current="step"]');
    if (list && chip) list.scrollTo({ left: chip.offsetLeft - (list.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
  }, [plan.step]);

  const go = (step: number) => {
    setPlan((p) => ({ ...p, step }));
    // Keep the new step in view when the visitor had scrolled down through a long one.
    const el = top.current;
    if (el && el.getBoundingClientRect().top < parseFloat(getComputedStyle(el).scrollMarginTop)) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const picks = (cats: CategoryId[]) => cart.items.filter((i) => cats.includes(i.category)).length;
  const done = (i: number) => (i === 0 ? Boolean(plan.eventType && plan.date && cart.guests) : picks(STEPS[i].cats) > 0);
  const step = STEPS[plan.step];

  const all = view === "all";
  const chip = (current: boolean) =>
    `flex min-h-11 items-center gap-2 rounded-full px-3.5 text-sm transition ${current ? "bg-moss text-cream" : "text-ink/75 hover:bg-ink/5"}`;

  return (
    <section id="builder" className="lg:flex lg:items-start" aria-labelledby="builder-title">
      {/* The room, always in view: pinned under the header on phones, a full-height panel on desktop. */}
      <aside className="sticky top-16 z-20 bg-night text-cream lg:top-[72px] lg:flex lg:h-[calc(100dvh-72px)] lg:w-[44%] lg:shrink-0 lg:flex-col">
        <Scene
          ids={cart.items.map((i) => i.id)}
          label="Illustration of your event room with your picks"
          className="h-[min(50vw,34dvh)] w-full lg:h-auto lg:min-h-0 lg:flex-1"
        />
        <EventSoFar plan={plan} />
      </aside>

      <div ref={top} className="min-w-0 flex-1 scroll-mt-[min(50vw,34dvh)] lg:scroll-mt-0">
        <h1 id="builder-title" className="sr-only">
          {all ? "All packages and suppliers" : "Customize your event"}
        </h1>
        <div className="flex items-center justify-between gap-3 px-5 pt-3 text-sm sm:px-8">
          <Link href="/customize" className="inline-flex min-h-11 items-center gap-1.5 text-muted hover:text-ink">
            <ChevronLeft className="size-4" aria-hidden /> Start screen
          </Link>
          <Link
            href={all ? "/customize?view=wedding" : "/customize?view=all"}
            className="inline-flex min-h-11 items-center text-terracotta-deep underline underline-offset-4"
          >
            {all ? "Go step by step" : "View all packages"}
          </Link>
        </div>

        <ol ref={chips} className="relative flex gap-1.5 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:px-7 lg:flex-wrap" aria-label={all ? "Jump to" : "Steps"}>
          {all
            ? STEPS.slice(1, LAST).map((s) => (
                <li key={s.id} className="shrink-0">
                  <a href={`#all-${s.id}`} className={`${chip(false)} border border-ink/15`}>
                    {s.label}
                  </a>
                </li>
              ))
            : STEPS.map((s, i) => {
                const current = i === plan.step;
                return (
                  <li key={s.id} className="shrink-0">
                    <button type="button" onClick={() => go(i)} aria-current={current ? "step" : undefined} className={chip(current)}>
                      <span
                        className={`grid size-6 place-items-center rounded-full text-[0.7rem] ${
                          current ? "bg-cream text-moss" : done(i) ? "bg-moss/15 text-moss" : "border border-ink/20"
                        }`}
                      >
                        {done(i) && !current ? <Check className="size-3.5" aria-label="done" /> : i + 1}
                      </span>
                      {s.label}
                    </button>
                  </li>
                );
              })}
        </ol>

        <div className="px-5 pb-12 pt-5 sm:px-8 lg:min-h-[calc(100dvh-16rem)]">
          {all ? (
            <div className="space-y-16">
              {STEPS.slice(1, LAST).map((s) => (
                <section key={s.id} id={`all-${s.id}`} className="scroll-mt-[min(50vw,34dvh)] lg:scroll-mt-4">
                  <h2 className="font-serif text-4xl font-light">{s.label}</h2>
                  <StepCategories cats={s.cats} />
                </section>
              ))}
            </div>
          ) : (
            <>
              <h2 className="font-serif text-4xl font-light sm:text-5xl">{step.title}</h2>
              {step.id === "basics" && <Basics plan={plan} setPlan={setPlan} today={today} />}
              {step.cats.length > 0 && <StepCategories cats={step.cats} />}
              {step.id === "review" && <Review plan={plan} go={go} />}
            </>
          )}
        </div>

        <p className="px-5 pb-5 text-xs text-muted sm:px-8 lg:hidden">The room is an illustration only. The actual set-up is agreed in your quote.</p>

        {/* Kiosk bar: back, live total, next. */}
        <div className="sticky bottom-0 z-10 flex items-center gap-3 border-t border-ink/10 bg-cream px-4 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-8">
          {!all && (
            <button
              type="button"
              onClick={() => go(plan.step - 1)}
              disabled={plan.step === 0}
              className="grid size-12 shrink-0 place-items-center rounded-full border border-ink/15 transition hover:bg-ink/5 disabled:opacity-35"
              aria-label="Back"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
          )}
          <button type="button" onClick={() => cart.setOpen(true)} className="min-w-0 flex-1 text-left">
            <span className="block truncate text-xs text-muted">Estimate · {cart.items.length} selected</span>
            <span className="block truncate font-serif text-xl tabular-nums sm:text-2xl" aria-live="polite">
              {peso(cart.total)}
            </span>
          </button>
          {all || plan.step === LAST ? (
            <SendButton plan={plan} />
          ) : (
            <button
              type="button"
              onClick={() => go(plan.step + 1)}
              className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-moss px-6 text-sm font-medium text-cream transition hover:bg-moss-deep"
            >
              {step.cats.length && !picks(step.cats) ? "Skip" : "Next"}
              <ArrowRight className="size-4" aria-hidden />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

const longDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-PH", { weekday: "short", month: "long", day: "numeric", year: "numeric" });

/** Desktop caption under the room: the picks so far. */
function EventSoFar({ plan }: { plan: Plan }) {
  const cart = useCart();
  const facts = [plan.date && longDate(plan.date), cart.guests && `${cart.guests} guests`].filter(Boolean).join(" · ");
  return (
    <div className="hidden px-8 py-6 lg:block">
      <p className="font-serif text-3xl font-light">{plan.eventType || "Your event"}</p>
      {facts && <p className="mt-1 text-sm text-cream/70">{facts}</p>}
      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-cream/85">
        {cart.items.length ? cart.items.map((i) => i.name).join(", ") : "Choose a venue package to turn the lights on."}
      </p>
      <p className="mt-3 text-xs text-cream/60">Illustration only. The actual set-up is agreed in your quote.</p>
    </div>
  );
}

function StepCategories({ cats }: { cats: CategoryId[] }) {
  const cart = useCart();
  return (
    <div className="mt-7 space-y-10">
      {cart.has("garnet") && cats.some((c) => GARNET_COVERS.has(c)) && (
        <p className="rounded-xl bg-gold/10 p-3.5 text-sm leading-relaxed text-ink/80">
          Your Garnet package already includes catering, photo &amp; video and a coffee or mobile bar. Pick something here only if you want an upgrade, and we
          will adjust your quote.
        </p>
      )}
      {cats.map((id) => (
        <CategoryTiles key={id} id={id} />
      ))}
    </div>
  );
}

function Basics({ plan, setPlan, today }: { plan: Plan; setPlan: React.Dispatch<React.SetStateAction<Plan>>; today?: string }) {
  const cart = useCart();
  return (
    <div className="mt-8 space-y-8">
      <fieldset>
        <legend className="text-sm font-medium">What are you celebrating?</legend>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {EVENT_TYPES.map((t) => (
            <Tile key={t} selected={plan.eventType === t} onClick={() => setPlan((p) => ({ ...p, eventType: p.eventType === t ? "" : t }))}>
              <span className="text-[0.95rem]">{t}</span>
            </Tile>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block text-sm font-medium" htmlFor="b-date">
          Preferred date
          <input
            id="b-date"
            type="date"
            min={today}
            value={plan.date}
            onChange={(e) => setPlan((p) => ({ ...p, date: e.target.value }))}
            className="mt-3 h-12 w-full rounded-xl border border-ink/15 bg-white px-3.5 font-normal outline-none focus:border-terracotta focus:ring-4 focus:ring-terracotta/10"
          />
        </label>
        <div>
          <label className="block text-sm font-medium" htmlFor="b-guests">
            Number of guests
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              id="b-guests"
              type="number"
              inputMode="numeric"
              min={1}
              max={5000}
              placeholder="150"
              value={cart.guests ?? ""}
              onChange={(e) => cart.setGuests(e.target.value ? Number(e.target.value) : null)}
              className="h-12 w-28 rounded-xl border border-ink/15 bg-white px-3.5 tabular-nums outline-none focus:border-terracotta focus:ring-4 focus:ring-terracotta/10"
            />
            {[50, 100, 150, 200].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={cart.guests === n}
                onClick={() => cart.setGuests(n)}
                className={`h-12 min-w-14 rounded-xl border px-3 text-sm tabular-nums transition ${
                  cart.guests === n ? "border-moss bg-moss text-cream" : "border-ink/15 bg-white hover:border-ink/40"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">Used to price catering and size each package.</p>
        </div>
      </div>
    </div>
  );
}

function CategoryTiles({ id }: { id: CategoryId }) {
  const cart = useCart();
  const category = byId(id);
  const small = category.offers.every((o) => !o.tagline);
  // Which offer's details are open. Clicking a tile opens them so the client can check what's included before adding.
  const [detail, setDetail] = useState<Offer | null>(null);
  return (
    <fieldset>
      <legend className="flex flex-wrap items-baseline gap-x-2 text-lg">
        {category.title}
        <span className="text-xs text-muted">
          {category.provider} · {category.pick === "one" ? "pick one" : "pick as many as you like"}
        </span>
      </legend>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2 2xl:grid-cols-3">
        {category.offers.map((o) => {
          const on = cart.has(o.id);
          return (
            <Tile key={o.id} selected={on} onClick={() => setDetail(o)} opensDetails>
              {id === "style" && (
                <Scene
                  ids={["opal", o.id, ...cart.items.filter((i) => i.category === "motif").map((i) => i.id)]}
                  className="mb-3 aspect-[2/1] w-full rounded-xl"
                />
              )}
              {id === "chairs" && <ChairPicture id={o.id} className="mb-3 h-32 w-full rounded-xl" />}
              {id === "motif" && o.swatch && (
                <span className="mb-3 flex h-16 overflow-hidden rounded-lg ring-1 ring-ink/10" aria-hidden>
                  {o.swatch.map((c) => (
                    <span key={c} className="flex-1" style={{ background: c }} />
                  ))}
                </span>
              )}
              <span className={`block ${small ? "text-[0.95rem]" : "font-serif text-xl"}`}>{o.name}</span>
              {o.tagline && <span className={`mt-1 block text-sm leading-snug ${on ? "text-cream/75" : "text-muted"}`}>{o.tagline}</span>}
              <span className={`mt-2 block text-sm tabular-nums ${on ? "text-cream" : "text-terracotta-deep"}`}>{priceLabel(o)}</span>
              <span className="mt-1.5 block text-sm underline underline-offset-4">{on ? "Added, view details" : "View details"}</span>
            </Tile>
          );
        })}
      </div>
      {detail && <OfferSheet offer={detail} category={category} onClose={() => setDetail(null)} />}
    </fieldset>
  );
}

function Tile({ selected, onClick, opensDetails, children }: { selected: boolean; onClick: () => void; opensDetails?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      {...(opensDetails ? { "aria-haspopup": "dialog" as const } : { "aria-pressed": selected })}
      onClick={onClick}
      className={`relative min-h-16 w-full rounded-2xl border p-4 text-left transition active:scale-[.98] ${
        selected ? "border-moss bg-moss text-cream shadow-lg" : "border-ink/10 bg-white hover:border-ink/35"
      }`}
    >
      {selected && (
        <span aria-hidden className="absolute right-3 top-3 z-[1] grid size-7 place-items-center rounded-full bg-cream text-moss shadow">
          <Check className="size-4" />
        </span>
      )}
      {children}
    </button>
  );
}

/** Details sheet for one offer: price, highlights and everything included. "Add" from here puts it in the cart. */
function OfferSheet({ offer, category, onClose }: { offer: Offer; category: Category; onClose: () => void }) {
  const cart = useCart();
  const ref = useRef<HTMLDialogElement>(null);
  const added = cart.has(offer.id);
  const p = offer.price;
  const [picked, setPicked] = useState<number>();
  const tier = p.type === "tiers" ? (cart.qtyOf(offer.id) ?? picked ?? suggestTier(p, cart.guests)) : undefined;
  const priced = priceLine(offer, tier, cart.guests);
  const others = cart.items.filter((i) => i.id !== offer.id);
  const replaces = category.pick === "one" ? others.find((i) => i.category === category.id) : undefined;
  const pickTier = (qty: number) => {
    setPicked(qty);
    if (added) cart.setQty(offer.id, qty);
  };
  // Closing the dialog itself (not just unmounting it) returns focus to the tile.
  const close = () => ref.current?.close();

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  const toggle = () => {
    if (added) cart.remove(offer.id);
    else cart.add(offer.id, picked); // only a tier the client chose; otherwise it follows the guest count
    close();
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={`offer-${offer.id}-title`}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[92dvh] w-full max-w-none rounded-t-3xl bg-cream p-0 text-ink shadow-2xl backdrop:bg-night/60 motion-safe:open:animate-[sheet-in_.32s_var(--ease-soft)] sm:inset-0 sm:m-auto sm:h-fit sm:max-h-[88dvh] sm:w-[min(600px,94vw)] sm:rounded-3xl"
    >
      <div className="flex max-h-[inherit] flex-col">
        <header className="flex items-start justify-between gap-3 border-b border-ink/10 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-sm text-muted">
              {category.title} · {category.provider}
            </p>
            <h2 id={`offer-${offer.id}-title`} className="mt-0.5 font-serif text-2xl font-light sm:text-3xl">
              {offer.name}
            </h2>
            {offer.tagline && <p className="mt-1 text-sm text-muted">{offer.tagline}</p>}
          </div>
          <button type="button" onClick={close} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-ink/5" aria-label="Close details">
            <X className="size-5" aria-hidden />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
          {category.id !== "photoAddOns" && (
            <Scene
              ids={[...others.filter((i) => i !== replaces).map((i) => i.id), offer.id]}
              label={`Illustration of your room with ${offer.name}`}
              className="mb-5 aspect-[2/1] w-full rounded-2xl"
            />
          )}

          <p className={`font-serif tabular-nums text-terracotta-deep ${p.type === "quote" ? "text-2xl" : "text-3xl"}`}>
            {p.type === "tiers" ? peso(priced.amount) : priceLabel(offer)}
          </p>
          {p.type === "perGuest" && (
            <p className="mt-1 text-sm text-muted">
              {cart.guests ? `${peso(priced.amount)} for ${cart.guests} guests` : "Add your guest count to see the total."}
            </p>
          )}
          {p.type === "tiers" && tier !== undefined && (
            <>
              {priced.detail.includes("+") && <p className="mt-1 text-sm text-muted">{priced.detail}</p>}
              <TierPicker offer={offer} value={tier} onChange={pickTier} />
            </>
          )}

          {offer.highlights.length > 0 && (
            <ul className="mt-5 space-y-2.5 text-sm">
              {offer.highlights.map((h) => (
                <li key={h} className="flex gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden />
                  {h}
                </li>
              ))}
            </ul>
          )}

          {offer.includes.length > 0 && (
            <details open className="group mt-5 rounded-xl bg-linen/60 text-sm">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-4 py-2.5 [&::-webkit-details-marker]:hidden">
                Everything included
                <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <div className="space-y-4 px-4 pb-4">
                {offer.includes.map((g, i) => (
                  <div key={i}>
                    {g.title && <p className="text-xs uppercase tracking-wider text-muted">{g.title}</p>}
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 marker:text-ink/30">
                      {g.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </details>
          )}

          {offer.highlights.length === 0 && offer.includes.length === 0 && (
            <p className="mt-4 rounded-xl bg-linen/60 p-4 text-sm leading-relaxed text-muted">
              Add this to your event and Sanaya will confirm the details and price in your written quote.
            </p>
          )}

          {replaces && !added && <p className="mt-5 text-sm">Adding this replaces {replaces.name} in your event.</p>}
        </div>

        <footer className="flex items-center gap-3 border-t border-ink/10 bg-cream px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
          <button type="button" onClick={close} className="min-h-12 rounded-full border border-ink/15 px-5 text-sm transition hover:bg-ink/5">
            Keep looking
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-pressed={added}
            className={`inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition ${
              added ? "bg-ink text-cream hover:bg-ink/90" : "bg-terracotta text-white hover:bg-terracotta-deep"
            }`}
          >
            {added ? (
              <>
                <Minus className="size-4" aria-hidden /> Remove from my event
              </>
            ) : (
              <>
                <Plus className="size-4" aria-hidden /> Add to my event
              </>
            )}
          </button>
        </footer>
      </div>
    </dialog>
  );
}

function Review({ plan, go }: { plan: Plan; go: (step: number) => void }) {
  const cart = useCart();
  const date = plan.date ? longDate(plan.date) : "";
  return (
    <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        <ReviewGroup title="Event" onEdit={() => go(0)}>
          <li>{plan.eventType || <span className="text-muted">Event type not chosen</span>}</li>
          <li>{date || <span className="text-muted">No date yet</span>}</li>
          <li>{cart.guests ? `${cart.guests} guests` : <span className="text-muted">Guest count not set</span>}</li>
        </ReviewGroup>
        {STEPS.slice(1, LAST).map((s, i) => {
          const items = cart.items.filter((it) => s.cats.includes(it.category));
          return (
            <ReviewGroup key={s.id} title={s.label} onEdit={() => go(i + 1)}>
              {items.length ? (
                items.map((it) => (
                  <li key={it.id} className="flex justify-between gap-3">
                    <span className="min-w-0">
                      {it.name}
                      {it.detail && <span className="block text-xs text-muted">{it.detail}</span>}
                    </span>
                    <span className="shrink-0 tabular-nums">{it.amount ? peso(it.amount) : ""}</span>
                  </li>
                ))
              ) : (
                <li className="text-muted">Nothing picked</li>
              )}
            </ReviewGroup>
          );
        })}
      </div>
      <aside className="self-start rounded-2xl bg-moss p-5 text-cream xl:sticky xl:top-28">
        <p className="text-sm text-cream/70">Estimated total</p>
        <p className="mt-1 font-serif text-4xl tabular-nums">{peso(cart.total)}</p>
        <p className="mt-3 text-xs leading-relaxed text-cream/70">
          An estimate only. Sanaya confirms prices and availability for your date in a written quote. A {peso(RESERVATION_FEE)} reservation fee secures
          your date.
        </p>
        <button type="button" onClick={() => cart.setOpen(true)} className="mt-4 min-h-11 text-sm underline underline-offset-4">
          Adjust cups, guests or tiers
        </button>
      </aside>
    </div>
  );
}

function ReviewGroup({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-ink/10 bg-white p-4" aria-label={title}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-wider text-muted">{title}</p>
        <button type="button" onClick={onEdit} className="-my-2 -mr-2 inline-flex min-h-11 items-center gap-1.5 px-2 text-sm text-terracotta-deep">
          <Pencil className="size-3.5" aria-hidden /> Change<span className="sr-only"> {title}</span>
        </button>
      </div>
      <ul className="mt-2 space-y-2 text-sm">{children}</ul>
    </section>
  );
}

function SendButton({ plan }: { plan: Plan }) {
  const cart = useCart();
  return (
    <button
      type="button"
      onClick={() => prefillInquiry({ eventType: plan.eventType, date: plan.date, guests: cart.guests ? String(cart.guests) : "" })}
      className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-terracotta px-6 text-sm font-medium text-white transition hover:bg-terracotta-deep"
    >
      Send<span className="hidden sm:inline"> to Sanaya</span> <ArrowRight className="size-4" aria-hidden />
    </button>
  );
}
