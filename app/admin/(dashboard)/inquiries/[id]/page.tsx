import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MessageCircle, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getInquiry } from "@/lib/store";
import { card, PageHeader } from "@/components/admin/ui";
import { InquiryEditor } from "@/components/admin-inquiries/inquiry-editor";
import { StatusBadge } from "@/components/admin-inquiries/status-badge";
import { formatEventDate, formatManilaTimestamp } from "@/components/admin-inquiries/inquiry-utils";

export const metadata = { title: "Inquiry details" };

export default async function InquiryDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const inquiry = await getInquiry(id);
  if (!inquiry) notFound();
  const viber = `viber://chat?number=${encodeURIComponent(inquiry.phone)}`;

  const details = [
    ["Event type", inquiry.eventType], ["Preferred date", formatEventDate(inquiry.date)],
    ["Alternate date", inquiry.altDate ? formatEventDate(inquiry.altDate) : "Not provided"],
    ["Estimated guests", inquiry.guests.toLocaleString("en-PH")], ["Budget", inquiry.budget || "Not provided"],
    ["Package", inquiry.packageId || "Not selected"], ["Preferred contact", inquiry.contactVia || "Not specified"],
    ["Received", formatManilaTimestamp(inquiry.createdAt)], ["Last updated", formatManilaTimestamp(inquiry.updatedAt)],
  ];

  return (
    <>
      <Link href="/admin/inquiries" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4" aria-hidden /> Back to inquiries</Link>
      <PageHeader title={inquiry.name} description={`${inquiry.eventType} · ${formatEventDate(inquiry.date)}`}><StatusBadge status={inquiry.status} /></PageHeader>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(300px,.75fr)]">
        <div className="space-y-6">
          <section className={`${card} p-4 sm:p-6`}>
            <h2 className="text-base font-medium">Inquiry details</h2>
            <dl className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
              {details.map(([label, value]) => <div key={label}><dt className="text-xs text-muted">{label}</dt><dd className="mt-1 break-words text-sm">{value}</dd></div>)}
            </dl>
            <div className="mt-6 border-t border-ink/10 pt-5"><p className="text-xs text-muted">Message</p><p className="mt-1 whitespace-pre-wrap text-sm">{inquiry.message || "No message provided."}</p></div>
          </section>

          <section className={`${card} p-4 sm:p-6`}>
            <h2 className="text-base font-medium">Contact</h2>
            <p className="mt-2 break-all text-sm text-muted">{inquiry.email} · {inquiry.phone}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              <a href={`tel:${inquiry.phone}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink/15 px-4 text-sm hover:border-moss"><Phone className="size-4" aria-hidden /> Call</a>
              <a href={`mailto:${inquiry.email}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink/15 px-4 text-sm hover:border-moss"><Mail className="size-4" aria-hidden /> Email</a>
              <a href={viber} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink/15 px-4 text-sm hover:border-moss"><MessageCircle className="size-4" aria-hidden /> Viber</a>
            </div>
          </section>
        </div>
        <InquiryEditor inquiry={inquiry} />
      </div>
    </>
  );
}
