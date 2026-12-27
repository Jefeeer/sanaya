import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { CATEGORIES, priceLabel } from "@/lib/offers";
import type { SiteContent } from "@/lib/content-schema";
import { Clip } from "../clip";
import { SectionHeading, btn } from "../ui";

const packages = CATEGORIES.find((c) => c.id === "venue")!.offers;

/** Sanaya Events Place: the hall and garden, the venue film, the rooms, then the two venue packages. */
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

        <Clip
          src={section.film.src}
          poster={section.film.poster}
          label={section.film.label}
          sizes="(min-width:1320px) 1256px, 100vw"
          className="mt-12 aspect-video lg:mt-20"
        />

        <div className="mt-16 lg:mt-20">
          <h3 className="text-3xl">{section.rooms.heading.title}</h3>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-muted">{section.rooms.heading.intro}</p>
          <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-4 lg:grid-cols-4">
            {section.rooms.photos.map((p) => (
              <li key={p.src}>
                <span className="relative block aspect-[4/3] overflow-hidden rounded-sm bg-leaf-deep">
                  <Image src={p.src} alt={p.alt} fill sizes="(min-width:1024px) 24vw, 50vw" quality={80} className="object-cover" />
                </span>
                <span className="mt-3 block font-semibold">{p.caption}</span>
              </li>
            ))}
          </ul>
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
      <Image src={photo.src} alt={photo.alt} fill sizes="(min-width:1024px) 45vw, 75vw" quality={80} className="object-cover" />
    </figure>
  );
}
