"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Armchair, Camera, Check, ChevronLeft, ClipboardCheck, Landmark, PartyPopper, Pencil, Sparkles, UtensilsCrossed } from "lucide-react";
import { CATEGORIES, RESERVATION_FEE, peso, type CategoryId, type Offer } from "@/lib/offers";
import { EVENT_TYPES } from "@/lib/validators";
import type { SiteContent } from "@/lib/content-schema";
import { useCart } from "../cart/cart-context";
import { prefillInquiry } from "../prefill";
import { useToday } from "../use-today";
import { SectionHeading } from "../ui";

const STEPS: { id: string; label: string; title: string; Icon: typeof Sparkles; cats: CategoryId[] }[] = [
  { id: "basics", label: "Event", title: "Tell us about your event", Icon: Sparkles, cats: [] },
  { id: "venue", label: "Venue", title: "Choose your venue and its style", Icon: Landmark, cats: ["venue", "style"] },
  { id: "setup", label: "Setup", title: "Pick your chairs and colours", Icon: Armchair, cats: ["chairs", "motif"] },
  { id: "food", label: "Food & drinks", title: "Choose your food and drinks", Icon: UtensilsCrossed, cats: ["catering", "coffee", "bar"] },
  { id: "suppliers", label: "Suppliers", title: "Add photo and video", Icon: Camera, cats: ["photo"] },
  { id: "extras", label: "Extras", title: "Add the extras", Icon: PartyPopper, cats: ["photoAddOns"] },
  { id: "review", label: "Review", title: "Review your event", Icon: ClipboardCheck, cats: [] },
];
const LAST = STEPS.length - 1;
/** Garnet already covers these, so picks here are upgrades. */
const GARNET_COVERS = new Set<CategoryId>(["catering", "photo", "coffee", "bar"]);
const KEY = "sanaya:builder:v1";

type Plan = { step: number; eventType: string; date: string };

const byId = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!;

function priceLabel(o: Offer) {
  const p = o.price;
  if (p.type === "fixed") return peso(p.amount);
  if (p.type === "perGuest") return `${peso(p.amount)} / guest`;
  if (p.type === "tiers") return `from ${peso(p.tiers[0].amount)}`;
  return p.note;
}

