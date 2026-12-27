import Image from "next/image";
import type { CategoryId, Offer } from "@/lib/offers";
import { Bar, ChairPicture, Coffee, NEUTRAL, Scene, Tripod } from "./scene";

const MAINS: Record<string, string[]> = {
  spinel: ["prawn", "chicken", "beef"],
  amethyst: ["prawn", "chicken", "beef", "penne"],
  emerald: ["prawn", "chicken", "beef", "penne", "salad"],
};

/** Photographers plus videographers in each Memoir Studio package. */
const CAMERAS: Record<string, number> = { "memoir-ultimate": 7, "memoir-premium": 6, "memoir-elite": 4, "memoir-superior": 3 };

/** One plate per main course, so the packages compare at a glance. */
export function Mains({ id, className = "h-16" }: { id: string; className?: string }) {
  return (
    <span aria-hidden className={`flex shrink-0 ${className}`}>
      {MAINS[id]?.map((p, i) => (
        <span key={p} className={`relative block aspect-square h-full overflow-hidden rounded-full border-[3px] border-paper bg-paper ${i ? "-ml-2.5" : ""}`}>
          <Image src={`/images/food/${p}.webp`} alt="" fill sizes="120px" quality={70} className="object-cover" />
        </span>
      ))}
    </span>
  );
}

/** The picture on a kiosk tile. */
export function OfferPicture({ offer, category, motif }: { offer: Offer; category: CategoryId; motif?: string }) {
  const box = "block h-44 w-full";
  if (offer.image)
    return (
      <span className={`${box} relative h-56!`}>
        <Image src={offer.image} alt="" fill sizes="(min-width:640px) 40vw, 100vw" quality={80} className="object-cover object-[50%_30%]" />
      </span>
    );
  switch (category) {
    case "catering":
      return (
        <span className={`${box} leaf-table grid! place-items-center`}>
          <Mains id={offer.id} className="h-16 lg:h-12 2xl:h-16" />
        </span>
      );
    case "venue":
      return (
        <span className={`${box} relative h-56!`}>
          <Image
            src={offer.id === "opal" ? "/images/events/hall-set.webp" : "/images/suppliers/photo.webp"}
            alt=""
            fill
            sizes="(min-width:640px) 40vw, 100vw"
            quality={80}
            className={`object-cover ${offer.id === "opal" ? "object-[50%_58%]" : "object-[50%_62%]"}`}
          />
        </span>
      );
    case "style":
      return <Scene ids={["opal", offer.id, ...(motif ? [motif] : [])]} className={box} />;
    case "chairs":
      return <ChairPicture id={offer.id} className={box} />;
    case "motif":
      return (
        <span className={`${box} flex! h-28!`} aria-hidden>
          {offer.swatch?.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}
        </span>
      );
    case "photo":
      return (
        <Crop box="0 0 420 180" bg="#dfe5da" className={box}>
          {Array.from({ length: CAMERAS[offer.id] ?? 1 }, (_, i, n = CAMERAS[offer.id] ?? 1) => (
            <g key={i} transform={`translate(${210 + (i - (n - 1) / 2) * 52 - 612} ${i % 2 ? -200 : -214})`}>
              <Tripod />
            </g>
          ))}
        </Crop>
      );
    case "coffee":
      return <Crop box="600 190 230 185" bg={offer.id === "coffee-premium" ? "#ead9b5" : "#dfe5da"} className={box}><Coffee c={NEUTRAL} /></Crop>;
    case "bar":
      return <Crop box="110 190 205 180" bg={{ "bar-classic": "#dfe5da", "bar-signature": "#ead9b5" }[offer.id] ?? "#24503f"} className={box}><Bar c={NEUTRAL} /></Crop>;
    case "lights":
      return <Scene ids={["opal", "style-classic", offer.id]} className={box} />;
    default:
      return null;
  }
}

const Crop = ({ box, bg, className, children }: { box: string; bg: string; className: string; children: React.ReactNode }) => (
  <svg viewBox={box} className={className} style={{ background: bg }} aria-hidden>
    {children}
  </svg>
);
