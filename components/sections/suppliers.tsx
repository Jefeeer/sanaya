import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES, priceLabel, type CategoryId } from "@/lib/offers";
import type { SiteContent } from "@/lib/content-schema";
import { SectionHeading } from "../ui";

/** Which kiosk step each supplier type without a photo opens. */
const ROWS: [CategoryId, string][] = [
  ["coordination", "crew"],
  ["coffee", "drinks"],
  ["bar", "drinks"],
];

export function Suppliers({ section }: { section: SiteContent["suppliers"] }) {
  return (
    <section id="suppliers" className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28">
      <SectionHeading heading={section.heading} />
      <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:mt-12 lg:grid-cols-6">
        {section.cards.map((card, i) => (
          <li key={card.category} className={i === 0 ? "col-span-2 lg:col-span-4" : "lg:col-span-2"}>
            <Link href={`/customize?at=${card.step}`} className="group block">
              <span className={`relative block overflow-hidden rounded-sm bg-mist ${i === 0 ? "aspect-[4/3] lg:aspect-auto lg:h-96" : "aspect-[4/5] lg:aspect-auto lg:h-96"}`}>
                <Image
                  src={card.image.src}
                  alt={card.image.alt}
                  fill
                  sizes={i === 0 ? "(min-width:1024px) 860px, 100vw" : "(min-width:1024px) 600px, 90vw"}
                  quality={80}
                  className="object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.03]"
                />
              </span>
              <SupplierName id={card.category} names={card.names} />
            </Link>
          </li>
        ))}
      </ul>
      <ul className="mt-12 grid border-t border-ink/15 lg:grid-cols-3 lg:gap-x-10">
        {ROWS.map(([id, step]) => (
          <li key={id} className="border-b border-ink/15">
            <Link href={`/customize?at=${step}`} className="group grid min-h-20 grid-cols-[1fr_auto] items-center gap-x-6 pb-4">
              <SupplierName id={id} />
              <ArrowRight className="size-5 text-leaf transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      {section.note && <p className="mt-6 text-sm text-muted">{section.note}</p>}
    </section>
  );
}

function SupplierName({ id, names }: { id: CategoryId; names?: string }) {
  const c = CATEGORIES.find((x) => x.id === id)!;
  // Offers are listed dearest first in some categories, so find the lowest price.
  const priced = c.offers.filter((o) => priceAmount(o) >= 0).sort((a, b) => priceAmount(a) - priceAmount(b));
  const label = priced.length ? priceLabel(priced[0]) : "";
  return (
    <span className="mt-4 block">
      <span className="block font-display text-xl font-medium transition-colors group-hover:text-leaf">{c.title}</span>
      <span className="mt-0.5 block leading-snug text-muted">
        {names ?? c.provider}
        <span className="block">{label ? (label.startsWith("from") ? label : `from ${label}`) : "Priced in your quote"}</span>
      </span>
    </span>
  );
}

const priceAmount = (o: (typeof CATEGORIES)[number]["offers"][number]) =>
  o.price.type === "fixed" ? o.price.amount : o.price.type === "tiers" ? o.price.tiers[0].amount : -1;
