import Image from "next/image";
import Link from "next/link";
import { CATEGORIES, peso } from "@/lib/offers";
import type { SiteContent } from "@/lib/content-schema";
import { btn } from "../ui";

const lowest = Math.min(...CATEGORIES.find((c) => c.id === "catering")!.offers.flatMap((o) => (o.price.type === "perGuest" ? [o.price.amount] : [])));

/** Words on leaf green, the table beside them, and the facts people ask for first underneath. */
export function Hero({ hero }: { hero: SiteContent["hero"] }) {
  const facts = [{ value: `From ${peso(lowest)}`, label: "per guest" }, ...hero.facts];
  return (
    <section id="top" className="pt-16 lg:pt-20">
      <div className="grid bg-leaf-deep text-paper lg:min-h-[min(calc(100svh-12rem),44rem)] lg:grid-cols-[1fr_1.2fr]">
        <div className="relative aspect-[4/3] w-full sm:aspect-[2/1] max-lg:landscape:max-h-[50svh] lg:order-2 lg:aspect-auto">
          <Image src={hero.image.src} alt={hero.image.alt} fill preload fetchPriority="high" sizes="(min-width:1024px) 80vw, 112vw" quality={70} className="object-cover" />
        </div>
        <div className="flex flex-col justify-center px-5 py-12 sm:px-8 lg:py-16 lg:pl-[max(2rem,calc((100vw-1320px)/2+2rem))] lg:pr-14">
          <h1 className="max-w-lg text-display">{hero.title}</h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-paper/85">{hero.subtitle}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/customize" className={btn.light}>
              Create your event
            </Link>
            <a href="#inquire" className={btn.outlineLight}>
              Check your date
            </a>
          </div>
        </div>
      </div>
      <dl className="mx-auto grid max-w-[1320px] grid-cols-2 gap-x-6 gap-y-6 px-5 py-8 sm:px-8 lg:grid-cols-4">
        {facts.map((f) => (
          <div key={f.label} className="flex flex-col-reverse justify-end border-l border-marigold pl-4">
            <dt className="text-muted">{f.label}</dt>
            <dd className="font-display text-xl font-medium">{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
