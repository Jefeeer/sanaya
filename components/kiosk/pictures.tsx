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
  switch (category) {
    case "catering":
      return (
        <span className={`${box} leaf-table grid! place-items-center`}>
          <Mains id={offer.id} className="h-16 xl:h-14 2xl:h-16" />
        </span>
      );
    case "venue":
      return (
        <span className={`${box} relative h-56!`}>
          <Image
            src={offer.id === "opal" ? "/images/venue/hall.webp" : "/images/venue/pool.webp"}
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
    case "host":
      return <HostPicture id={offer.id} className={`${box} h-56!`} />;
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

const HOSTS: Record<string, { wall: string; top: string; trim: string; hair: string }> = {
  "host-storyteller": { wall: "#dfe5da", top: "#fbf6e6", trim: "#d9c48f", hair: "M-27 -4C-30 -42 30 -44 27 -4C20 -22 -12 -24 -27 -4Z" },
  "host-hype": { wall: "#dcc79c", top: "#24503f", trim: "#f4ead2", hair: "M-28 -2C-40 -38 -14 -52 0 -46C16 -54 40 -36 28 -2C22 -20 10 -28 -4 -26C-14 -26 -24 -18 -28 -2Z" },
  "host-classic": { wall: "#24503f", top: "#1b2a23", trim: "#fbfbf8", hair: "M-27 30C-36 -46 36 -46 27 30L21 26C24 -8 12 -24 -6 -22C-20 -18 -22 0 -21 26Z" },
};

/** An illustrated emcee at the microphone. `talking` moves the mouth, arm and sound rings. */
export function HostPicture({ id, talking = false, className = "" }: { id: string; talking?: boolean; className?: string }) {
  const h = HOSTS[id] ?? HOSTS["host-storyteller"];
  return (
    <svg viewBox="0 0 320 260" preserveAspectRatio="xMidYMax slice" className={`block ${className}`} style={{ background: h.wall }} aria-hidden data-talking={talking || undefined}>
      <path d="M0 0H320V20Q240 78 160 24Q80 78 0 20Z" fill="#dcb56a" opacity=".8" />
      <path d="M0 0H320V8Q240 50 160 8Q80 50 0 8Z" fill="#fff" opacity=".55" />
      <circle cx="160" cy="150" r="96" fill="#fff" opacity=".16" />
      <path d="M84 260C84 204 112 190 160 188C208 190 236 204 236 260Z" fill={h.top} />
      <path d="M142 188L160 214L178 188L160 180Z" fill="#a9714b" />
      <path d="M160 214V260M142 190L160 214L178 190" stroke={h.trim} strokeWidth="4" fill="none" />
      <path d="M150 164H170V194Q160 202 150 194Z" fill="#a9714b" />
      <g transform="translate(160 138)">
        <ellipse rx="27" ry="33" fill="#c0855c" />
        <path d={h.hair} fill="#1c1512" />
        <circle cx="-10" cy="-2" r="2.8" fill="#1c1512" />
        <circle cx="10" cy="-2" r="2.8" fill="#1c1512" />
        <path d="M-15 -9Q-10 -12 -5 -9M5 -9Q10 -12 15 -9" stroke="#1c1512" strokeWidth="2" fill="none" />
        <path className="host-mouth" d="M-9 13Q0 24 9 13Q0 15 -9 13Z" fill="#fff" stroke="#7a2f22" strokeWidth="2" />
      </g>
      <g className="host-arm">
        <path d="M226 252Q236 214 188 184" stroke={h.top} strokeWidth="24" strokeLinecap="round" fill="none" />
        <circle cx="188" cy="182" r="11" fill="#c0855c" />
        <path d="M192 192L180 166" stroke="#333b36" strokeWidth="8" strokeLinecap="round" />
        <circle cx="178" cy="162" r="9.5" fill="#6d7872" />
      </g>
      {talking && (
        <g fill="none" stroke={h.trim} strokeWidth="4" strokeLinecap="round" className="host-sound">
          <path d="M214 130Q226 144 214 158" />
          <path d="M228 120Q246 144 228 168" />
          <path d="M242 110Q266 144 242 178" />
        </g>
      )}
    </svg>
  );
}
