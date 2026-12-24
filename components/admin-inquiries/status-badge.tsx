import type { InquiryStatus } from "@/lib/store";

export const statusStyle: Record<InquiryStatus, { label: string; badge: string; dot: string; bar: string }> = {
  new: { label: "New", badge: "bg-[#a34a30]/10 text-[#a34a30] ring-[#a34a30]/20", dot: "bg-[#a34a30]", bar: "bg-[#a34a30]" },
  contacted: { label: "Contacted", badge: "bg-marigold/15 text-[#7a5f2c] ring-marigold/30", dot: "bg-marigold", bar: "bg-marigold" },
  booked: { label: "Booked", badge: "bg-leaf/10 text-leaf-deep ring-leaf/20", dot: "bg-leaf", bar: "bg-leaf" },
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
