import Link from "next/link";
import { CalendarCheck, Mail, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listInquiries, type InquiryRecord } from "@/lib/store";
import { manilaToday } from "@/lib/validators";
import { PageHeader, card } from "@/components/admin/ui";
import { formatEventDate, splitBookings } from "@/components/admin-inquiries/inquiry-utils";

export const metadata = { title: "Bookings" };

export default async function BookingsPage() {
  await requireAdmin();
  const { upcoming, past } = splitBookings(await listInquiries(), manilaToday());
  return (
    <>
      <PageHeader title="Bookings" description="Confirmed events, organized by event date." />
      <BookingSection title="Upcoming" records={upcoming} empty="No upcoming bookings yet." />
      <div className="mt-10"><BookingSection title="Past" records={past} empty="Past bookings will appear here." muted /></div>
    </>
  );
}

function BookingSection({ title, records, empty, muted = false }: { title: string; records: InquiryRecord[]; empty: string; muted?: boolean }) {
  return (
    <section>
      <div className="mb-3 flex items-center gap-2"><CalendarCheck className={`size-5 ${muted ? "text-muted" : "text-terracotta"}`} aria-hidden /><h2 className="text-lg">{title}</h2><span className="text-sm text-muted">{records.length}</span></div>
      {!records.length ? <div className={`${card} px-5 py-10 text-sm text-muted`}>{empty}</div> : (
        <ul className="grid gap-3 xl:grid-cols-2">
          {records.map((record) => (
            <li key={record.id}>
              <Link href={`/admin/inquiries/${record.id}`} className={`${card} grid min-h-11 gap-4 p-4 transition hover:border-moss/40 sm:grid-cols-[9rem_1fr] sm:p-5 ${muted ? "opacity-75" : ""}`}>
                <div><p className="text-xs uppercase tracking-[.15em] text-muted">Event date</p><p className="mt-1 font-medium text-terracotta-deep">{formatEventDate(record.date)}</p></div>
                <div className="min-w-0 sm:border-l sm:border-ink/10 sm:pl-5"><p className="truncate font-medium">{record.name}</p><p className="mt-0.5 text-sm text-muted">{record.eventType} · {record.guests.toLocaleString("en-PH")} guests</p><p className="mt-2 text-sm">Package: {record.packageId || "Not selected"}</p><div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted"><span className="inline-flex items-center gap-1"><Phone className="size-3.5" aria-hidden />{record.phone}</span><span className="inline-flex min-w-0 items-center gap-1"><Mail className="size-3.5 shrink-0" aria-hidden /><span className="truncate">{record.email}</span></span></div></div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
