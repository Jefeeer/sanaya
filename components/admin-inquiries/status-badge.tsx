import type { InquiryStatus } from "@/lib/store";

const styles: Record<InquiryStatus, string> = {
  new: "bg-terracotta/15 text-terracotta-deep",
  contacted: "bg-gold/20 text-ink",
  booked: "bg-moss/15 text-moss-deep",
  closed: "bg-ink/10 text-muted",
};

export function StatusBadge({ status }: { status: InquiryStatus }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${styles[status]}`}>{status}</span>;
}
