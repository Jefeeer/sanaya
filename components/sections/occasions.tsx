"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { SiteContent } from "@/lib/content-schema";
import { prefillInquiry } from "../prefill";
import { SectionHeading } from "../ui";

/** What Sanaya caters. Choosing one starts the inquiry form with that event type. */
export function Occasions({ section }: { section: SiteContent["occasions"] }) {
  return (
    <section id="events" className="mx-auto max-w-[1320px] px-5 pb-20 pt-12 sm:px-8 lg:pb-28 lg:pt-16">
      <SectionHeading heading={section.heading} />
      <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:mt-12 lg:grid-cols-4">
        {section.items.map((o) => (
          <li key={o.title}>
            <button type="button" onClick={() => prefillInquiry({ eventType: o.eventType })} className="group block w-full text-left">
              <span className="relative block aspect-[4/5] overflow-hidden rounded-sm bg-mist sm:aspect-[4/3] lg:aspect-[4/5]">
                <Image
                  src={o.image.src}
                  alt={o.image.alt}
                  fill
                  sizes="(min-width:1024px) 45vw, (min-width:640px) 55vw, 65vw" // wider than the box: landscape photos in a tall crop
                  quality={80}
                  className="object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.03]"
                />
              </span>
              <span className="mt-5 block font-display text-xl font-medium sm:text-2xl">{o.title}</span>
              <span className="mt-1.5 block leading-snug text-muted sm:leading-relaxed">{o.body}</span>
              <span className="mt-3 inline-flex items-center gap-2 font-semibold text-leaf">
                Ask for a quote <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
