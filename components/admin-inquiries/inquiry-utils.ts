import type { InquiryRecord, InquiryStatus } from "../../lib/store";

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
