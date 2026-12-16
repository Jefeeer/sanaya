import Link from "next/link";
import { Search, Inbox, X, ChevronRight } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { INQUIRY_STATUSES, listInquiries } from "@/lib/store";
import { manilaToday } from "@/lib/validators";
import { PageHeader, card, Avatar, EmptyState } from "@/components/admin/ui";
import { StatusBadge, statusStyle } from "@/components/admin-inquiries/status-badge";
import { InquiryDrawerController } from "@/components/admin-inquiries/inquiry-drawer";
import { countdownLabel, daysBetween, filterInquiries, formatEventDate, initials, statusCounts, timeAgo } from "@/components/admin-inquiries/inquiry-utils";

export const metadata = { title: "Inquiries" };

type SearchParams = Promise<{ status?: string; q?: string }>;

export default async function InquiriesPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const inquiries = await listInquiries();
  const today = manilaToday();
  const validStatus = INQUIRY_STATUSES.includes(params.status as (typeof INQUIRY_STATUSES)[number]) ? params.status! : "all";
  const query = params.q ?? "";
  const filtered = filterInquiries(inquiries, validStatus, query);
  const counts = statusCounts(inquiries);
  const tabs = ["all", ...INQUIRY_STATUSES] as const;
  const href = (status: string, q = query) => `/admin/inquiries?status=${status}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
  // Rows open a drawer over the list (see InquiryDrawerController); the current filters stay in the URL.
  const openHref = (id: string) => `${href(validStatus)}&open=${id}`;

  return (
    <>
      <PageHeader
        eyebrow="Inbox"
        title="Inquiries"
        description={`${counts.all} total · ${counts.new} new · ${counts.contacted} in conversation. Open one to reply, update its status or add notes.`}
      />

      <div className={`${card} mb-5 p-2 sm:flex sm:items-center sm:gap-3`}>
        <nav aria-label="Filter inquiries by status" className="-mx-2 overflow-x-auto px-2 sm:mx-0 sm:px-0">
          <ul className="flex min-w-max gap-1">
            {tabs.map((status) => {
              const active = validStatus === status;
              return (
                <li key={status}>
                  <Link
                    href={href(status)}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-3.5 text-sm transition ${
                      active ? "bg-night text-cream" : "text-muted hover:bg-linen/70 hover:text-ink"
                    }`}
                  >
                    {status !== "all" && <span aria-hidden className={`size-1.5 rounded-full ${statusStyle[status].dot}`} />}
                    {status === "all" ? "All" : statusStyle[status].label}
                    <span className={`rounded-md px-1.5 text-xs tabular-nums ${active ? "bg-cream/15" : "bg-ink/[.05]"}`}>{counts[status]}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <form className="mt-2 flex sm:ml-auto sm:mt-0 sm:w-80" action="/admin/inquiries" role="search">
          <input type="hidden" name="status" value={validStatus} />
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search by name, email, or phone</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              name="q"
              type="search"
              defaultValue={query}
              className="min-h-11 w-full rounded-xl bg-linen/50 pl-10 pr-3 text-sm outline-none ring-moss/20 transition placeholder:text-ink/40 focus:bg-white focus:ring-4"
              placeholder="Search name, email or phone"
            />
          </label>
        </form>
      </div>

      {query && (
        <p className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted">
          {filtered.length} result{filtered.length === 1 ? "" : "s"} for <span className="font-medium text-ink">“{query}”</span>
          <Link href={href(validStatus, "")} className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-terracotta-deep hover:underline">
            <X className="size-3.5" aria-hidden /> Clear
          </Link>
        </p>
      )}

      <div className={card}>
        {!filtered.length ? (
          <EmptyState
            icon={<Inbox className="size-5" />}
            title={inquiries.length ? "Nothing matches this view" : "No inquiries yet"}
            body={inquiries.length ? "Try another status or clear the search." : "Inquiries from the website form appear here instantly."}
          />
        ) : (
          <>
            {/* Phones: one tappable row per inquiry */}
            <ul className="divide-y divide-ink/[.06] sm:hidden">
              {filtered.map((i) => (
                <li key={i.id}>
                  <a href={openHref(i.id)} data-drawer className="flex items-start gap-3 p-4 transition active:bg-linen/50">
                    <Avatar name={i.name} initials={initials(i.name)} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className={`truncate ${i.status === "new" ? "font-semibold" : "font-medium"}`}>{i.name}</span>
                        <span className="shrink-0 text-xs text-muted">{timeAgo(i.createdAt)}</span>
                      </span>
                      <span className="mt-0.5 block text-sm text-muted">
                        {i.eventType} · {i.guests.toLocaleString("en-PH")} guests
                      </span>
                      <span className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-xs">{formatEventDate(i.date)}</span>
                        <StatusBadge status={i.status} />
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            {/* Tablet & desktop: table */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="text-xs text-muted">
                  <tr className="border-b border-ink/[.06]">
                    <th className="px-5 py-3 font-medium">Client</th>
                    <th className="px-4 py-3 font-medium">Event</th>
                    <th className="px-4 py-3 font-medium">Event date</th>
                    <th className="px-4 py-3 text-right font-medium">Guests</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Received</th>
                    <th className="w-10 px-2" aria-hidden />
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/[.06]">
                  {filtered.map((i) => {
                    const days = daysBetween(today, i.date);
                    return (
                      <tr key={i.id} className="group relative transition hover:bg-linen/40">
                        <td className="px-5 py-3.5">
                          <a href={openHref(i.id)} data-drawer className="flex items-center gap-3 after:absolute after:inset-0">
                            <Avatar name={i.name} initials={initials(i.name)} className="size-9 text-xs" />
                            <span className="min-w-0">
                              <span className={`block truncate ${i.status === "new" ? "font-semibold" : "font-medium"}`}>{i.name}</span>
                              <span className="block max-w-56 truncate text-xs text-muted">{i.email}</span>
                            </span>
                          </a>
                        </td>
                        <td className="px-4 py-3.5">{i.eventType}</td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span className="block">{formatEventDate(i.date)}</span>
                          <span className={`block text-xs ${days < 0 ? "text-muted" : days <= 30 ? "font-medium text-terracotta-deep" : "text-muted"}`}>{countdownLabel(days)}</span>
                        </td>
                        <td className="px-4 py-3.5 text-right tabular-nums">{i.guests.toLocaleString("en-PH")}</td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={i.status} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted">{timeAgo(i.createdAt)}</td>
                        <td className="px-2 text-muted">
                          <ChevronRight className="size-4 transition group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <InquiryDrawerController inquiries={inquiries} today={today} />
    </>
  );
}
