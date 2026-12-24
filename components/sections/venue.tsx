import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { CATEGORIES, priceLabel } from "@/lib/offers";
import type { SiteContent } from "@/lib/content-schema";
import { SectionHeading, btn } from "../ui";

const packages = CATEGORIES.find((c) => c.id === "venue")!.offers;

/** Sanaya Events Place, in its own photos. They are small originals, so none is shown wider than about 450px. */
export function Venue({ section }: { section: SiteContent["venue"] }) {
  const [main, ...rest] = section.photos;
  return (
    <section id="venue" className="bg-mist">
      <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
          <div className="self-center">
            <SectionHeading heading={section.heading} />
            <ul className="mt-8 divide-y divide-ink/15 border-y border-ink/15">
              {section.facts.map((f) => (
                <li key={f} className="flex items-center gap-3 py-3">
                  <Check className="size-4 shrink-0 text-leaf" aria-hidden /> {f}
                </li>
              ))}
            </ul>
            <a href={section.reel} target="_blank" rel="noopener" className={`${btn.outline} mt-8`}>
              Watch the hall on Facebook <ArrowUpRight className="size-5" aria-hidden />
            </a>
          </div>
          <div className="grid grid-cols-[1.52fr_1fr] gap-3 sm:gap-4">
            <VenuePhoto photo={main} className="aspect-[3/4.6]" />
            <div className="grid grid-rows-2 gap-3 sm:gap-4">
              {rest.map((p) => (
                <VenuePhoto key={p.src} photo={p} className="h-full" />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-5 lg:mt-20 lg:grid-cols-2">
          {packages.map((o) => (
            <article key={o.id} className="flex flex-col rounded-sm bg-paper p-6 sm:p-9">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h3 className="text-2xl">{o.name}</h3>
                <p className="font-display text-xl font-medium tabular-nums">{priceLabel(o)}</p>
              </div>
              <p className="mt-1 text-muted">{o.tagline}</p>
              <ul className="mt-6 flex-1 space-y-2.5 border-t border-ink/15 pt-6">
                {o.highlights.map((h) => (
                  <li key={h} className="flex gap-3 leading-snug">
                    <Check className="mt-0.5 size-4 shrink-0 text-leaf" aria-hidden /> {h}
                  </li>
                ))}
              </ul>
              <Link href="/customize?at=venue" className={`${btn.primary} mt-8 self-start`}>
                Start with {o.name}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function VenuePhoto({ photo, className }: { photo: SiteContent["venue"]["photos"][number]; className: string }) {
  return (
    <figure className={`relative overflow-hidden rounded-sm bg-leaf-deep ${className}`}>
      <Image src={photo.src} alt={photo.alt} fill sizes="(min-width:1024px) 34vw, 60vw" quality={80} className="object-cover" />
    </figure>
  );
}
