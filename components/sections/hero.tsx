import Image from "next/image";
import Link from "next/link";
import type { SiteContent } from "@/lib/content-schema";
import { btn } from "../ui";

/** One photo filling the first screen, with a short line and the two ways to start. */
export function Hero({ hero }: { hero: SiteContent["hero"] }) {
  const small = "px-4! text-sm! sm:px-6! sm:text-base!";
  return (
    <section id="top" className="pt-16 lg:pt-20">
      <div className="relative isolate flex h-[calc(100svh-4rem)] min-h-72 items-end bg-night text-paper lg:h-[calc(100svh-5rem)]">
        {/* Upright screens crop the sides, so the photo is drawn wider than the screen. */}
        <Image src={hero.image.src} alt={hero.image.alt} fill preload fetchPriority="high" sizes="(orientation: portrait) 166vw, 100vw" quality={70} className="-z-20 object-cover" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-72 max-h-full bg-linear-to-t from-night/90 via-night/60 to-transparent" />
        <div className="mx-auto w-full max-w-[1320px] px-5 pb-8 sm:px-8 lg:pb-12">
          <h1 className="text-2xl leading-snug lg:text-3xl">{hero.title}</h1>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/customize" className={`${btn.light} ${small}`}>
              Create your event
            </Link>
            <a href="#inquire" className={`${btn.outlineLight} ${small}`}>
              Check your date
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
