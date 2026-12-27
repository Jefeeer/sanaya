"use client";

export type Prefill = Partial<Record<"eventType" | "date" | "guests" | "message", string>>;

export const PREFILL_EVENT = "sanaya:prefill";

/** Fill the inquiry form with what the visitor already chose, then glide to it. */
export function prefillInquiry(p: Prefill) {
  window.dispatchEvent(new CustomEvent<Prefill>(PREFILL_EVENT, { detail: p }));
  window.location.hash = "inquire"; // lays out the sections above it (content-visibility in globals.css)
  document.getElementById("inquire")?.scrollIntoView(); // the hash alone does nothing when it is already set
}
