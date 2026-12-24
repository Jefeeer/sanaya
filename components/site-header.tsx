"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, MessageCircle, Phone } from "lucide-react";
import type { SiteContent } from "@/lib/content-schema";
import { btn } from "./ui";
import { Logo } from "./logo";
import { CartButton } from "./cart/cart-drawer";

export function SiteHeader({ business, nav }: { business: SiteContent["business"]; nav: SiteContent["nav"] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-ink/10 bg-paper text-ink">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8 lg:h-20">
        <a href="/#top" className="flex min-h-11 shrink-0 items-center" aria-label={`${business.name} home`}>
          <Logo preload className="text-[1rem] lg:text-[1.2rem]" />
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1 text-base">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="inline-flex min-h-11 items-center px-3.5 underline-offset-8 transition-colors hover:text-leaf hover:underline">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <CartButton />
          <Link href="/customize" className={`${btn.primary} hidden! sm:inline-flex!`}>
            Create your event
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-lg lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" hidden={!open} className="h-[calc(100dvh-4rem)] overflow-y-auto bg-mist px-5 pb-10 pt-6 sm:px-8 lg:hidden">
        <nav aria-label="Mobile">
          <ul>
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} onClick={() => setOpen(false)} className="block py-2.5 font-display text-2xl font-medium">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-8 grid gap-3">
          <Link href="/customize" className={btn.primary}>
            Create your event
          </Link>
          <div className="grid grid-cols-2 gap-3">
            <a href={business.messenger} target="_blank" rel="noopener" className={`${btn.outline} px-3!`}>
              <MessageCircle className="size-4" aria-hidden /> Messenger
            </a>
            <a href={business.phoneHref} className={`${btn.outline} px-3!`}>
              <Phone className="size-4" aria-hidden /> Call
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
