"use client";

import { useState } from "react";
import { Camera, Check, Coffee, Martini, Plus } from "lucide-react";
import { CATEGORIES, peso, type CategoryId } from "@/lib/offers";
import type { SiteContent } from "@/lib/content-schema";
import { OfferCard } from "../cart/offer-card";
import { useCart } from "../cart/cart-context";
import { SectionHeading } from "../ui";

const byId = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!;

const tabs = [
  { id: "photo", label: "Photo & video", Icon: Camera, blurb: "Memoir Studio · cinematic, story-driven coverage" },
  { id: "coffee", label: "Coffee bar", Icon: Coffee, blurb: "Two in a Cup · complete coffee bar, priced by cups" },
  { id: "bar", label: "Mobile bar", Icon: Martini, blurb: "Two in a Cup · 4 hours of bar service" },
] as const;

export function Suppliers({ section }: { section: SiteContent["suppliers"] }) {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("photo");
  const current = tabs.find((t) => t.id === tab)!;
  const category = byId(tab);

  return (
    <section id="suppliers" className="grain relative bg-linen py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading align="center" heading={section.heading} />

        <div role="tablist" aria-label="Supplier type" className="mx-auto mt-12 flex max-w-xl gap-1.5 rounded-full border border-ink/10 bg-cream/80 p-1.5">
          {tabs.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              onClick={() => setTab(id)}
              className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-3 text-sm transition ${
                tab === id ? "bg-moss text-cream shadow" : "text-ink/75 hover:bg-ink/5"
              }`}
            >
              <Icon className="hidden size-4 sm:block" aria-hidden />
              {label}
            </button>
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-muted">{current.blurb}</p>

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="mt-10">
          <ul className={`grid items-stretch gap-5 ${tab === "photo" ? "md:grid-cols-2 lg:grid-cols-3" : tab === "coffee" ? "mx-auto max-w-4xl md:grid-cols-2" : "md:grid-cols-3"}`}>
            {category.offers.map((o) => (
              <li key={o.id}>
                <OfferCard offer={o} badge={o.featured ? "Most complete" : undefined} />
              </li>
            ))}
          </ul>
          {tab === "photo" && <PhotoAddOns />}
        </div>

        {section.note && <p className="mt-10 text-center text-xs text-muted">{section.note}</p>}
      </div>
    </section>
  );
}

function PhotoAddOns() {
  const cart = useCart();
  const addOns = byId("photoAddOns");
  return (
    <div className="mt-12 rounded-3xl border border-white bg-cream/80 p-5 sm:p-8">
      <h3 className="font-serif text-2xl font-light">Add-ons</h3>
      <p className="mt-1 text-sm text-muted">Add as many as you like, with or without a {addOns.provider} package.</p>
      <ul className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {addOns.offers.map((o) => {
          const on = cart.has(o.id);
          return (
            <li key={o.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => (on ? cart.remove(o.id) : cart.add(o.id))}
                className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                  on ? "border-moss bg-moss text-cream" : "border-ink/10 bg-white/70 hover:border-ink/30"
                }`}
              >
                <span className={`grid size-6 shrink-0 place-items-center rounded-full ${on ? "bg-cream text-moss" : "border border-ink/20"}`}>
                  {on ? <Check className="size-3.5" aria-hidden /> : <Plus className="size-3.5" aria-hidden />}
                </span>
                <span className="min-w-0 flex-1">{o.name}</span>
                <span className={`shrink-0 tabular-nums ${on ? "text-cream/80" : "text-muted"}`}>{o.price.type === "fixed" ? peso(o.price.amount) : ""}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
