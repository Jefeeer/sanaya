import Link from "next/link";
import { Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { INQUIRY_STATUSES, listInquiries } from "@/lib/store";
import { PageHeader, card, field } from "@/components/admin/ui";
import { StatusBadge } from "@/components/admin-inquiries/status-badge";
import { filterInquiries, formatEventDate, formatManilaTimestamp, statusCounts } from "@/components/admin-inquiries/inquiry-utils";

export const metadata = { title: "Inquiries" };

type SearchParams = Promise<{ status?: string; q?: string }>;

export default async function InquiriesPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const inquiries = await listInquiries();
  const validStatus = INQUIRY_STATUSES.includes(params.status as (typeof INQUIRY_STATUSES)[number]) ? params.status : "all";
  const query = params.q ?? "";
  const filtered = filterInquiries(inquiries, validStatus, query);
  const counts = statusCounts(inquiries);
  const tabs = ["all", ...INQUIRY_STATUSES] as const;

  return (
    <>
      <PageHeader title="Inquiries" description="Review new leads, follow up, and turn confirmed events into bookings." />

      <div className="mb-5 space-y-3">
        <nav aria-label="Filter inquiries by status" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex min-w-max gap-2 pb-1">
            {tabs.map((status) => {
              const active = validStatus === status;
              const href = `/admin/inquiries?status=${status}${query ? `&q=${encodeURIComponent(query)}` : ""}`;
              return (
                <li key={status}>
                  <Link href={href} aria-current={active ? "page" : undefined} className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm capitalize ${active ? "border-moss bg-moss text-cream" : "border-ink/10 bg-white/70 hover:border-moss/40"}`}>
                    {status}<span className={`text-xs ${active ? "text-cream/70" : "text-muted"}`}>{counts[status]}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <form className="flex max-w-xl gap-2" action="/admin/inquiries">
          <input type="hidden" name="status" value={validStatus} />
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search by name, email, or phone</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input name="q" defaultValue={query} className={`${field} mt-0 min-h-11 pl-10`} placeholder="Search name, email, or phone" />
          </label>
          <button className="min-h-11 rounded-full bg-moss px-5 text-sm text-cream hover:bg-moss-deep">Search</button>
        </form>
      </div>

      {!filtered.length ? (
        <div className={`${card} px-5 py-12 text-center`}>
          <p className="text-sm text-muted">No inquiries match this view.</p>
        </div>
      ) : (
        <>
          <ul className="space-y-3 sm:hidden">
            {filtered.map((inquiry) => (
              <li key={inquiry.id}>
                <Link href={`/admin/inquiries/${inquiry.id}`} className={`${card} block min-h-11 p-4 transition hover:border-moss/40`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0"><p className="truncate font-medium">{inquiry.name}</p><p className="mt-0.5 text-sm text-muted">{inquiry.eventType}</p></div>
                    <StatusBadge status={inquiry.status} />
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div><dt className="text-xs text-muted">Event date</dt><dd>{formatEventDate(inquiry.date)}</dd></div>
                    <div><dt className="text-xs text-muted">Guests</dt><dd>{inquiry.guests.toLocaleString("en-PH")}</dd></div>
                    <div className="col-span-2"><dt className="text-xs text-muted">Received</dt><dd>{formatManilaTimestamp(inquiry.createdAt)}</dd></div>
                  </dl>
                </Link>
              </li>
            ))}
          </ul>

          <div className={`${card} hidden overflow-x-auto sm:block`}>
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-ink/10 text-xs text-muted"><tr><th className="px-5 py-3 font-medium">Contact</th><th className="px-4 py-3 font-medium">Event</th><th className="px-4 py-3 font-medium">Date</th><th className="px-4 py-3 font-medium">Guests</th><th className="px-4 py-3 font-medium">Status</th><th className="px-5 py-3 font-medium">Received</th></tr></thead>
              <tbody className="divide-y divide-ink/10">
                {filtered.map((inquiry) => (
                  <tr key={inquiry.id} className="transition hover:bg-linen/40">
                    <td className="p-0"><Link href={`/admin/inquiries/${inquiry.id}`} className="block px-5 py-4"><span className="block font-medium">{inquiry.name}</span><span className="block text-xs text-muted">{inquiry.email}</span></Link></td>
                    <td className="px-4 py-4">{inquiry.eventType}</td><td className="whitespace-nowrap px-4 py-4">{formatEventDate(inquiry.date)}</td><td className="px-4 py-4 tabular-nums">{inquiry.guests.toLocaleString("en-PH")}</td><td className="px-4 py-4"><StatusBadge status={inquiry.status} /></td><td className="whitespace-nowrap px-5 py-4 text-xs text-muted">{formatManilaTimestamp(inquiry.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