/** Kiosk-style planner: one step per screen, big tiles, live total. Every pick goes into the same cart as "Add to my event". */
export function EventBuilder({ section }: { section: SiteContent["builder"] }) {
  const cart = useCart();
  const today = useToday();
  const top = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLOListElement>(null);
  const [plan, setPlan] = useState<Plan>({ step: 0, eventType: "", date: "" });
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
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const picks = (cats: CategoryId[]) => cart.items.filter((i) => cats.includes(i.category)).length;
  const done = (i: number) => (i === 0 ? Boolean(plan.eventType && plan.date && cart.guests) : picks(STEPS[i].cats) > 0);
  const step = STEPS[plan.step];

  return (
    <section id="builder" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20 sm:px-8 lg:py-28">
      <SectionHeading align="center" heading={section.heading} />

      <div ref={top} className="mt-12 scroll-mt-20 overflow-clip rounded-3xl border border-ink/10 bg-white/60 shadow-[0_40px_100px_-60px_rgba(34,38,31,.6)]">
        {/* Step chips */}
        <ol ref={chips} className="relative flex gap-1.5 overflow-x-auto border-b border-ink/10 bg-cream/80 p-2 [scrollbar-width:none]" aria-label="Steps">
          {STEPS.map((s, i) => {
            const current = i === plan.step;
            return (
              <li key={s.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={current ? "step" : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-full px-3.5 text-sm transition ${current ? "bg-moss text-cream" : "text-ink/75 hover:bg-ink/5"}`}
                >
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

        <div className="p-5 sm:p-8">
          <p className="text-xs text-muted">
            Step {plan.step + 1} of {STEPS.length}
          </p>
          <h3 className="mt-1 flex items-center gap-3 font-serif text-3xl font-light">
            <step.Icon className="size-6 text-terracotta" aria-hidden />
            {step.title}
          </h3>

          {step.id === "basics" && <Basics plan={plan} setPlan={setPlan} today={today} />}

          {step.cats.length > 0 && (
            <div className="mt-8 space-y-10">
              {cart.has("garnet") && step.cats.some((c) => GARNET_COVERS.has(c)) && (
                <p className="rounded-xl bg-gold/10 p-3.5 text-sm leading-relaxed text-ink/80">
                  Your Garnet package already includes catering, photo &amp; video and a coffee or mobile bar. Pick something here only if you want an
                  upgrade, and we will adjust your quote.
                </p>
              )}
              {step.cats.map((id) => (
                <CategoryTiles key={id} id={id} />
              ))}
            </div>
          )}

          {step.id === "review" && <Review plan={plan} go={go} />}
        </div>

        {/* Kiosk bar: back, live total, next. Sits above the phone quick-actions bar. */}
        <div className="sticky bottom-[5.25rem] z-10 flex items-center gap-3 border-t border-ink/10 bg-cream/95 px-4 py-3 backdrop-blur sm:px-6 lg:bottom-0">
          <button
            type="button"
            onClick={() => go(plan.step - 1)}
            disabled={plan.step === 0}
            className="grid size-12 shrink-0 place-items-center rounded-full border border-ink/15 transition hover:bg-ink/5 disabled:opacity-35"
            aria-label="Back"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button type="button" onClick={() => cart.setOpen(true)} className="min-w-0 flex-1 text-left">
            <span className="block truncate text-xs text-muted">Estimate · {cart.items.length} selected</span>
            <span className="block truncate font-serif text-xl tabular-nums sm:text-2xl" aria-live="polite">
              {peso(cart.total)}
            </span>
          </button>
          {plan.step < LAST ? (
            <button
              type="button"
              onClick={() => go(plan.step + 1)}
              className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-moss px-6 text-sm font-medium text-cream transition hover:bg-moss-deep"
            >
              {step.cats.length && !picks(step.cats) ? "Skip" : "Next"}
              <ArrowRight className="size-4" aria-hidden />
            </button>
          ) : (
            <SendButton plan={plan} />
          )}
        </div>
      </div>
    </section>
  );
}

function Basics({ plan, setPlan, today }: { plan: Plan; setPlan: React.Dispatch<React.SetStateAction<Plan>>; today?: string }) {
  const cart = useCart();
  return (
    <div className="mt-8 space-y-8">
      <fieldset>
        <legend className="text-sm font-medium">What are you celebrating?</legend>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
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
  return (
    <fieldset>
      <legend className="flex flex-wrap items-baseline gap-x-2 text-lg">
        {category.title}
        <span className="text-xs text-muted">
          {category.provider} · {category.pick === "one" ? "pick one" : "pick as many as you like"}
        </span>
      </legend>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {category.offers.map((o) => {
          const on = cart.has(o.id);
          return (
            <Tile key={o.id} selected={on} onClick={() => (on ? cart.remove(o.id) : cart.add(o.id))} label={o.name}>
              {o.swatch && (
                <span className="mb-3 flex h-9 overflow-hidden rounded-lg ring-1 ring-ink/10" aria-hidden>
                  {o.swatch.map((c) => (
                    <span key={c} className="flex-1" style={{ background: c }} />
                  ))}
                </span>
              )}
              <span className={`block ${small ? "text-[0.95rem]" : "font-serif text-xl"}`}>{o.name}</span>
              {o.tagline && <span className={`mt-1 block text-sm leading-snug ${on ? "text-cream/75" : "text-muted"}`}>{o.tagline}</span>}
              <span className={`mt-2 block text-sm tabular-nums ${on ? "text-cream" : "text-terracotta-deep"}`}>{priceLabel(o)}</span>
            </Tile>
          );
        })}
      </div>
    </fieldset>
  );
}

function Tile({ selected, onClick, label, children }: { selected: boolean; onClick: () => void; label?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      onClick={onClick}
      className={`relative min-h-16 w-full rounded-2xl border p-4 pr-11 text-left transition active:scale-[.98] ${
        selected ? "border-moss bg-moss text-cream shadow-lg" : "border-ink/10 bg-white hover:border-ink/35"
      }`}
    >
      <span
        aria-hidden
        className={`absolute right-3.5 top-3.5 grid size-6 place-items-center rounded-full ${selected ? "bg-cream text-moss" : "border border-ink/20"}`}
      >
        {selected && <Check className="size-3.5" />}
      </span>
      {children}
    </button>
  );
}

function Review({ plan, go }: { plan: Plan; go: (step: number) => void }) {
  const cart = useCart();
  const date = plan.date ? new Date(`${plan.date}T00:00:00`).toLocaleDateString("en-PH", { weekday: "short", month: "long", day: "numeric", year: "numeric" }) : "";
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem]">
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
      <aside className="self-start rounded-2xl bg-moss p-5 text-cream lg:sticky lg:top-28">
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
