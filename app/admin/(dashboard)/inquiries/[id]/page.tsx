import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getInquiry } from "@/lib/store";
import { manilaToday } from "@/lib/validators";
import { InquiryDetailView } from "@/components/admin-inquiries/inquiry-detail";

export const metadata = { title: "Inquiry details" };

export default async function InquiryDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const inquiry = await getInquiry(id);
  if (!inquiry) notFound();
  return (
    <>
      <Link href="/admin/inquiries" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> All inquiries
      </Link>
      <h1 className="sr-only">Inquiry from {inquiry.name}</h1>
      <InquiryDetailView inquiry={inquiry} today={manilaToday()} />
    </>
  );
}
