import { MapPin, Navigation, Phone, Plus } from "lucide-react";
import type { SiteContent } from "@/lib/content-schema";
import { SectionHeading, btn } from "../ui";
import { Reveal } from "../reveal";

export function Location({ section, business }: { section: SiteContent["location"]; business: SiteContent["business"] }) {
  const { lat, lng } = business.geo;
  return (
    <section id="location" className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <SectionHeading heading={section.heading} />
          <Reveal delay={0.1} className="mt-8 space-y-5">
            <p className="flex gap-3 leading-relaxed">
              <MapPin className="mt-0.5 size-4 shrink-0 text-leaf" aria-hidden />
              <span>
                <span className="block text-base">{business.venueName}</span>
                {business.address.full}
              </span>
            </p>
            <ul className="space-y-2  leading-relaxed text-muted">
              {section.directions.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
            <details className="group border-y border-ink/15 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                Churches nearby
                <Plus className="size-5 shrink-0 text-leaf transition-transform group-open:rotate-45" aria-hidden />
              </summary>
              <ul className="space-y-2 pb-5 leading-relaxed text-muted">
                {section.churches.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </details>
            <div className="flex flex-wrap gap-3 pt-2">
              <a href={business.directionsUrl} target="_blank" rel="noopener" className={btn.primary}>
                <Navigation className="size-4" aria-hidden /> Get directions
              </a>
              <a href={business.phoneHref} className={btn.outline}>
                <Phone className="size-4" aria-hidden /> {business.phoneDisplay}
              </a>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.05} className="relative overflow-hidden rounded-sm border border-ink/10 bg-mist">
          <iframe
            title={`Map showing ${business.venueName} in Tagaytay`}
            src={`https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block aspect-[4/3] h-full min-h-[320px] w-full"
          />
        </Reveal>
      </div>
    </section>
  );
}
