"use client";

import { CalendarCheck } from "lucide-react";
import { CATEGORIES } from "@/lib/offers";
import type { SiteContent } from "@/lib/content-schema";
import { OfferCard } from "../cart/offer-card";
import { KioskChoices } from "../kiosk/kiosk-choices";
import { Reveal } from "../reveal";
import { SectionHeading } from "../ui";

const byId = (id: string) => CATEGORIES.find((c) => c.id === id)!;

export function Packages({ section }: { section: SiteContent["packages"] }) {
  const venue = byId("venue");
  const catering = byId("catering");
  return (
    <section id="packages" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
      <SectionHeading align="center" heading={section.heading} />

      <Reveal className="mt-12">
        <KioskChoices />
      </Reveal>

      <h3 className="sr-only">{venue.title}</h3>
      <ul className="mx-auto mt-14 grid max-w-5xl items-stretch gap-6 md:grid-cols-2">
        {venue.offers.map((o, i) => (
          <li key={o.id}>
            <Reveal delay={i * 0.08} className="h-full">
              <OfferCard offer={o} badge={o.featured ? "All-in" : "Venue only"} />
            </Reveal>
          </li>
        ))}
      </ul>

      <Reveal className="mx-auto mt-8 max-w-5xl">
        <div className="flex flex-col gap-4 rounded-2xl border border-gold/35 bg-gold/[.07] p-5 sm:flex-row sm:items-start sm:p-6">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold/20 text-ink">
            <CalendarCheck className="size-5" aria-hidden />
          </span>
          <div>
            <p className="font-medium">Payment terms</p>
            <ul className="mt-1.5 space-y-1 text-sm text-muted">
              {section.paymentTerms.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>

      <div className="mt-24">
        <SectionHeading align="center" heading={section.cateringHeading} />
        <ul className="mt-12 grid items-stretch gap-5 md:grid-cols-3">
          {catering.offers.map((o, i) => (
            <li key={o.id}>
              <Reveal delay={i * 0.08} className="h-full">
                <OfferCard offer={o} badge={o.featured ? "Most requested" : undefined} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>

      {section.note && <p className="mt-10 text-center text-xs text-muted">{section.note}</p>}
    </section>
  );
}
