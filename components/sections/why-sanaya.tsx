import { UtensilsCrossed, Mountain, MapPin, Heart, Car, Zap } from "lucide-react";
import type { SiteContent } from "@/lib/content-schema";
import { Reveal } from "../reveal";
import { SectionHeading } from "../ui";

const icons = { utensils: UtensilsCrossed, mountain: Mountain, map: MapPin, heart: Heart, car: Car, zap: Zap };

/** Short intro band right under the hero: the reasons to pick Sanaya, at a glance. */
export function WhySanaya({ section }: { section: SiteContent["whySanaya"] }) {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 pt-24 sm:px-8 lg:pb-20 lg:pt-28">
      <SectionHeading heading={section.heading} />
      <ul className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
        {section.items.map((w, i) => {
          const Icon = icons[w.icon];
          return (
            <li key={i} className="bg-cream">
              <Reveal delay={i * 0.06} className="h-full p-6 sm:p-7">
                <span className="grid size-11 place-items-center rounded-full bg-linen text-terracotta-deep">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-xl font-normal">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{w.body}</p>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
