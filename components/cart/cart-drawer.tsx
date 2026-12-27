"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ShoppingBag, Trash2, X } from "lucide-react";
import { CATEGORIES, GARNET_COVERS, RESERVATION_FEE, findOffer, peso, priceLine } from "@/lib/offers";
import { btn } from "../ui";
import { useCart } from "./cart-context";

/** "Your event": the cart, as a right-side panel. A native <dialog> gives focus trapping, Esc and inert background. */
export function CartDrawer() {
  const cart = useCart();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (cart.open && !d.open) d.showModal();
    if (!cart.open && d.open) d.close();
  }, [cart.open]);

  const groups = CATEGORIES.map((c) => ({ ...c, items: cart.items.filter((i) => i.category === c.id) })).filter((g) => g.items.length);
  const needsGuests = !cart.guests && cart.items.some((i) => findOffer(i.id)?.offer.price.type === "perGuest");
  const garnetOverlap = cart.has("garnet") && cart.items.some((i) => GARNET_COVERS.has(i.category));

  // The kiosk has its own "send" step; everywhere else the form is on the landing page.
  const inKiosk = usePathname() === "/customize";
  const send = { onClick: () => cart.setOpen(false), className: `${btn.primary} mt-4 w-full`, children: "Send these to Sanaya" };

  return (
    <dialog
      ref={ref}
      aria-labelledby="cart-title"
      onClose={() => cart.setOpen(false)}
      onClick={(e) => e.target === e.currentTarget && cart.setOpen(false)}
      className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-none bg-paper p-0 text-ink shadow-2xl backdrop:bg-night/55 backdrop:backdrop-blur-[2px] open:animate-[drawer-in_.32s_var(--ease-soft)] sm:w-[min(460px,100vw)] sm:rounded-l-3xl"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 py-4 sm:px-6">
          <div>
            <h2 id="cart-title" className="font-display text-2xl">Your event</h2>
            <p className="text-xs text-muted">{cart.items.length ? `${cart.items.length} selected` : "Nothing selected yet"}</p>
          </div>
          <button type="button" onClick={() => cart.setOpen(false)} className="grid size-11 place-items-center rounded-full hover:bg-ink/5" aria-label="Close">
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
          <label className="flex items-center justify-between gap-4 rounded-2xl bg-mist/60 p-4 text-sm" htmlFor="cart-guests">
            <span>
              <span className="block font-medium">How many guests?</span>
              <span className="block text-xs text-muted">Used to price catering and size each package</span>
            </span>
            <input
              id="cart-guests"
              type="number"
              inputMode="numeric"
              min={1}
              max={5000}
              placeholder="150"
              value={cart.guests ?? ""}
              onChange={(e) => cart.setGuests(e.target.value ? Number(e.target.value) : null)}
              className="h-11 w-24 rounded-xl border border-ink/55 bg-white px-3 text-right tabular-nums outline-none focus:border-leaf focus:ring-4 focus:ring-leaf/10"
            />
          </label>

          {groups.length === 0 ? (
            <div className="mt-10 text-center">
              <ShoppingBag className="mx-auto size-8 text-ink/25" aria-hidden />
              <p className="mt-3 text-muted">Add catering, the venue or suppliers to see an estimate.</p>
              <Link href="/customize" onClick={() => cart.setOpen(false)} className={`${btn.primary} mt-5`}>
                Create your event
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              {groups.map((g) => (
                <section key={g.id} aria-label={g.title}>
                  <p className="text-xs uppercase tracking-wider text-muted">
                    {g.title} <span className="normal-case tracking-normal">· {g.provider}</span>
                  </p>
                  <ul className="mt-2 divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white/70">
                    {g.items.map((item) => {
                      const offer = findOffer(item.id)!.offer;
                      const p = offer.price;
                      const priced = priceLine(offer, cart.qtyOf(item.id), cart.guests);
                      const extra = p.type === "tiers" && item.detail.includes("+") ? item.detail.slice(item.detail.indexOf("+")) : "";
                      return (
                        <li key={item.id} className="flex items-start gap-3 p-3.5">
                          <div className="min-w-0 flex-1">
                            <p className="font-medium">{item.name}</p>
                            {p.type === "tiers" ? (
                              <select
                                aria-label={`${item.name}: ${p.unit}`}
                                value={priced.qty}
                                onChange={(e) => cart.setQty(item.id, Number(e.target.value))}
                                className="mt-1.5 min-h-11 max-w-full rounded-lg border border-ink/55 bg-white px-2.5 text-xs"
                              >
                                {p.tiers.map((t) => (
                                  <option key={t.qty} value={t.qty}>
                                    {t.qty} {p.unit} · {peso(t.amount)}
                                  </option>
                                ))}
                              </select>
                            ) : null}
                            {(p.type === "tiers" ? extra : item.detail) && <p className="mt-1 text-xs text-muted">{p.type === "tiers" ? extra : item.detail}</p>}
                          </div>
                          <p className="shrink-0 pt-0.5 text-sm tabular-nums">{item.amount ? peso(item.amount) : "—"}</p>
                          <button
                            type="button"
                            onClick={() => cart.remove(item.id)}
                            className="-mr-1.5 -mt-1 grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-red-50 hover:text-red-800"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 className="size-4" aria-hidden />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
              {garnetOverlap && (
                <p className="rounded-xl bg-marigold/10 p-3 text-xs leading-relaxed text-ink/80">
                  Garnet already includes catering, a host, photo &amp; video and most suppliers. Anything else you add here is treated as an upgrade, and we will
                  adjust your quote.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-ink/10 bg-paper px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm text-muted">Estimated total</span>
            <span className="font-display text-3xl tabular-nums">{peso(cart.total)}</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            {cart.toQuote > 0 && `Plus ${cart.toQuote} to be priced in your quote. `}
            {needsGuests && <strong className="font-medium text-leaf-deep">Add your guest count to price catering. </strong>}
            An estimate only: we confirm prices and availability for your date. A {peso(RESERVATION_FEE)} reservation fee secures your date.
          </p>
          {cart.items.length > 0 && (
            inKiosk ? <Link href="/customize?at=send" {...send} /> : <a href="/#inquire" {...send} />
          )}
        </div>
      </div>
    </dialog>
  );
}

/** Header icon with the number of selections. */
export function CartButton({ className = "" }: { className?: string }) {
  const cart = useCart();
  const n = cart.items.length;
  return (
    <button
      type="button"
      onClick={() => cart.setOpen(true)}
      className={`relative grid size-11 place-items-center rounded-full transition hover:bg-current/10 ${className}`}
      aria-label={n ? `Your event: ${n} selected` : "Your event"}
    >
      <ShoppingBag className="size-5" aria-hidden />
      {n > 0 && (
        <span className="absolute right-1 top-1 grid min-w-[1.15rem] place-items-center rounded-full bg-leaf px-1 text-[0.65rem] font-semibold leading-[1.15rem] text-white">
          {n}
        </span>
      )}
    </button>
  );
}

/** Desktop: a running total in the corner once something is selected (phones use the quick-actions bar). */
export function CartBar() {
  const cart = useCart();
  const kiosk = usePathname() === "/customize"; // it shows its own total
  if (kiosk || !cart.items.length || cart.open) return null;
  return (
    <button
      type="button"
      onClick={() => cart.setOpen(true)}
      className="fixed bottom-6 right-6 z-40 hidden animate-[fade-in_.3s_ease] items-center gap-4 rounded-2xl bg-ink py-3 pl-5 pr-4 text-left text-paper transition-colors hover:bg-leaf lg:inline-flex"
    >
      <span className="leading-tight">
        <span className="block text-sm text-paper/75">Your event, {cart.items.length} picked</span>
        <span className="block font-display text-xl font-semibold tabular-nums">{peso(cart.total)}</span>
      </span>
      <ArrowRight className="size-5" aria-hidden />
    </button>
  );
}
