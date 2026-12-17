"use client";

import { useEffect } from "react";
import { useCart } from "./cart-context";

/** On the thank-you page: the selections went out with the inquiry, so start fresh. */
export function ClearCart() {
  const { clear } = useCart();
  useEffect(() => clear(), [clear]);
  return null;
}
