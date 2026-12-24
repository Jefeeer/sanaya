"use client";

import { createContext, use, useEffect, useMemo, useState } from "react";
import { TO_QUOTE, findOffer, parseCartLines, resolveCart, type CartLine, type Selection } from "@/lib/offers";

type Stored = { lines: CartLine[]; guests: number | null };

type Cart = {
  lines: CartLine[];
  guests: number | null;
  items: Selection[];
  total: number;
  /** Picks that still need a price from Sanaya, so the total does not include them. */
  toQuote: number;
  /** False until the saved cart has been read from this browser. */
  ready: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  has: (id: string) => boolean;
  qtyOf: (id: string) => number | undefined;
  add: (id: string, qty?: number) => void;
  /** Replace everything with a ready-made set. */
  load: (ids: string[]) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  setGuests: (guests: number | null) => void;
  clear: () => void;
};

const KEY = "sanaya:cart:v1";
const CartContext = createContext<Cart | null>(null);

/** The visitor's picks (packages, catering, suppliers). Kept in localStorage; prices always come from lib/offers. */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<Stored>({ lines: [], guests: null });
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Stored> | null;
      if (saved) {
        const guests = typeof saved.guests === "number" && saved.guests > 0 ? saved.guests : null;
        setState({ lines: parseCartLines(JSON.stringify(saved.lines ?? [])), guests });
      }
    } catch {
      // Corrupt or blocked storage: start with an empty cart.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Private mode or full storage: the cart still works for this visit.
    }
  }, [state, loaded]);

  const cart = useMemo<Cart>(() => {
    const { items, total } = resolveCart(state.lines, state.guests);
    const sameSlot = (a: string, b: string) => {
      const ca = findOffer(a)?.category;
      return a === b || (ca?.pick === "one" && findOffer(b)?.category.id === ca.id);
    };
    return {
      lines: state.lines,
      guests: state.guests,
      items,
      total,
      toQuote: items.filter((i) => i.detail === TO_QUOTE).length,
      ready: loaded,
      open,
      setOpen,
      has: (id) => state.lines.some((l) => l.id === id),
      qtyOf: (id) => state.lines.find((l) => l.id === id)?.qty,
      // Venue, catering, photo package, coffee and bar are one-per-event: a new pick replaces the old one.
      add: (id, qty) => setState((s) => ({ ...s, lines: [...s.lines.filter((l) => !sameSlot(id, l.id)), qty ? { id, qty } : { id }] })),
      load: (ids) => setState((s) => ({ ...s, lines: ids.map((id) => ({ id })) })),
      remove: (id) => setState((s) => ({ ...s, lines: s.lines.filter((l) => l.id !== id) })),
      setQty: (id, qty) => setState((s) => ({ ...s, lines: s.lines.map((l) => (l.id === id ? { id, qty } : l)) })),
      setGuests: (guests) => setState((s) => ({ ...s, guests: guests && guests > 0 ? Math.min(Math.round(guests), 5000) : null })),
      clear: () => setState({ lines: [], guests: null }),
    };
  }, [state, open, loaded]);

  return <CartContext value={cart}>{children}</CartContext>;
}

export function useCart() {
  const cart = use(CartContext);
  if (!cart) throw new Error("useCart must be used inside <CartProvider>");
  return cart;
}
