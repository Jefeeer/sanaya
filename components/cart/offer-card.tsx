"use client";

import { useState } from "react";
import { Check, Plus, ChevronDown } from "lucide-react";
import { peso, suggestTier, type Offer } from "@/lib/offers";
import { useCart } from "./cart-context";

/** One package or supplier option with its price, tier picker and "Add to my event". */
export function OfferCard({ offer, badge }: { offer: Offer; badge?: string }) {
  const cart = useCart();
  const added = cart.has(offer.id);
  const p = offer.price;
  const [picked, setPicked] = useState<number>();
  const tier = p.type === "tiers" ? (cart.qtyOf(offer.id) ?? picked ?? suggestTier(p, cart.guests)) : undefined;
  const dark = offer.featured;

  const pickTier = (qty: number) => {
    setPicked(qty);
    if (added) cart.setQty(offer.id, qty);
  };

  return (
    <article
      className={`relative flex h-full flex-col rounded-2xl p-6 sm:p-7 ${
        dark ? "bg-moss text-cream shadow-[0_40px_80px_-40px_rgba(37,46,34,.9)]" : "border border-ink/10 bg-white/60"
      }`}
    >
      {badge && <span className="absolute -top-3 left-6 rounded-full bg-terracotta px-3 py-1 text-[0.7rem] text-white">{badge}</span>}
      <h4 className="font-serif text-3xl font-light">{offer.name}</h4>
      <p className={`mt-1 text-sm ${dark ? "text-cream/70" : "text-muted"}`}>{offer.tagline}</p>

      <div className={`my-5 border-y py-4 ${dark ? "border-cream/15" : "border-ink/10"}`}>
        {p.type === "fixed" && <p className="font-serif text-4xl font-light">{peso(p.amount)}</p>}
        {p.type === "perGuest" && (
          <p>
            <span className="font-serif text-4xl font-light">{peso(p.amount)}</span>
            <span className={`ml-1.5 text-sm ${dark ? "text-cream/70" : "text-muted"}`}>per guest</span>
          </p>
        )}
        {p.type === "tiers" && tier !== undefined && (
          <>
            <p className="font-serif text-4xl font-light">{peso(p.tiers.find((t) => t.qty === tier)!.amount)}</p>
            <TierPicker offer={offer} value={tier} onChange={pickTier} dark={dark} />
            {p.extraPerGuest && <p className={`mt-2 text-xs ${dark ? "text-cream/65" : "text-muted"}`}>+ {peso(p.extraPerGuest)} per guest above {tier}</p>}
          </>
        )}
      </div>

      <ul className="flex-1 space-y-2.5 text-sm">
        {offer.highlights.map((h) => (
          <li key={h} className="flex gap-2.5">
            <Check className={`mt-0.5 size-4 shrink-0 ${dark ? "text-[#f3d3b8]" : "text-terracotta"}`} aria-hidden />
            {h}
          </li>
        ))}
      </ul>

      {offer.includes.length > 0 && (
        <details className={`group mt-5 rounded-xl text-sm ${dark ? "bg-cream/[.06]" : "bg-linen/50"}`}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-4 py-2.5 [&::-webkit-details-marker]:hidden">
            Everything included
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <div className="space-y-4 px-4 pb-4">
            {offer.includes.map((g, i) => (
              <div key={i}>
                {g.title && <p className={`text-xs uppercase tracking-wider ${dark ? "text-cream/60" : "text-muted"}`}>{g.title}</p>}
                <ul className={`mt-1.5 list-disc space-y-1 pl-4 ${dark ? "marker:text-cream/40" : "marker:text-ink/30"}`}>
                  {g.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      )}

      {/* Only a tier the client picked is stored; otherwise it keeps following the guest count. */}
      <AddButton id={offer.id} name={offer.name} qty={picked} dark={dark} className="mt-6" />
    </article>
  );
}

export function TierPicker({ offer, value, onChange, dark }: { offer: Offer; value: number; onChange: (qty: number) => void; dark?: boolean }) {
  if (offer.price.type !== "tiers") return null;
  const { tiers, unit } = offer.price;
  const label = unit === "cups" ? "Cups" : "Guests";
  if (tiers.length > 3) {
    return (
      <label className={`mt-3 flex items-center gap-3 text-sm ${dark ? "text-cream/80" : "text-muted"}`}>
        {label}
        <select
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`min-h-11 flex-1 rounded-full border px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
            dark ? "border-cream/25 bg-moss-deep text-cream" : "border-ink/15 bg-white text-ink"
          }`}
        >
          {tiers.map((t) => (
            <option key={t.qty} value={t.qty}>
              {t.qty} {unit} · {peso(t.amount)}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <fieldset className="mt-3">
      <legend className={`text-xs ${dark ? "text-cream/70" : "text-muted"}`}>{label}</legend>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {tiers.map((t) => (
          <label key={t.qty} className="cursor-pointer">
            <input type="radio" name={`tier-${offer.id}`} checked={t.qty === value} onChange={() => onChange(t.qty)} className="peer sr-only" />
            <span
              className={`grid min-h-11 min-w-14 place-items-center rounded-full border px-4 text-sm transition peer-focus-visible:ring-2 peer-focus-visible:ring-terracotta ${
                dark
                  ? "border-cream/25 peer-checked:border-cream peer-checked:bg-cream peer-checked:text-moss"
                  : "border-ink/15 bg-white peer-checked:border-moss peer-checked:bg-moss peer-checked:text-cream"
              }`}
            >
              {t.qty}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function AddButton({ id, name, qty, dark, className = "" }: { id: string; name: string; qty?: number; dark?: boolean; className?: string }) {
  const cart = useCart();
  const added = cart.has(id);
  return (
    <button
      type="button"
      aria-pressed={added}
      onClick={() => (added ? cart.remove(id) : cart.add(id, qty))}
      className={`group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition ${className} ${
        added
          ? dark
            ? "bg-cream text-moss"
            : "bg-moss text-cream"
          : dark
            ? "bg-terracotta text-white hover:bg-terracotta-deep"
            : "border border-ink/20 hover:border-ink hover:bg-ink hover:text-cream"
      }`}
    >
      {added ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
      {added ? (
        <>
          Added<span className="sr-only">: {name}. Press to remove.</span>
          <span className="text-xs font-normal opacity-70 group-hover:underline" aria-hidden>
            · Remove
          </span>
        </>
      ) : (
        <>
          Add to my event<span className="sr-only">: {name}</span>
        </>
      )}
    </button>
  );
}
