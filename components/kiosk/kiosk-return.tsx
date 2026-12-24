"use client";

import { useEffect } from "react";
import { KIOSK_KEY } from "./kiosk";

/** Thank-you page on the venue tablet: go back to the idle screen for the next guest. */
export function KioskReturn() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(KIOSK_KEY) !== "1") return;
      localStorage.removeItem("sanaya:builder:v1");
    } catch {
      return;
    }
    const timer = setTimeout(() => window.location.replace("/customize"), 20_000);
    return () => clearTimeout(timer);
  }, []);
  return null;
}
