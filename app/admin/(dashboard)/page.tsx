import Link from "next/link";
import { Inbox, CalendarCheck, MessageSquareReply, PanelsTopLeft, ArrowRight } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { customizedSections, listInquiries } from "@/lib/store";
import { sections } from "@/lib/content-schema";
import { manilaToday } from "@/lib/validators";
import { PageHeader, card } from "@/components/admin/ui";

export const metadata = { title: "Overview" };

const when = (iso: string) =>
  new Intl.DateTimeFormat("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
const day = (ymd: string) =>
  new Intl.DateTimeFormat("en-PH", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric", year: "numeric" }).format(new Date(ymd));

export default async function Overview() {
  await requireAdmin();
  const [inquiries, customized] = await Promise.all([listInquiries(), customizedSections()]);
  const today = manilaToday();
  const upcoming = inquiries.filter((i) => i.status === "booked" && i.date >= today).sort((a, b) => a.date.localeCompare(b.date));

  const stats = [
    { label: "New inquiries", value: inquiries.filter((i) => i.status === "new").length, Icon: Inbox, href: "/admin/inquiries?status=new" },
    { label: "Awaiting reply", value: inquiries.filter((i) => i.status === "contacted").length, Icon: MessageSquareReply, href: "/admin/inquiries?status=contacted" },
    { label: "Upcoming bookings", value: upcoming.length, Icon: CalendarCheck, href: "/admin/bookings" },
    { label: "Sections customized", value: `${customized.length}/${sections.length}`, Icon: PanelsTopLeft, href: "/admin/content" },
  ];

  return (
    <>
      <PageHeader title="Overview" description="What needs your attention today." />

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, Icon, href }) => (
          <li key={label}>
            <Link href={href} className={`${card} block p-4 transition hover:border-moss/40 sm:p-5`}>
              <Icon className="size-5 text-terracotta" aria-hidden />
              <p className="mt-3 text-2xl font-light tabular-nums">{value}</p>
              <p className="text-xs text-muted sm:text-sm">{label}</p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <Panel title="Latest inquiries" href="/admin/inquiries" empty="No inquiries yet. They appear here as soon as someone sends the form.">
          {inquiries.slice(0, 5).map((i) => (
            <Row key={i.id} href={`/admin/inquiries/${i.id}`} title={i.name} meta={`${i.eventType} · ${i.guests} guests · ${day(i.date)}`} aside={when(i.createdAt)} badge={i.status} />
          ))}
        </Panel>
        <Panel title="Next bookings" href="/admin/bookings" empty="No upcoming bookings. Mark an inquiry as booked to see it here.">
          {upcoming.slice(0, 5).map((i) => (
            <Row key={i.id} href={`/admin/inquiries/${i.id}`} title={day(i.date)} meta={`${i.name} · ${i.eventType} · ${i.guests} guests`} />
          ))}
        </Panel>
      </div>
    </>
  );
}

function Panel({ title, href, empty, children }: { title: string; href: string; empty: string; children: React.ReactNode[] }) {
  return (
    <section className={card}>
      <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
        <h2 className="text-base font-normal">{title}</h2>
        <Link href={href} className="inline-flex min-h-11 items-center gap-1 text-sm text-terracotta-deep hover:underline">
          View all <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      {children.length ? <ul className="divide-y divide-ink/10">{children}</ul> : <p className="px-5 py-8 text-sm text-muted">{empty}</p>}
    </section>
  );
}

function Row({ href, title, meta, aside, badge }: { href: string; title: string; meta: string; aside?: string; badge?: string }) {
  return (
    <li>
      <Link href={href} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-linen/50">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm">{title}</span>
          <span className="block truncate text-xs text-muted">{meta}</span>
        </span>
        {aside && <span className="hidden shrink-0 text-xs text-muted sm:block">{aside}</span>}
        {badge && <span className="shrink-0 rounded-full bg-linen px-2.5 py-1 text-[0.7rem] capitalize">{badge}</span>}
      </Link>
    </li>
  );
}
