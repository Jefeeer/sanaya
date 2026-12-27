"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Armchair, ArrowLeft, ArrowRight, Camera, Check, Coffee, House, Mic, Minus, Palette, Plus, Sparkles, Trash2, UtensilsCrossed, type LucideIcon } from "lucide-react";
import { CATEGORIES, GARNET_COVERS, RESERVATION_FEE, SETS, findOffer, peso, priceLabel, priceLine, resolveCart, type Category, type CategoryId } from "@/lib/offers";
import type { SiteContent } from "@/lib/content-schema";
import { EVENT_TYPES } from "@/lib/inquiry-basics";
import { useCart } from "../cart/cart-context";
import { LeafTable } from "../leaf-table";
import { Logo } from "../logo";
import { InquiryCard } from "../sections/inquiry-form";
import { useToday } from "../use-today";
import { OfferSheet } from "./offer-sheet";
import { Mains, OfferPicture } from "./pictures";
import { RoomLoop } from "./room-loop";
import { Scene } from "./scene";

const STEPS: { id: string; label: string; title: string; cats: CategoryId[]; Icon: LucideIcon }[] = [
  { id: "food", label: "Food", title: "What are we serving?", cats: ["catering"], Icon: UtensilsCrossed },
  { id: "venue", label: "Venue", title: "Where will it be?", cats: ["venue"], Icon: House },
  { id: "style", label: "Style", title: "How should the room look?", cats: ["style", "motif"], Icon: Palette },
  { id: "chairs", label: "Chairs", title: "Pick the chairs", cats: ["chairs"], Icon: Armchair },
  { id: "host", label: "Host", title: "Who holds the microphone?", cats: ["host"], Icon: Mic },
  { id: "photo", label: "Photo & video", title: "Who captures it?", cats: ["photo", "photoAddOns"], Icon: Camera },
  { id: "drinks", label: "Drinks", title: "Add a coffee or cocktail bar", cats: ["coffee", "bar"], Icon: Coffee },
  { id: "crew", label: "Crew", title: "The rest of your team", cats: ["makeup", "cake", "coordination", "lights"], Icon: Sparkles },
];
const SCREENS = ["idle", "start", "sets", ...STEPS.map((s) => s.id), "review", "send"];

const PLAN_KEY = "sanaya:builder:v1";
/** Set by opening /customize?kiosk=1 on the tablet at the venue; ?kiosk=0 turns it off. Lasts until the tab closes. */
export const KIOSK_KEY = "sanaya:kiosk";
const IDLE_MS = 90_000;
const WARN_SECONDS = 20;

type Plan = { eventType: string; date: string };
const EMPTY_PLAN: Plan = { eventType: "", date: "" };

const category = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!;
const longDate = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" });

/** Moves between screens with real history entries, so the browser's Back button works. */
const go = (at: string) => window.history.pushState(null, "", at === "idle" ? "/customize" : `/customize?at=${at}`);

