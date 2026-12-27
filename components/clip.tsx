"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import type { Photo } from "@/lib/content-schema";

/** A photo that becomes a video when pressed. The file is not requested until then. `playingClassName` gives a small tile room to play. */
export function Clip({ src, poster, label, sizes, className = "", playingClassName = className }: { src: string; poster: Photo; label: string; sizes: string; className?: string; playingClassName?: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className={`relative overflow-hidden rounded-sm bg-night ${playing ? playingClassName : className}`}>
      {playing ? (
        <video src={src} aria-label={label} controls autoPlay playsInline className="absolute inset-0 size-full object-contain" />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 size-full text-left focus-visible:-outline-offset-4 focus-visible:outline-paper">
          <Image src={poster.src} alt={poster.alt} fill sizes={sizes} quality={80} className="object-cover" />
          <span className="absolute inset-0 bg-linear-to-t from-night/70 to-transparent to-50%" aria-hidden />
          <span className="absolute inset-x-3 bottom-3 flex items-center gap-3 font-semibold leading-tight text-paper sm:inset-x-4 sm:bottom-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-paper text-leaf transition-colors group-hover:bg-marigold">
              <Play className="ml-0.5 size-5 fill-current" aria-hidden />
            </span>
            {label}
          </span>
        </button>
      )}
    </div>
  );
}
