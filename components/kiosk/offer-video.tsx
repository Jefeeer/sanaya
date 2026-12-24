"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { CategoryId, Offer } from "@/lib/offers";
import { HostPicture, OfferPicture } from "./pictures";

/** Where a video link plays from. Null for anything we don't know how to embed. */
function embedUrl(video: string) {
  const youtube = video.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/);
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}?autoplay=1&rel=0`;
  if (video.startsWith("https://www.facebook.com/")) return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(video)}&show_text=false&autoplay=true&width=360`;
  return null;
}

const playButton = "absolute inset-0 grid size-full place-items-center bg-ink/15 transition-colors hover:bg-ink/30";
const playDisc = "grid size-20 place-items-center rounded-full bg-leaf text-white";

/** Top of the details sheet: the supplier's video, or the animated sample for a host without one. Nothing loads until Play. */
export function OfferVideo({ offer, category }: { offer: Offer; category: CategoryId }) {
  const [playing, setPlaying] = useState(false);
  if (offer.script && !offer.video) return <HostSample offer={offer} />;
  if (!offer.video) return <span className="[&>*]:h-60! md:[&>*]:h-full!"><OfferPicture offer={offer} category={category} /></span>;
  const src = embedUrl(offer.video);
  if (playing)
    return src ? (
      <iframe src={src} title={`${offer.name} video`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" className="mx-auto block aspect-[9/16] h-[62dvh] max-w-full bg-ink md:h-full md:min-h-[34rem] md:w-full" />
    ) : (
      <video src={offer.video} controls autoPlay playsInline className="size-full max-h-[62dvh] bg-ink object-contain md:max-h-none" />
    );
  return (
    <div className="relative h-60 md:h-full [&>span]:h-full!">
      <OfferPicture offer={offer} category={category} />
      <button type="button" onClick={() => setPlaying(true)} className={playButton} aria-label={`Play ${offer.name} video`}>
        <span className={playDisc}>
          <Play className="ml-1 size-9 fill-current" aria-hidden />
        </span>
      </button>
    </div>
  );
}

function HostSample({ offer }: { offer: Offer }) {
  const lines = offer.script!;
  const [line, setLine] = useState<number | null>(null);
  useEffect(() => {
    if (line === null) return;
    const timer = setTimeout(() => setLine(line + 1 < lines.length ? line + 1 : null), 2800);
    return () => clearTimeout(timer);
  }, [line, lines.length]);
  const talking = line !== null;
  return (
    <div className="relative h-72 overflow-hidden md:h-full">
      <HostPicture id={offer.id} talking={talking} className="size-full" />
      <button type="button" onClick={() => setLine(talking ? null : 0)} className="absolute inset-0 size-full" aria-label={talking ? "Stop the sample" : `Play a sample of ${offer.name}`}>
        <span className={`absolute left-4 top-4 grid size-16 place-items-center rounded-full ${talking ? "bg-ink text-paper" : "bg-leaf text-white"}`}>
          {talking ? <Pause className="size-7 fill-current" aria-hidden /> : <Play className="ml-1 size-7 fill-current" aria-hidden />}
        </span>
      </button>
      <p className="pointer-events-none absolute inset-x-3 bottom-3 rounded-xl bg-ink px-4 py-3 text-center text-paper" aria-live="polite">
        {talking ? lines[line] : <span className="text-sm">Animated sample. This host&rsquo;s own video goes here.</span>}
      </p>
    </div>
  );
}