/** /customize: an ordering kiosk. Idle screen first, then one step at a time over the shared cart. */
export function Kiosk({ inquiry, business }: { inquiry: SiteContent["inquiry"]; business: SiteContent["business"] }) {
  const params = useSearchParams();
  const at = SCREENS.includes(params.get("at") ?? "") ? params.get("at")! : "idle";
  const flag = params.get("kiosk");
  const [plan, setPlan] = useState<Plan>(EMPTY_PLAN);
  const [loaded, setLoaded] = useState(false);
  const [onSite, setOnSite] = useState(false);
  const cart = useCart();
  const { clear } = cart;

  useEffect(() => {
    try {
      if (flag === "1") sessionStorage.setItem(KIOSK_KEY, "1");
      if (flag === "0") sessionStorage.removeItem(KIOSK_KEY);
      setOnSite(sessionStorage.getItem(KIOSK_KEY) === "1");
      const saved = JSON.parse(localStorage.getItem(PLAN_KEY) ?? "null") as Partial<Plan> | null;
      setPlan({
        eventType: EVENT_TYPES.includes(saved?.eventType as (typeof EVENT_TYPES)[number]) ? saved!.eventType! : "",
        date: typeof saved?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(saved.date) ? saved.date : "",
      });
    } catch {
      // Corrupt or blocked storage: start fresh.
    }
    setLoaded(true);
  }, [flag]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
    } catch {
      // Private mode: still works for this visit.
    }
  }, [plan, loaded]);

  const startOver = useCallback(() => {
    // Close any open details or cart panel so the next guest starts on a clean screen.
    document.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach((d) => d.close());
    clear();
    setPlan(EMPTY_PLAN);
    go("idle");
  }, [clear]);

  // Start at 100 guests so prices are real totals, not "per guest". Not on every change: clearing the box must not refill it.
  const { ready, guests, setGuests } = cart;
  const ordering = at !== "idle";
  const defaulted = useRef(false);
  useEffect(() => {
    if (!ordering) defaulted.current = false;
    if (!ready || !ordering || defaulted.current) return;
    defaulted.current = true;
    if (guests === null) setGuests(100);
  }, [ready, ordering, guests, setGuests]);

  if (at === "idle") return <Idle onSite={onSite} />;
  return (
    <>
      <Shell at={at} plan={plan} onSite={onSite} startOver={startOver}>
        {at === "start" && <Start plan={plan} setPlan={setPlan} />}
        {at === "sets" && <Sets />}
        {STEPS.filter((s) => s.id === at).map((s) => (
          <Step key={s.id} cats={s.cats} />
        ))}
        {at === "review" && <Review plan={plan} />}
        {at === "send" && loaded && <InquiryCard section={inquiry} business={business} defaults={plan} />}
      </Shell>
      {onSite && <IdleGuard onTimeout={startOver} />}
    </>
  );
}

/* ---------- Idle screen ---------- */

function Idle({ onSite }: { onSite: boolean }) {
  const cart = useCart();
  return (
    <main id="main" className="relative flex min-h-dvh flex-col overflow-x-clip bg-mist text-ink">
      <div className="relative z-10 flex items-center justify-between px-5 pt-6 sm:px-10">
        <span className="flex rounded-2xl bg-paper px-5 py-4">
          <Logo className="text-[1.1rem] sm:text-[1.4rem]" preload />
        </span>
        {!onSite && (
          <Link href="/" className="relative z-20 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline">
            <ArrowLeft className="size-5" aria-hidden /> Main site
          </Link>
        )}
      </div>
      <div className="mx-auto grid w-full max-w-[1500px] flex-1 items-center gap-8 px-5 py-8 sm:px-10 landscape:lg:grid-cols-[1.1fr_1fr] landscape:lg:gap-14">
        <div>
          <h1 className="text-5xl sm:text-6xl">Create your event</h1>
          <p className="mt-5 max-w-lg text-xl leading-relaxed">Food, venue, chairs, host, photographer. Pick what you like and watch the total add up.</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            {/* The whole screen is the button: ::after covers it. A transform here would shrink that area back to the button. */}
            <button
              type="button"
              onClick={() => go("start")}
              className="inline-flex min-h-20 items-center gap-4 rounded-2xl bg-leaf px-10 font-display text-3xl font-semibold text-white transition-colors after:absolute after:inset-0 hover:bg-leaf-deep"
            >
              Touch to start <ArrowRight className="size-8 motion-safe:animate-[nudge_1.1s_ease-in-out_4_alternate]" aria-hidden />
            </button>
            {cart.items.length > 0 && (
              <button type="button" onClick={() => go("review")} className="relative z-10 min-h-16 rounded-2xl bg-ink px-7 text-left text-paper transition-colors hover:bg-leaf">
                <span className="block font-semibold">Continue your event</span>
                <span className="block text-sm tabular-nums text-paper/80">
                  {cart.items.length} picked, {peso(cart.total)}
                </span>
              </button>
            )}
          </div>
        </div>
        <div className="rounded-xl bg-ink p-3 sm:p-4">
          <RoomLoop />
        </div>
      </div>
      <LeafTable className="h-[clamp(110px,20vh,240px)]" />
    </main>
  );
}

