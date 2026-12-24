"use client";

import { useEffect, useState } from "react";
import { peso, resolveCart } from "@/lib/offers";
import { Scene } from "./scene";

const LOOKS = [
  ["opal", "style-garden", "motif-sage", "chairs-crossback", "amethyst"],
  ["opal", "style-classic", "motif-burgundy", "chairs-tiffany", "emerald", "memoir-elite", "host-storyteller"],
  ["opal", "style-modern", "motif-dusty-blue", "chairs-ghost", "amethyst", "coffee-classic", "lights-party"],
  ["opal", "style-rustic", "motif-earth", "chairs-phoenix", "spinel", "bar-classic", "host-hype"],
];
const priced = LOOKS.map((ids) => resolveCart(ids.map((id) => ({ id })), 100));

/** Example events, one after another: the room, what is in it, and the total for 100 guests. */
export function RoomLoop({ className = "" }: { className?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setI((n) => (n + 1) % LOOKS.length), 3600);
    return () => clearInterval(timer);
  }, []);
  const { items, total } = priced[i];
  return (
    <span aria-hidden className={`flex flex-col overflow-hidden bg-paper text-ink ${className}`}>
      <Scene ids={LOOKS[i]} className="aspect-[8/5] w-full" />
      <span className="flex items-center justify-between gap-6 p-4 sm:p-6">
        <span className="line-clamp-2 min-h-[3em] text-sm sm:text-base">{items.map((x) => x.name).join(", ")}</span>
        <span className="shrink-0 text-right">
          <span className="block text-xs text-muted sm:text-sm">Example, 100 guests</span>
          <span className="block font-display text-2xl font-semibold tabular-nums sm:text-4xl">{peso(total)}</span>
        </span>
      </span>
    </span>
  );
}
