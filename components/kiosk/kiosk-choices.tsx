"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES, priceLabel } from "@/lib/offers";
import { Scene } from "./scene";

const LOOKS = [
  ["opal", "style-garden", "motif-sage", "chairs-crossback", "amethyst"],
  ["opal", "style-classic", "motif-burgundy", "chairs-tiffany", "amethyst", "memoir-elite"],
  ["opal", "style-modern", "motif-dusty-blue", "chairs-ghost", "amethyst", "coffee-classic"],
  ["opal", "style-rustic", "motif-earth", "chairs-phoenix", "amethyst", "bar-classic"],
];
const MENU = CATEGORIES.filter((c) => c.id === "venue" || c.id === "catering");

/** The kiosk's two ways in: customize step by step, or see every option at once. */
export function KioskChoices() {
  const [look, setLook] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setLook((i) => (i + 1) % LOOKS.length), 3200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="grid overflow-hidden rounded-3xl lg:grid-cols-[1.45fr_1fr]">
      <Link href="/customize?view=wedding" className="group flex flex-col bg-night text-cream">
        <Scene ids={LOOKS[look]} className="aspect-[8/5] w-full flex-1" />
        <span className="flex items-center justify-between gap-5 p-6 sm:p-8">
          <span>
            <span className="block font-serif text-3xl font-light sm:text-5xl">Customize your wedding</span>
            <span className="mt-2 block text-sm leading-relaxed text-cream/75">
              Choose the style, chairs, colours, food and suppliers, and watch the room change.
            </span>
          </span>
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-terracotta text-white transition group-hover:bg-terracotta-deep">
            <ArrowRight className="size-6 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </span>
      </Link>

      <Link href="/customize?view=all" className="group flex flex-col justify-between gap-8 bg-linen p-6 text-ink sm:p-8">
        <span className="block space-y-6">
          {MENU.map((c) => (
            <span key={c.id} className="block">
              <span className="block text-sm text-muted">{c.title}</span>
              {c.offers.map((o) => (
                <span key={o.id} className="mt-2 flex items-baseline gap-3">
                  <span className="font-serif text-2xl font-light">{o.name}</span>
                  <span aria-hidden className="flex-1 border-b border-dotted border-ink/35" />
                  <span className="text-sm tabular-nums">{priceLabel(o)}</span>
                </span>
              ))}
            </span>
          ))}
        </span>
        <span className="flex items-center justify-between gap-5">
          <span>
            <span className="block font-serif text-3xl font-light sm:text-4xl">View all packages</span>
            <span className="mt-2 block text-sm leading-relaxed text-muted">Every package and supplier on one page.</span>
          </span>
          <span className="grid size-14 shrink-0 place-items-center rounded-full border border-ink/25 transition group-hover:bg-ink group-hover:text-cream">
            <ArrowRight className="size-6 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </span>
      </Link>
    </div>
  );
}
