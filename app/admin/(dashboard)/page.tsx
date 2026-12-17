import Link from "next/link";
import { Inbox, CalendarCheck, MessagesSquare, TrendingUp, ArrowRight, Phone, Mail, Clock, Users, CalendarDays, PartyPopper } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { INQUIRY_STATUSES, listInquiries, type InquiryRecord } from "@/lib/store";
import { manilaToday } from "@/lib/validators";
import { PageHeader, card, panelTitle, Avatar, EmptyState, pill, DateTile } from "@/components/admin/ui";
import { StatusBadge, statusStyle } from "@/components/admin-inquiries/status-badge";
import { countdownLabel, daysBetween, formatEventDate, initials, splitBookings, statusCounts, timeAgo, venuePackage } from "@/components/admin-inquiries/inquiry-utils";

export const metadata = { title: "Overview" };

const manila = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-PH", { timeZone: "Asia/Manila", ...opts }).format(new Date());

export default async function Overview() {
  const admin = await requireAdmin();
  const inquiries = await listInquiries();
  const today = manilaToday();
  const counts = statusCounts(inquiries);
  const { upcoming } = splitBookings(inquiries, today);
  const waiting = inquiries.filter((i) => i.status === "new").sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const [next, ...later] = upcoming;
  const hour = Number(manila({ hour: "numeric", hourCycle: "h23" }));
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const rate = counts.all ? Math.round((counts.booked / counts.all) * 100) : 0;
  const oldest = waiting[0];
  const firstName = admin.name.split(" ")[0];

  const stats = [
    {
      label: "New inquiries",
      value: counts.new,
      note: oldest ? `Oldest waiting ${timeAgo(oldest.createdAt).replace(" ago", "")}` : "All caught up",
      Icon: Inbox,
      href: "/admin/inquiries?status=new",
      accent: counts.new > 0,
    },
    { label: "In conversation", value: counts.contacted, note: "Contacted, deciding", Icon: MessagesSquare, href: "/admin/inquiries?status=contacted" },
    { label: "Upcoming events", value: upcoming.length, note: next ? `Next ${formatEventDate(next.date).replace(/^\w+, /, "")}` : "None scheduled", Icon: CalendarCheck, href: "/admin/bookings" },
    { label: "Booking rate", value: `${rate}%`, note: `${counts.booked} of ${counts.all} inquiries`, Icon: TrendingUp, href: "/admin/inquiries?status=booked" },
  ];

  return (
    <>
      <PageHeader
        eyebrow={manila({ weekday: "long", month: "long", day: "numeric" })}
        title={`${greeting}, ${firstName}.`}
        description={
          counts.new
            ? `${counts.new} ${counts.new === 1 ? "inquiry is" : "inquiries are"} waiting for a reply${next ? `, and your next event is ${countdownLabel(daysBetween(today, next.date)).toLowerCase()}` : ""}.`
            : next
              ? `Inbox is clear. Your next event is ${countdownLabel(daysBetween(today, next.date)).toLowerCase()}.`
              : "Inbox is clear and nothing is scheduled yet."
        }
      >
        <Link href="/admin/inquiries?status=new" className={pill.primary}>
          <Inbox className="size-4" aria-hidden /> Open inbox
        </Link>
      </PageHeader>

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map(({ label, value, note, Icon, href, accent }) => (
          <li key={label}>
            <Link href={href} className={`${card} group flex h-full flex-col p-4 transition hover:-translate-y-0.5 hover:border-moss/25 sm:p-5`}>
              <span className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted sm:text-sm">{label}</span>
                <span className={`grid size-8 place-items-center rounded-full ${accent ? "bg-terracotta text-white" : "bg-linen text-moss"}`}>
                  <Icon className="size-4" aria-hidden />
                </span>
              </span>
              <span className="mt-4 font-serif text-[2.4rem] leading-none tabular-nums sm:text-5xl">{value}</span>
              <span className={`mt-2 text-xs ${accent ? "font-medium text-terracotta-deep" : "text-muted"}`}>{note}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]">
        <div className="space-y-6">
          <section className={card} aria-labelledby="reply-h">
            <PanelHead id="reply-h" title="Needs a reply" sub="Oldest first, so no lead goes cold." href="/admin/inquiries?status=new" />
            {waiting.length ? (
              <ul className="divide-y divide-ink/[.06]">
                {waiting.slice(0, 5).map((i) => (
                  <WaitingRow key={i.id} i={i} />
                ))}
              </ul>
            ) : (
              <EmptyState icon={<PartyPopper className="size-5" />} title="You're all caught up" body="New inquiries from the website land here the moment they're sent." />
            )}
          </section>

          <section className={card} aria-labelledby="latest-h">
            <PanelHead id="latest-h" title="Latest activity" sub="Every inquiry, newest first." href="/admin/inquiries" />
            {inquiries.length ? (
              <ul className="divide-y divide-ink/[.06]">
                {inquiries.slice(0, 6).map((i) => (
                  <li key={i.id}>
                    <Link href={`/admin/inquiries/${i.id}`} className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-linen/40">
                      <Avatar name={i.name} initials={initials(i.name)} className="size-9 text-xs" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{i.name}</span>
                        <span className="block truncate text-xs text-muted">
                          {i.eventType} · {formatEventDate(i.date)}
                        </span>
                      </span>
                      <span className="hidden text-xs text-muted sm:block">{timeAgo(i.createdAt)}</span>
                      <StatusBadge status={i.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={<Inbox className="size-5" />} title="No inquiries yet" body="Share the website link; inquiries appear here as soon as someone sends the form." />
            )}
          </section>
        </div>

        <div className="space-y-6">
          {/* Next event spotlight */}
          <section aria-labelledby="next-h" className="relative overflow-hidden rounded-2xl bg-moss-deep p-5 text-cream sm:p-6">
            <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-gold/20 blur-3xl" />
            <p id="next-h" className="relative text-xs font-medium uppercase tracking-[0.14em] text-gold">Next event</p>
            {next ? (
              <Link href={`/admin/inquiries/${next.id}`} className="relative mt-4 block">
                <div className="flex items-start gap-4">
                  <DateTile ymd={next.date} dark />
                  <div className="min-w-0">
                    <p className="font-serif text-2xl leading-tight">{next.name}</p>
                    <p className="mt-1 text-sm text-cream/70">{next.eventType}</p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-2.5 py-1 font-semibold text-night">
                    <Clock className="size-3.5" aria-hidden /> {countdownLabel(daysBetween(today, next.date))}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/10 px-2.5 py-1">
                    <Users className="size-3.5" aria-hidden /> {next.guests.toLocaleString("en-PH")} guests
                  </span>
                  {venuePackage(next) && <span className="rounded-full bg-cream/10 px-2.5 py-1">{venuePackage(next)} package</span>}
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm text-cream/80 underline-offset-4 hover:underline">
                  Open booking <ArrowRight className="size-4" aria-hidden />
                </span>
              </Link>
            ) : (
              <p className="relative mt-3 text-sm text-cream/70">No upcoming bookings. Mark an inquiry as booked and it shows up here.</p>
            )}
          </section>

          {/* Pipeline */}
          <section className={`${card} p-5`} aria-labelledby="pipe-h">
            <h2 id="pipe-h" className={panelTitle}>Pipeline</h2>
            <p className="mt-0.5 text-xs text-muted">Where every inquiry stands.</p>
            <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-ink/[.06]" aria-hidden>
              {INQUIRY_STATUSES.map((s) => (counts[s] ? <span key={s} className={statusStyle[s].bar} style={{ width: `${(counts[s] / counts.all) * 100}%` }} /> : null))}
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-2">
              {INQUIRY_STATUSES.map((s) => (
                <li key={s}>
                  <Link href={`/admin/inquiries?status=${s}`} className="flex min-h-11 items-center gap-2 rounded-xl px-2.5 text-sm transition hover:bg-linen/60">
                    <span aria-hidden className={`size-2 rounded-full ${statusStyle[s].dot}`} />
                    {statusStyle[s].label}
                    <span className="ml-auto font-medium tabular-nums">{counts[s]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Coming up */}
          <section className={card} aria-labelledby="soon-h">
            <PanelHead id="soon-h" title="Coming up" href="/admin/bookings" />
            {later.length ? (
              <ul className="divide-y divide-ink/[.06]">
                {later.slice(0, 4).map((b) => (
                  <li key={b.id}>
                    <Link href={`/admin/inquiries/${b.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-linen/40">
                      <DateTile ymd={b.date} small />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{b.name}</span>
                        <span className="block truncate text-xs text-muted">
                          {b.eventType} · {b.guests} guests
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-muted">{countdownLabel(daysBetween(today, b.date))}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={<CalendarDays className="size-5" />} title="Nothing else booked" body="Later bookings line up here by date." />
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function PanelHead({ id, title, sub, href }: { id: string; title: string; sub?: string; href: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-ink/[.06] px-5 py-3.5">
      <div>
        <h2 id={id} className={panelTitle}>{title}</h2>
        {sub && <p className="text-xs text-muted">{sub}</p>}
      </div>
      <Link href={href} className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm text-terracotta-deep hover:underline">
        View all <ArrowRight className="size-4" aria-hidden />
      </Link>
    </div>
  );
}

function WaitingRow({ i }: { i: InquiryRecord }) {
  const hours = (Date.now() - new Date(i.createdAt).getTime()) / 3_600_000;
  return (
    <li className="flex items-center gap-3 px-5 py-3.5">
      <Link href={`/admin/inquiries/${i.id}`} className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar name={i.name} initials={initials(i.name)} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">{i.name}</span>
          <span className="block truncate text-xs text-muted">
            {i.eventType} · {i.guests} guests · {formatEventDate(i.date)}
          </span>
        </span>
      </Link>
      <span className={`hidden shrink-0 rounded-full px-2 py-0.5 text-xs sm:inline ${hours > 24 ? "bg-terracotta/10 font-medium text-terracotta-deep" : "text-muted"}`}>
        {timeAgo(i.createdAt)}
      </span>
      <a href={`tel:${i.phone}`} className="grid size-11 shrink-0 place-items-center rounded-full text-moss transition hover:bg-moss/10" aria-label={`Call ${i.name}`}>
        <Phone className="size-4" aria-hidden />
      </a>
      <a href={`mailto:${i.email}`} className="hidden size-11 shrink-0 place-items-center rounded-full text-moss transition hover:bg-moss/10 sm:grid" aria-label={`Email ${i.name}`}>
        <Mail className="size-4" aria-hidden />
      </a>
    </li>
  );
}
