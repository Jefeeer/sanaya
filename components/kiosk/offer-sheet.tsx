"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Minus, Plus, X } from "lucide-react";
import { peso, priceLabel, priceLine, suggestTier, type Category, type Offer } from "@/lib/offers";
import { useCart } from "../cart/cart-context";
import { TierPicker } from "../cart/tier-picker";
import { OfferVideo } from "./offer-video";

/** Everything about one option, with its video. Previous and next move through the others without closing. */
export function OfferSheet({ category, index, onIndex, onClose }: { category: Category; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const offers = category.offers;
  const offer = offers[index];
  // Closing the dialog itself (not just unmounting it) returns focus to the tile.
  const close = () => ref.current?.close();
  const step = (by: number) => onIndex((index + by + offers.length) % offers.length);

  useEffect(() => {
    const d = ref.current;
    if (!d || d.open) return;
    d.showModal();
    d.querySelector<HTMLElement>("#offer-title")?.focus(); // the name, not the "previous" button
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="offer-title"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[94dvh] w-full max-w-none overflow-hidden rounded-t-3xl bg-paper p-0 text-ink backdrop:bg-night/70 motion-safe:open:animate-[sheet-in_.3s_var(--ease-soft)] md:inset-0 md:m-auto md:h-[min(46rem,92dvh)] md:w-[min(64rem,94vw)] md:rounded-3xl"
    >
      <div className="absolute right-3 top-3 z-10 flex gap-2">
        {offers.length > 1 && (
          <>
            <RoundButton label="Previous option" onClick={() => step(-1)}>
              <ChevronLeft className="size-6" aria-hidden />
            </RoundButton>
            <RoundButton label="Next option" onClick={() => step(1)}>
              <ChevronRight className="size-6" aria-hidden />
            </RoundButton>
          </>
        )}
        <RoundButton label="Close details" onClick={close}>
          <X className="size-6" aria-hidden />
        </RoundButton>
      </div>
      <SheetBody key={offer.id} offer={offer} category={category} close={close} />
    </dialog>
  );
}

const RoundButton = ({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) => (
  <button type="button" onClick={onClick} aria-label={label} className="grid size-12 place-items-center rounded-full bg-ink text-paper transition-colors hover:bg-leaf">
    {children}
  </button>
);

function SheetBody({ offer, category, close }: { offer: Offer; category: Category; close: () => void }) {
  const cart = useCart();
  const added = cart.has(offer.id);
  const p = offer.price;
  const [picked, setPicked] = useState<number>();
  const tier = p.type === "tiers" ? (cart.qtyOf(offer.id) ?? picked ?? suggestTier(p, cart.guests)) : undefined;
  const priced = priceLine(offer, tier, cart.guests);
  const replaces = category.pick === "one" && !added ? cart.items.find((i) => i.category === category.id) : undefined;
  const pickTier = (qty: number) => {
    setPicked(qty);
    if (added) cart.setQty(offer.id, qty);
  };
  const toggle = () => {
    if (added) return cart.remove(offer.id);
    cart.add(offer.id, picked); // only a tier the client chose; otherwise it follows the guest count
    close();
  };

  return (
    <div className="flex max-h-[94dvh] flex-col overflow-y-auto md:grid md:h-full md:max-h-none md:grid-cols-[1fr_1.15fr] md:overflow-hidden">
      <div className="shrink-0 overflow-hidden bg-mist md:h-full">
        <OfferVideo offer={offer} category={category.id} />
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 px-5 pb-6 pt-6 md:overflow-y-auto md:px-8 md:pt-20">
          <p className="text-muted">
            {category.title}
            {category.sample ? ", sample option" : `, ${category.provider}`}
          </p>
          <h2 id="offer-title" tabIndex={-1} className="mt-1 text-4xl outline-none">
            {offer.name}
          </h2>
          {offer.tagline && <p className="mt-2 text-lg leading-snug">{offer.tagline}</p>}

          <p className={`mt-5 font-display font-semibold tabular-nums text-leaf ${p.type === "quote" ? "text-2xl" : "text-4xl"}`}>
            {p.type === "tiers" ? peso(priced.amount) : priceLabel(offer)}
          </p>
          {p.type === "perGuest" && (
            <p className="mt-1 text-muted">{cart.guests ? `${peso(priced.amount)} for ${cart.guests} guests` : "Add your guest count to see the total."}</p>
          )}
          {p.type === "tiers" && tier !== undefined && (
            <>
              {priced.detail.includes("+") && <p className="mt-1 text-muted">{priced.detail}</p>}
              <TierPicker offer={offer} value={tier} onChange={pickTier} />
            </>
          )}

          {offer.highlights.length > 0 && (
            <ul className="mt-6 space-y-2.5">
              {offer.highlights.map((h) => (
                <li key={h} className="flex gap-3">
                  <Check className="mt-0.5 size-5 shrink-0 text-leaf" aria-hidden />
                  {h}
                </li>
              ))}
            </ul>
          )}

          {offer.includes.map((g, i) => (
            <div key={i} className="mt-6">
              <h3 className="text-xl">{g.title ?? "Everything included"}</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed marker:text-marigold">
                {g.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}

          {category.sample && (
            <p className="mt-6 rounded-xl bg-mist p-4 leading-relaxed">
              A sample option, so you can tell us what you like. Sanaya confirms who is free on your date and the price in your quote.
            </p>
          )}
        </div>

        <div className="sticky bottom-0 border-t border-ink/15 bg-paper px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 md:px-8">
          {replaces && <p className="mb-3 text-sm">This replaces {replaces.name}, your current pick.</p>}
          <button
            type="button"
            onClick={toggle}
            aria-pressed={added}
            className={`inline-flex min-h-16 w-full items-center justify-center gap-2 rounded-xl px-5 text-lg font-semibold transition-colors ${
              added ? "bg-ink text-paper hover:bg-leaf" : "bg-leaf text-white hover:bg-leaf-deep"
            }`}
          >
            {added ? <Minus className="size-5" aria-hidden /> : <Plus className="size-5" aria-hidden />}
            {added ? "Remove from my event" : "Add to my event"}
          </button>
        </div>
      </div>
    </div>
  );
}
