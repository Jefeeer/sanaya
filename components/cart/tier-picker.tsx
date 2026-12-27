"use client";

import { peso, type Offer } from "@/lib/offers";

/** Guests or cups for tiered prices. */
export function TierPicker({ offer, value, onChange }: { offer: Offer; value: number; onChange: (qty: number) => void }) {
  if (offer.price.type !== "tiers") return null;
  const { tiers, unit } = offer.price;
  const label = unit === "cups" ? "Cups" : "Guests";
  if (tiers.length > 3) {
    return (
      <label className="mt-3 flex items-center gap-3 text-muted">
        {label}
        <select
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="min-h-14 flex-1 rounded-xl border px-4 outline-none focus-visible:ring-2 focus-visible:ring-leaf border-ink/55 bg-white text-ink"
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
      <legend className="text-muted">{label}</legend>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {tiers.map((t) => (
          <label key={t.qty} className="cursor-pointer">
            <input type="radio" name={`tier-${offer.id}`} checked={t.qty === value} onChange={() => onChange(t.qty)} className="peer sr-only" />
            <span
              className="grid min-h-14 min-w-14 place-items-center rounded-xl border px-4 transition peer-focus-visible:ring-2 peer-focus-visible:ring-leaf border-ink/55 bg-white peer-checked:border-leaf peer-checked:bg-leaf peer-checked:text-paper"
            >
              {t.qty}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
