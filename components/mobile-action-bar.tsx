"use client";

import { useEffect, useState } from "react";
import { Phone, MessageCircle, CalendarCheck, ShoppingBag } from "lucide-react";
import { useCart } from "./cart/cart-context";
import type { SiteContent } from "@/lib/content-schema";

/** Thumb-reach actions on phones, shown once the hero is out of view. */
export function MobileActionBar({ business }: { business: SiteContent["business"] }) {
  const [show, setShow] = useState(false);
  const cart = useCart();

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const item = "flex flex-1 flex-col items-center justify-center gap-1 py-2.5 text-[0.7rem]";
  return (
    <nav
      aria-label="Quick actions"
      className={`fixed inset-x-3 bottom-3 z-40 flex overflow-hidden rounded-2xl border border-white/10 bg-night/90 text-cream shadow-2xl backdrop-blur-xl transition duration-500 pb-[env(safe-area-inset-bottom)] lg:hidden ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[130%] opacity-0"
      }`}
    >
      <a href={business.phoneHref} className={item} tabIndex={show ? 0 : -1}>
        <Phone className="size-[18px]" aria-hidden /> Call
      </a>
      <a href={business.messenger} target="_blank" rel="noopener" className={`${item} border-x border-white/10`} tabIndex={show ? 0 : -1}>
        <MessageCircle className="size-[18px]" aria-hidden /> Messenger
      </a>
      {cart.items.length > 0 && (
        <button type="button" onClick={() => cart.setOpen(true)} className={`${item} relative border-r border-white/10`} tabIndex={show ? 0 : -1}>
          <ShoppingBag className="size-[18px]" aria-hidden /> My event
          <span className="absolute right-[calc(50%-1.35rem)] top-1.5 grid min-w-4 place-items-center rounded-full bg-terracotta px-1 text-[0.6rem] font-semibold leading-4">
            {cart.items.length}
          </span>
        </button>
      )}
      <a href="#inquire" className={`${item} bg-terracotta font-medium`} tabIndex={show ? 0 : -1}>
        <CalendarCheck className="size-[18px]" aria-hidden /> Check date
      </a>
    </nav>
  );
}
