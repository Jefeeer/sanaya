"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { peso, resolveCart } from "@/lib/offers";
import { Scene } from "./scene";

const LOOKS = [
  ["opal", "style-garden", "motif-sage", "chairs-crossback", "amethyst"],
  ["opal", "style-classic", "motif-burgundy", "chairs-tiffany", "emerald", "memoir-elite", "host-emzie"],
  ["opal", "style-modern", "motif-dusty-blue", "chairs-ghost", "amethyst", "coffee-classic", "lights-party"],
  ["opal", "style-rustic", "motif-earth", "chairs-phoenix", "spinel", "bar-classic", "host-gee"],
];
const priced = LOOKS.map((ids) => resolveCart(ids.map((id) => ({ id })), 100));

/** Example events, one after another: the room, what is in it, and the total for 100 guests. Pausing also stops the plates in leaf-table.tsx. */
export function RoomLoop({ className = "" }: { className?: string }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (paused || !visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setI((n) => (n + 1) % LOOKS.length), 3600);
    return () => clearInterval(timer);
  }, [paused, visible]);
  const { items, total } = priced[i];
  return (
    <div ref={box} className={`relative ${className}`}>
      <button
        type="button"
        data-motion={paused ? "off" : "on"}
        onClick={() => setPaused(!paused)}
        aria-label={paused ? "Play the animation" : "Pause the animation"}
        className="absolute right-2 top-2 z-10 grid size-11 place-items-center rounded-full bg-night text-paper transition-colors hover:bg-leaf motion-reduce:hidden"
      >
        {paused ? <Play className="size-5 fill-current" aria-hidden /> : <Pause className="size-5 fill-current" aria-hidden />}
      </button>
    <span aria-hidden className="flex flex-col bg-paper text-ink">
      <Scene ids={LOOKS[i]} className="aspect-[8/5] w-full" />
      <span className="flex items-center justify-between gap-6 p-4 sm:p-6">
        <span className="line-clamp-2 min-h-[3em] text-sm sm:text-base">{items.map((x) => x.name).join(", ")}</span>
        <span className="shrink-0 text-right">
          <span className="block text-xs text-muted sm:text-sm">Example, 100 guests</span>
          <span className="block font-display text-2xl font-semibold tabular-nums sm:text-4xl">{peso(total)}</span>
        </span>
      </span>
    </span>
    </div>
  );
}
