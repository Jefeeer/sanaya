"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { CATEGORIES, peso, priceLabel, priceLine } from "@/lib/offers";
import type { SiteContent } from "@/lib/content-schema";
import { useCart } from "../cart/cart-context";
import { SectionHeading } from "../ui";

const packages = CATEGORIES.find((c) => c.id === "catering")!.offers;
const MIN = 30;
const MAX = 300;

/** The three catering packages side by side, priced live for the guest count on the slider (shared with the cart). */
export function Catering({ section }: { section: SiteContent["catering"] }) {
  const cart = useCart();
  const guests = cart.guests ?? 100;
  const fill = ((Math.min(Math.max(guests, MIN), MAX) - MIN) / (MAX - MIN)) * 100;
  return (
    <section id="catering" className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-20">
        <SectionHeading heading={section.heading} />
        <div>
          <label htmlFor="guest-slider" className="flex items-baseline justify-between gap-3">
            <span className="font-semibold">Number of guests</span>
            <output htmlFor="guest-slider" className="font-display text-3xl font-medium leading-none tabular-nums">
              {guests}
            </output>
          </label>
          <input
            id="guest-slider"
            type="range"
            min={MIN}
            max={MAX}
            step={5}
            value={guests}
            onChange={(e) => cart.setGuests(Number(e.target.value))}
            className="guest-slider mt-1 w-full"
            style={{ "--fill": `${fill}%` } as React.CSSProperties}
          />
        </div>
      </div>

      <ul className="mt-10 grid border-ink/15 max-lg:divide-y max-lg:border-y lg:mt-14 lg:grid-cols-3 lg:divide-x lg:border divide-ink/15">
        {packages.map((o) => {
          const added = cart.has(o.id);
          return (
            <li key={o.id} className="flex flex-col py-8 lg:p-9">
              <h3 className="text-2xl">{o.name}</h3>
              <p className="mt-1 text-muted lg:min-h-12">{o.tagline}</p>
              <p className="mt-6 font-display text-4xl font-medium tabular-nums">{peso(priceLine(o, undefined, guests).amount)}</p>
              <p className="mt-1 text-muted">
                {priceLabel(o)}, for {guests} guests
              </p>
              <ul className="mt-6 flex-1 space-y-2.5 border-t border-ink/15 pt-6">
                {o.highlights.map((h) => (
                  <li key={h} className="flex gap-3 leading-snug">
                    <Check className="mt-0.5 size-4 shrink-0 text-leaf" aria-hidden /> {h}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                aria-pressed={added}
                onClick={() => {
                  if (added) return cart.remove(o.id);
                  if (!cart.guests) cart.setGuests(guests);
                  cart.add(o.id);
                }}
                className={`mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-sm px-5 font-semibold transition-colors ${
                  added ? "bg-leaf text-paper" : "border border-leaf text-leaf hover:bg-leaf hover:text-paper"
                }`}
              >
                {added ? <Check className="size-5" aria-hidden /> : <Plus className="size-5" aria-hidden />}
                {added ? "Added" : "Add"} {o.name}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 text-muted">
        Estimates only. We confirm the price for your date in a written quote.{" "}
        <Link href="/customize?at=food" className="font-semibold text-ink underline underline-offset-4 hover:text-leaf">
          Compare everything included
        </Link>
      </p>
    </section>
  );
}

/** Four plates, then the dishes by course like a printed menu card. */
export function MenuBoard({ section }: { section: SiteContent["menu"] }) {
  return (
    <section id="menu" className="bg-mist">
      <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28">
        <SectionHeading heading={section.heading} />
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-12 lg:grid-cols-4">
          {section.images.map((p) => (
            <li key={p.src} className="relative aspect-square overflow-hidden rounded-sm">
              <Image src={p.src} alt={p.alt} fill sizes="(min-width:1024px) 24vw, 50vw" quality={80} className="object-cover" />
            </li>
          ))}
        </ul>
        <dl className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
          {section.courses.map((c) => (
            <div key={c.course}>
              <dt className="border-b border-marigold pb-3 font-display text-xl font-medium">{c.course}</dt>
              {c.dishes.map((d) => (
                <dd key={d} className="mt-3 leading-snug">
                  {d}
                </dd>
              ))}
            </div>
          ))}
        </dl>
        <p className="mt-10 text-sm text-muted">Sample photos. You choose your dishes with us at the food tasting.</p>
      </div>
    </section>
  );
}
