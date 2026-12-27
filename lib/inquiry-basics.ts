/** Shared with the browser, so keep this file free of Zod: importing lib/validators.ts from a client component ships the whole library. */

export const EVENT_TYPES = ["Wedding", "Debut / Birthday", "Corporate / Team event", "Intimate celebration", "Other"] as const;

/** Today's date in Manila as YYYY-MM-DD (the venue's calendar, not the server's). */
export function manilaToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(now);
}