/** On the venue tablet: nobody has touched it for a while, so ask, then reset for the next guest. */
function IdleGuard({ onTimeout }: { onTimeout: () => void }) {
  const [left, setLeft] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const warning = left !== null;

  useEffect(() => {
    if (warning) return;
    let timer = setTimeout(() => setLeft(WARN_SECONDS), IDLE_MS);
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setLeft(WARN_SECONDS), IDLE_MS);
    };
    const events = ["pointerdown", "pointermove", "keydown", "wheel", "touchmove"] as const;
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [warning]);

  useEffect(() => {
    if (left === null) return;
    if (left === 0) return onTimeout();
    dialog.current?.open || dialog.current?.showModal();
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left, onTimeout]);

  if (!warning) return null;
  return (
    <dialog ref={dialog} onClose={() => setLeft(null)} aria-labelledby="idle-title" className="m-auto w-[min(32rem,92vw)] rounded-3xl bg-paper p-8 text-center text-ink backdrop:bg-night/80">
      <h2 id="idle-title" className="text-4xl">Still there?</h2>
      <p className="mt-3 text-lg">
        Starting over in <span className="font-semibold tabular-nums">{left}</span> seconds.
      </p>
      <button type="button" onClick={() => dialog.current?.close()} className="mt-7 min-h-16 w-full rounded-xl bg-leaf text-lg font-semibold text-white hover:bg-leaf-deep">
        Yes, keep going
      </button>
    </dialog>
  );
}

/* ---------- Frame: step rail, content, order panel ---------- */

