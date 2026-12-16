import type { InquiryStatus } from "@/lib/store";

export const statusStyle: Record<InquiryStatus, { label: string; badge: string; dot: string; bar: string }> = {
  new: { label: "New", badge: "bg-terracotta/10 text-terracotta-deep ring-terracotta/20", dot: "bg-terracotta", bar: "bg-terracotta" },
  contacted: { label: "Contacted", badge: "bg-gold/15 text-[#7a5f2c] ring-gold/30", dot: "bg-gold", bar: "bg-gold" },
  booked: { label: "Booked", badge: "bg-moss/10 text-moss-deep ring-moss/20", dot: "bg-moss", bar: "bg-moss" },
  closed: { label: "Closed", badge: "bg-ink/[.05] text-muted ring-ink/10", dot: "bg-ink/30", bar: "bg-ink/20" },
};

export function StatusBadge({ status }: { status: InquiryStatus }) {
  const s = statusStyle[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${s.badge}`}>
      <span aria-hidden className={`size-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}
