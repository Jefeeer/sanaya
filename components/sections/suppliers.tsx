import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES, priceLabel, type CategoryId } from "@/lib/offers";
import type { SiteContent } from "@/lib/content-schema";
import { SectionHeading } from "../ui";

/** Which kiosk step each supplier type opens. */
const ROWS: [CategoryId, string][] = [
  ["host", "host"],
  ["photo", "photo"],
  ["makeup", "crew"],
  ["coordination", "crew"],
  ["lights", "crew"],
  ["coffee", "drinks"],
  ["bar", "drinks"],
];

export function Suppliers({ section }: { section: SiteContent["suppliers"] }) {
  return (
    <section id="suppliers">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.9fr] lg:gap-20 lg:py-28">
        <div className="[&_p]:text-ink">
          <SectionHeading heading={section.heading} />
          {section.note && <p className="mt-6 max-w-sm text-sm">{section.note}</p>}
        </div>
        <ul className="grid border-t border-ink/15 sm:grid-cols-2 sm:gap-x-10">
          {ROWS.map(([id, step]) => {
            const c = CATEGORIES.find((x) => x.id === id)!;
            // Offers are listed dearest first in some categories, so find the lowest price.
            const prices = c.offers.flatMap((o) => (o.price.type === "fixed" ? [o.price.amount] : o.price.type === "tiers" ? [o.price.tiers[0].amount] : []));
            const cheapest = c.offers.find((o) => priceAmount(o) === Math.min(...prices)) ?? c.offers[0];
            const label = priceLabel(cheapest);
            return (
              <li key={id} className="border-b border-ink/15">
                <Link href={`/customize?at=${step}`} className="group grid min-h-20 grid-cols-[1fr_auto] items-center gap-x-6 py-4">
                  <span>
                    <span className="block font-display text-xl font-medium transition-colors group-hover:text-leaf">{c.title}</span>
                    <span className="mt-0.5 block text-muted first-letter:uppercase">
                      {c.sample && id !== "makeup" && id !== "coordination" ? "" : `${c.provider}, `}
                      {prices.length ? (label.startsWith("from") ? label : `from ${label}`) : "priced in your quote"}
                    </span>
                  </span>
                  <ArrowRight className="size-5 text-leaf transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const priceAmount = (o: (typeof CATEGORIES)[number]["offers"][number]) =>
  o.price.type === "fixed" ? o.price.amount : o.price.type === "tiers" ? o.price.tiers[0].amount : -1;