function Shell({ at, plan, onSite, startOver, children }: { at: string; plan: Plan; onSite: boolean; startOver: () => void; children: React.ReactNode }) {
  const cart = useCart();
  const scroller = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const first = useRef(true);
  const step = STEPS.find((s) => s.id === at);
  const title = step?.title ?? { start: "What are we celebrating?", sets: "How do you want to start?", review: "Here is your event", send: "Send it to Sanaya" }[at]!;
  const next = SCREENS[SCREENS.indexOf(at) + 1];
  const nextLabel = { sets: "Next", review: "Review", send: "Send" }[next] ?? "Next";
  const ordering = Boolean(step) || at === "review" || at === "send";

  // New screen: back to the top, keep the current step chip in view, and tell screen readers where we are.
  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
    const list = rail.current;
    const chip = list?.querySelector<HTMLElement>('[aria-current="step"]');
    if (list && chip) list.scrollTo({ left: chip.offsetLeft - (list.clientWidth - chip.offsetWidth) / 2, top: chip.offsetTop - list.clientHeight / 2 });
    if (first.current) first.current = false;
    else heading.current?.focus({ preventScroll: true });
  }, [at]);

  const nextButton = next && at !== "sets" && (
    <button
      type="button"
      onClick={() => go(next)}
      className="inline-flex min-h-14 shrink-0 items-center justify-center gap-2 rounded-xl bg-leaf px-6 text-lg font-semibold text-white transition-colors hover:bg-leaf-deep lg:w-full"
    >
      {nextLabel} <ArrowRight className="size-5" aria-hidden />
    </button>
  );

  return (
    <div className="flex h-dvh flex-col bg-paper text-ink">
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-ink/15 px-4 sm:px-6">
        {onSite ? (
          <Logo className="text-[1rem]" preload />
        ) : (
          <Link href="/" aria-label="Sanaya Catering, back to the main site" className="flex min-h-11 items-center">
            <Logo className="text-[1rem]" preload />
          </Link>
        )}
        <button type="button" onClick={startOver} className="min-h-11 rounded-lg px-3 font-semibold transition-colors hover:bg-mist">
          Start over
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {ordering && (
          <nav aria-label="Steps" className="shrink-0 bg-leaf text-paper">
            <ol ref={rail} className="relative flex gap-1 overflow-x-auto p-1.5 [scrollbar-width:none] lg:h-full lg:w-28 lg:flex-col lg:overflow-y-auto">
              {STEPS.map(({ id, label, Icon, cats }) => {
                const current = id === at;
                const picked = cart.items.some((i) => cats.includes(i.category));
                return (
                  <li key={id} className="shrink-0 lg:flex-1">
                    <button
                      type="button"
                      onClick={() => go(id)}
                      aria-current={current ? "step" : undefined}
                      className={`relative flex min-h-16 w-[5.5rem] flex-col items-center justify-center gap-1 rounded-xl px-1 text-sm leading-tight transition-colors lg:h-full lg:w-full ${
                        current ? "bg-marigold font-semibold text-ink" : "hover:bg-leaf-deep"
                      }`}
                    >
                      <Icon className="size-6" aria-hidden />
                      {label}
                      {picked && (
                        <span className={`absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full ${current ? "bg-ink text-paper" : "bg-paper text-leaf"}`}>
                          <Check className="size-3.5" aria-label="picked" />
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

        <main id="main" ref={scroller} className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain">
          {/* Phones and tablets: the room sits on top of the steps that change it */}
          {(at === "venue" || at === "style" || at === "chairs") && (
            <Scene ids={cart.items.map((i) => i.id)} label="Illustration of your event room" className="sticky top-0 z-10 h-[24dvh] w-full lg:hidden" />
          )}
          <div className={`mx-auto px-4 py-6 sm:px-8 sm:py-8 ${ordering ? "max-w-6xl" : "max-w-5xl lg:py-14"}`}>
            <h1 ref={heading} tabIndex={-1} className="text-title outline-none">
              {title}
            </h1>
            <div className="mt-6 sm:mt-8">{children}</div>
          </div>
        </main>

        {ordering && <OrderPanel plan={plan}>{nextButton}</OrderPanel>}
      </div>

      {/* Bottom bar: phones always; wide screens only before ordering starts */}
      <div className={`flex shrink-0 items-center gap-3 border-t border-ink/15 bg-paper px-4 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 ${ordering ? "lg:hidden" : "sm:px-8"}`}>
        <button type="button" onClick={() => window.history.back()} aria-label="Back" className="grid size-14 shrink-0 place-items-center rounded-xl border-2 border-ink/20 transition-colors hover:bg-mist">
          <ArrowLeft className="size-6" aria-hidden />
        </button>
        {ordering ? (
          <button type="button" onClick={() => cart.setOpen(true)} className="min-w-0 flex-1 text-left">
            <Total compact />
          </button>
        ) : (
          <span className="flex-1" />
        )}
        <span className="lg:[&>*]:w-auto">{nextButton}</span>
      </div>
    </div>
  );
}

function Total({ compact }: { compact?: boolean }) {
  const cart = useCart();
  return (
    <span className="block" aria-live="polite">
      <span className="block truncate text-sm text-muted">
        {compact ? `${cart.items.length} picked, tap to see` : "Estimated total"}
      </span>
      <span key={cart.total} className={`block origin-left font-display font-semibold tabular-nums motion-safe:animate-[pop_.4s_ease] ${compact ? "text-2xl" : "text-5xl"}`}>
        {peso(cart.total)}
      </span>
      {!compact && cart.toQuote > 0 && <span className="mt-1 block text-sm text-muted">Plus {cart.toQuote} to be priced in your quote</span>}
    </span>
  );
}

/** Wide screens: the room, the running order and the total, always in view. */
function OrderPanel({ plan, children }: { plan: Plan; children: React.ReactNode }) {
  const cart = useCart();
  const facts = [plan.eventType, plan.date && longDate(plan.date)].filter(Boolean).join(", ");
  return (
    <aside aria-label="Your event" className="hidden w-80 shrink-0 flex-col border-l border-ink/15 bg-mist lg:flex xl:w-[25rem]">
      <Scene ids={cart.items.map((i) => i.id)} label="Illustration of your event room. The actual set-up is agreed in your quote." className="aspect-[8/5] w-full shrink-0" />
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0">{facts || "Your event"}</p>
          <GuestStepper small />
        </div>
        {cart.items.length === 0 ? (
          <p className="mt-6 text-muted">Nothing here yet. Tap Add on anything you like. Choosing a venue turns the lights on.</p>
        ) : (
          <ul className="mt-3 divide-y divide-ink/15">
            {cart.items.map((i) => (
              <li key={i.id} className="flex items-center gap-2 py-1.5 motion-safe:animate-[scene-in_.35s_var(--ease-soft)]">
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block font-semibold">{i.name}</span>
                  {i.detail && <span className="block text-sm text-muted">{i.detail}</span>}
                </span>
                <span className="shrink-0 tabular-nums">{i.amount ? peso(i.amount) : ""}</span>
                <button type="button" onClick={() => cart.remove(i.id)} aria-label={`Remove ${i.name}`} className="-mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-leaf hover:text-white">
                  <Trash2 className="size-5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="shrink-0 space-y-4 border-t border-ink/15 p-5">
        <Total />
        {children}
      </div>
    </aside>
  );
}

function GuestStepper({ small }: { small?: boolean }) {
  const cart = useCart();
  const n = cart.guests ?? 0;
  const id = small ? "guests-small" : "guests";
  const button = `grid shrink-0 place-items-center rounded-xl bg-ink text-paper transition-colors hover:bg-leaf disabled:opacity-30 ${small ? "size-11" : "size-16"}`;
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button type="button" className={button} disabled={n <= 10} onClick={() => cart.setGuests(n - 10)} aria-label="10 fewer guests">
        <Minus className="size-5" aria-hidden />
      </button>
      <label htmlFor={id} className="sr-only">
        Number of guests
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={1}
        max={5000}
        value={cart.guests ?? ""}
        placeholder="0"
        onChange={(e) => cart.setGuests(e.target.value ? Number(e.target.value) : null)}
        className={`rounded-xl bg-transparent text-center font-display font-semibold tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none ${small ? "h-11 w-14 text-xl" : "h-16 w-32 text-5xl"}`}
      />
      <button type="button" className={button} onClick={() => cart.setGuests(n + 10)} aria-label="10 more guests">
        <Plus className="size-5" aria-hidden />
      </button>
    </div>
  );
}

/* ---------- Screens ---------- */

function Start({ plan, setPlan }: { plan: Plan; setPlan: React.Dispatch<React.SetStateAction<Plan>> }) {
  const cart = useCart();
  const today = useToday();
  return (
    <div className="space-y-10">
      <div role="group" aria-label="Event type" className="grid grid-cols-2 gap-3 md:grid-cols-6">
        {EVENT_TYPES.map((t) => {
          const on = plan.eventType === t;
          return (
            <button
              key={t}
              type="button"
              aria-pressed={on}
              onClick={() => setPlan((p) => ({ ...p, eventType: t }))}
              className={`min-h-24 rounded-2xl p-4 text-left font-display text-xl font-semibold leading-tight transition-colors last:col-span-2 sm:text-2xl md:col-span-2 md:min-h-32 md:last:col-span-3 md:nth-4:col-span-3 ${on ? "bg-leaf text-paper" : "bg-mist hover:bg-marigold/40"}`}
            >
              {t}
            </button>
          );
        })}
      </div>
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="mb-3 text-2xl">How many guests?</h2>
          <GuestStepper />
        </div>
        <div>
          <h2 className="mb-3 text-2xl">
            <label htmlFor="k-date">When? Skip this if you are not sure yet</label>
          </h2>
          <input
            id="k-date"
            type="date"
            min={today}
            value={plan.date}
            onChange={(e) => setPlan((p) => ({ ...p, date: e.target.value }))}
            className="h-16 w-full max-w-sm rounded-xl border-2 border-ink/55 bg-white px-4 text-xl"
          />
        </div>
      </div>
    </div>
  );
}

function Sets() {
  const cart = useCart();
  const covers: Record<string, React.ReactNode> = {
    "set-simple": <span className="leaf-table grid! h-40 place-items-center"><Mains id="spinel" className="h-20" /></span>,
    "set-full": <Scene ids={SETS[1].ids.concat("style-garden", "motif-blush")} className="h-40 w-full" />,
    "set-garnet": <Scene ids={["garnet", "style-classic", "motif-burgundy", "chairs-tiffany"]} className="h-40 w-full" />,
  };
  return (
    <>
      <button
        type="button"
        onClick={() => go("food")}
        className="flex min-h-28 w-full items-center justify-between gap-4 rounded-3xl bg-leaf p-6 text-left text-white transition-colors hover:bg-leaf-deep sm:p-8"
      >
        <span>
          <span className="block font-display text-3xl font-semibold sm:text-4xl">Build my own</span>
          <span className="mt-1 block text-lg">Go step by step and choose everything yourself.</span>
        </span>
        <ArrowRight className="size-10 shrink-0" aria-hidden />
      </button>
      <h2 className="mt-10 text-2xl">Or start from a ready-made event, then change anything</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {SETS.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => {
                cart.load(s.ids);
                go("review");
              }}
              className="flex h-full w-full flex-col overflow-hidden rounded-3xl bg-mist text-left outline-offset-4 transition-colors hover:bg-marigold/40"
            >
              <span aria-hidden className="block w-full">{covers[s.id]}</span>
              <span className="flex flex-1 flex-col p-5">
                <span className="font-display text-2xl font-semibold">{s.name}</span>
                <span className="mt-1 flex-1">{s.tagline}</span>
                <span className="mt-4 font-display text-3xl font-semibold tabular-nums">{peso(resolveCart(s.ids.map((id) => ({ id })), cart.guests).total)}</span>
                <span className="text-sm">{cart.guests ? `for ${cart.guests} guests` : "add your guest count for catering"}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {cart.items.length > 0 && <p className="mt-4 text-muted">Choosing a ready-made event replaces your {cart.items.length} current picks.</p>}
    </>
  );
}

function Step({ cats }: { cats: CategoryId[] }) {
  const cart = useCart();
  const covered = cart.has("garnet") && cats.some((c) => GARNET_COVERS.has(c));
  return (
    <div className="space-y-12">
      {covered && (
        <p className="rounded-xl bg-marigold/25 p-4 leading-relaxed">
          Garnet already includes this. Pick something here only if you want an upgrade, and we will adjust your quote.
        </p>
      )}
      {cats.map((id) => (
        <Tiles key={id} category={category(id)} titled={cats.length > 1} />
      ))}
    </div>
  );
}

function Tiles({ category: c, titled }: { category: Category; titled: boolean }) {
  const cart = useCart();
  const [open, setOpen] = useState<number | null>(null);
  const motif = cart.items.find((i) => i.category === "motif")?.id;
  const plain = c.id === "photoAddOns";
  const HeadingTag = titled ? "h3" : "h2";
  return (
    <section aria-label={c.title}>
      <div className="mb-4 flex flex-wrap items-baseline gap-x-3">
        {titled && <h2 className="text-3xl">{c.title}</h2>}
        <p className="text-muted">
          {c.provider}, {c.pick === "one" ? "pick one" : "pick as many as you like"}
          {c.sample && ". Samples for now, priced in your quote"}
        </p>
      </div>
      <ul className={`grid gap-3 sm:grid-cols-2 sm:gap-4 ${plain ? "2xl:grid-cols-3" : c.offers.length === 3 ? "xl:grid-cols-3" : ""}`}>
        {c.offers.map((o, i) => {
          const on = cart.has(o.id);
          const amount = priceLine(o, cart.qtyOf(o.id), cart.guests);
          const toggle = () => (on ? cart.remove(o.id) : cart.add(o.id));
          if (plain)
            return (
              <li key={o.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={toggle}
                  className={`flex min-h-16 w-full items-center gap-3 rounded-xl px-4 py-2 text-left transition-colors ${on ? "bg-leaf text-paper" : "bg-mist hover:bg-marigold/40"}`}
                >
                  {on ? <Check className="size-5 shrink-0" aria-hidden /> : <Plus className="size-5 shrink-0" aria-hidden />}
                  <span className="min-w-0 flex-1">{o.name}</span>
                  <span className="tabular-nums">{priceLabel(o)}</span>
                </button>
              </li>
            );
          return (
            <li key={o.id} className={`group relative flex flex-col overflow-hidden rounded-3xl transition-colors ${on ? "bg-leaf text-paper outline-4 outline-leaf" : "bg-mist"}`}>
              <OfferPicture offer={o} category={c.id} motif={motif} />
              <div className="flex flex-1 flex-col p-5">
                <HeadingTag className="text-2xl">
                  {/* The tile opens the details; Add sits above it */}
                  <button type="button" aria-haspopup="dialog" onClick={() => setOpen(i)} className="text-left after:absolute after:inset-0 after:content-['']">
                    {o.name}
                  </button>
                </HeadingTag>
                {o.tagline && <p className={`mt-1 leading-snug ${on ? "text-paper/85" : "text-muted"}`}>{o.tagline}</p>}
                <div className="mt-auto flex flex-col gap-4 pt-5">
                  <p className="min-w-0 leading-tight">
                    <span className={`block font-display font-semibold tabular-nums ${amount.amount ? "text-2xl" : "text-lg"}`}>{amount.amount ? peso(amount.amount) : priceLabel(o)}</span>
                    {amount.amount > 0 && amount.detail && <span className={`block text-sm ${on ? "text-paper/85" : "text-muted"}`}>{amount.detail}</span>}
                    <span aria-hidden className="mt-1 block text-sm font-semibold underline underline-offset-4">
                      {o.video ? "Watch and see details" : "See details"}
                    </span>
                  </p>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={toggle}
                    className={`relative z-10 inline-flex min-h-14 items-center justify-center gap-2 rounded-xl px-5 text-lg font-semibold transition-colors ${on ? "bg-paper text-leaf" : "bg-leaf text-white hover:bg-leaf-deep"}`}
                  >
                    {on ? <Check className="size-5" aria-hidden /> : <Plus className="size-5" aria-hidden />}
                    {on ? "Added" : "Add"}
                    <span className="sr-only">: {o.name}</span>
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {open !== null && <OfferSheet category={c} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}

function Review({ plan }: { plan: Plan }) {
  const cart = useCart();
  return (
    <>
      <button type="button" onClick={() => go("start")} className="flex min-h-16 w-full flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-2xl bg-mist px-5 py-3 text-left text-lg transition-colors hover:bg-marigold/40">
        <span className="font-display text-2xl font-semibold">{plan.eventType || "Choose your event type"}</span>
        <span>{[cart.guests && `${cart.guests} guests`, plan.date ? longDate(plan.date) : "date not set"].filter(Boolean).join(", ")}</span>
      </button>
      <ul className="mt-4 divide-y divide-ink/15">
        {STEPS.map(({ id, label, cats, Icon }) => {
          const items = cart.items.filter((i) => cats.includes(i.category));
          const covered = !items.length && cart.has("garnet") && cats.every((c) => GARNET_COVERS.has(c) || c === "photoAddOns");
          return (
            <li key={id}>
              <button type="button" onClick={() => go(id)} className="grid min-h-16 w-full grid-cols-[2.5rem_1fr_auto] items-center gap-3 rounded-xl py-3 text-left transition-colors hover:bg-mist sm:grid-cols-[2.5rem_9rem_1fr_auto] sm:px-3">
                <Icon className="size-7 text-leaf" aria-hidden />
                <span className="font-semibold max-sm:hidden">{label}</span>
                <span className="min-w-0">
                  {items.length ? (
                    items.map((i) => (
                      <span key={i.id} className="flex flex-wrap justify-between gap-x-4">
                        <span>
                          {i.name}
                          {findOffer(i.id)?.category.sample && <span className="text-muted"> (sample)</span>}
                        </span>
                        <span className="tabular-nums text-muted">{i.amount ? peso(i.amount) : i.detail}</span>
                      </span>
                    ))
                  ) : (
                    <span className="text-muted">{covered ? "Included in Garnet" : `No ${label.toLowerCase()} yet`}</span>
                  )}
                </span>
                <span className="font-semibold text-leaf-deep underline underline-offset-4">{items.length ? "Change" : "Add"}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 leading-relaxed text-muted">
        An estimate only. Sanaya confirms prices and availability for your date in a written quote. A {peso(RESERVATION_FEE)} reservation fee secures your date.
      </p>
    </>
  );
}
