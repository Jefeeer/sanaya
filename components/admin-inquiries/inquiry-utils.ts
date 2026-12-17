import type { InquiryRecord, InquiryStatus } from "../../lib/store";

/** Name of the venue package the client picked on the website, if any. */
export const venuePackage = (i: { selections?: { category: string; name: string }[] }) => i.selections?.find((s) => s.category === "venue")?.name;

export function filterInquiries(records: InquiryRecord[], status?: string, query = "") {
  const normalized = query.trim().toLowerCase();
  return records.filter((record) => {
    const statusMatches = !status || status === "all" || record.status === status;
    const queryMatches =
      !normalized ||
      [record.name, record.email, record.phone].some((value) => value.toLowerCase().includes(normalized));
    return statusMatches && queryMatches;
  });
}

export function statusCounts(records: InquiryRecord[]): Record<"all" | InquiryStatus, number> {
  return records.reduce(
    (counts, record) => {
      counts.all += 1;
      counts[record.status] += 1;
      return counts;
    },
    { all: 0, new: 0, contacted: 0, booked: 0, closed: 0 },
  );
}

export function splitBookings(records: InquiryRecord[], today: string) {
  const booked = records.filter((record) => record.status === "booked");
  return {
    upcoming: booked.filter((record) => record.date >= today).sort((a, b) => a.date.localeCompare(b.date)),
    past: booked.filter((record) => record.date < today).sort((a, b) => b.date.localeCompare(a.date)),
  };
}

export function formatManilaTimestamp(iso: string) {
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function formatEventDate(ymd: string) {
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${ymd}T00:00:00Z`));
}

const DAY = 86_400_000;

/** Whole days from one YYYY-MM-DD to another (negative when `to` is earlier). */
export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);
}

export function countdownLabel(days: number) {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  return days > 0 ? `In ${days} days` : `${-days} days ago`;
}

export function timeAgo(iso: string, now = new Date()) {
  const mins = Math.floor((now.getTime() - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (mins < 60 * 24) return `${Math.floor(mins / 60)}h ago`;
  if (mins < 60 * 24 * 30) return `${Math.floor(mins / (60 * 24))}d ago`;
  return formatManilaTimestamp(iso).split(",")[0];
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

/** Groups records (already sorted by date) under "Month YYYY" labels, keeping order. */
export function groupByMonth<T extends { date: string }>(records: T[]) {
  const groups: { key: string; label: string; items: T[] }[] = [];
  for (const r of records) {
    const key = r.date.slice(0, 7);
    let g = groups[groups.length - 1];
    if (!g || g.key !== key) {
      const label = new Intl.DateTimeFormat("en-PH", { timeZone: "UTC", month: "long", year: "numeric" }).format(new Date(`${key}-01T00:00:00Z`));
      groups.push((g = { key, label, items: [] }));
    }
    g.items.push(r);
  }
  return groups;
}
