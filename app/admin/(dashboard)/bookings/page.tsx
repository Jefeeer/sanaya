import Link from "next/link";
import { CalendarCheck, ChevronLeft, ChevronRight, Phone, Mail, Users, History, CalendarDays } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listInquiries, type InquiryRecord } from "@/lib/store";
import { manilaToday } from "@/lib/validators";
import { PageHeader, card, panelTitle, DateTile, EmptyState } from "@/components/admin/ui";
import { countdownLabel, daysBetween, formatEventDate, groupByMonth, splitBookings } from "@/components/admin-inquiries/inquiry-utils";

export const metadata = { title: "Bookings" };

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function shiftMonth(ym: string, by: number) {
  const d = new Date(`${ym}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + by);
  return d.toISOString().slice(0, 7);
}

export default async function BookingsPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  await requireAdmin();
  const today = manilaToday();
  const { month: m } = await searchParams;
  const month = m && /^\d{4}-(0[1-9]|1[0-2])$/.test(m) ? m : today.slice(0, 7);
  const inquiries = await listInquiries();
  const { upcoming, past } = splitBookings(inquiries, today);
  const booked = [...upcoming, ...past];
  const guests = upcoming.reduce((n, b) => n + b.guests, 0);
  const thisMonth = upcoming.filter((b) => b.date.startsWith(today.slice(0, 7))).length;

  return (
    <>
      <PageHeader eyebrow="Calendar" title="Bookings" description="Every confirmed event. Mark an inquiry as Booked and it lands here." />

      <ul className="mb-6 grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: "Upcoming", value: upcoming.length, Icon: CalendarCheck },
          { label: "This month", value: thisMonth, Icon: CalendarDays },
          { label: "Guests expected", value: guests.toLocaleString("en-PH"), Icon: Users },
        ].map(({ label, value, Icon }) => (
          <li key={label} className={`${card} p-4 sm:p-5`}>
            <Icon className="size-4 text-terracotta-deep" aria-hidden />
            <p className="mt-3 font-serif text-3xl leading-none tabular-nums sm:text-4xl">{value}</p>
            <p className="mt-1.5 text-xs text-muted sm:text-sm">{label}</p>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,1fr)] lg:items-start">
        <section aria-labelledby="up-h" className="space-y-6">
          <h2 id="up-h" className="sr-only">Upcoming bookings</h2>
          {upcoming.length ? (
            groupByMonth(upcoming).map((g) => (
              <div key={g.key}>
                <p className="mb-2 px-1 text-xs font-medium uppercase tracking-[0.14em] text-muted">{g.label}</p>
                <ul className={`${card} divide-y divide-ink/[.06]`}>
                  {g.items.map((b) => (
                    <BookingRow key={b.id} b={b} today={today} />
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <div className={card}>
              <EmptyState icon={<CalendarCheck className="size-5" />} title="No upcoming bookings" body="Open an inquiry and set its status to Booked once the date is confirmed." />
            </div>
          )}

          {past.length > 0 && (
            <details className={`${card} group`}>
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-2 px-5 text-sm [&::-webkit-details-marker]:hidden">
                <History className="size-4 text-muted" aria-hidden />
                Past events
                <span className="rounded-md bg-ink/[.05] px-1.5 text-xs tabular-nums">{past.length}</span>
                <ChevronRight className="ml-auto size-4 text-muted transition group-open:rotate-90" aria-hidden />
              </summary>
              <ul className="divide-y divide-ink/[.06] border-t border-ink/[.06] opacity-80">
                {past.map((b) => (
                  <BookingRow key={b.id} b={b} today={today} />
                ))}
              </ul>
            </details>
          )}
        </section>

        <MonthCalendar month={month} today={today} booked={booked} />
      </div>
    </>
  );
}

function BookingRow({ b, today }: { b: InquiryRecord; today: string }) {
  const days = daysBetween(today, b.date);
  return (
    <li className="flex items-center gap-4 p-4 sm:px-5">
      <DateTile ymd={b.date} />
      <Link href={`/admin/inquiries/${b.id}`} className="min-w-0 flex-1">
        <span className="block truncate font-medium">{b.name}</span>
        <span className="block truncate text-sm text-muted">
          {b.eventType} · {b.guests.toLocaleString("en-PH")} guests{b.packageId ? ` · ${b.packageId[0].toUpperCase()}${b.packageId.slice(1)}` : ""}
        </span>
        <span className={`mt-1 inline-block text-xs ${days >= 0 && days <= 14 ? "font-semibold text-terracotta-deep" : "text-muted"}`}>{countdownLabel(days)}</span>
      </Link>
      <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
        <a href={`tel:${b.phone}`} className="grid size-11 place-items-center rounded-full text-moss transition hover:bg-moss/10" aria-label={`Call ${b.name}`}>
          <Phone className="size-4" aria-hidden />
        </a>
        <a href={`mailto:${b.email}`} className="hidden size-11 place-items-center rounded-full text-moss transition hover:bg-moss/10 sm:grid" aria-label={`Email ${b.name}`}>
          <Mail className="size-4" aria-hidden />
        </a>
      </div>
    </li>
  );
}

function MonthCalendar({ month, today, booked }: { month: string; today: string; booked: InquiryRecord[] }) {
  const first = new Date(`${month}-01T00:00:00Z`);
  const lead = first.getUTCDay();
  const daysInMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const byDate = new Map<string, InquiryRecord[]>();
  for (const b of booked) if (b.date.startsWith(month)) byDate.set(b.date, [...(byDate.get(b.date) ?? []), b]);
  const label = new Intl.DateTimeFormat("en-PH", { timeZone: "UTC", month: "long", year: "numeric" }).format(first);
  const cells = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)];
  const inMonth = [...byDate.values()].flat().sort((a, b) => a.date.localeCompare(b.date));

  return (
    <section className={`${card} p-4 sm:p-5 lg:sticky lg:top-8`} aria-labelledby="cal-h">
      <div className="flex items-center justify-between">
        <h2 id="cal-h" className={panelTitle}>{label}</h2>
        <div className="flex items-center">
          <Link href={`/admin/bookings?month=${shiftMonth(month, -1)}`} className="grid size-11 place-items-center rounded-full hover:bg-linen" aria-label="Previous month">
            <ChevronLeft className="size-4" aria-hidden />
          </Link>
          {month !== today.slice(0, 7) && (
            <Link href="/admin/bookings" className="min-h-11 content-center rounded-full px-2 text-xs text-terracotta-deep hover:underline">
              Today
            </Link>
          )}
          <Link href={`/admin/bookings?month=${shiftMonth(month, 1)}`} className="grid size-11 place-items-center rounded-full hover:bg-linen" aria-label="Next month">
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 text-center text-[0.7rem] text-muted" aria-hidden>
        {WEEKDAYS.map((d) => (
          <span key={d} className="py-1.5">{d[0]}</span>
        ))}
      </div>
      <ol className="grid grid-cols-7 gap-1">
        {cells.map((ymd, i) => {
          if (!ymd) return <li key={`x${i}`} aria-hidden />;
          const events = byDate.get(ymd);
          const isToday = ymd === today;
          const isPast = ymd < today;
          const dayNum = Number(ymd.slice(8));
          const base = "relative grid aspect-square place-items-center rounded-lg text-sm tabular-nums";
          return (
            <li key={ymd}>
              {events ? (
                <Link
                  href={`/admin/inquiries/${events[0].id}`}
                  title={events.map((e) => `${e.name} · ${e.eventType}`).join("\n")}
                  className={`${base} font-semibold transition hover:scale-105 ${isPast ? "bg-moss/25 text-moss-deep" : "bg-moss text-cream"} ${isToday ? "ring-2 ring-terracotta ring-offset-2" : ""}`}
                >
                  {dayNum}
                  <span className="sr-only">: {events.map((e) => e.name).join(", ")}</span>
                  {events.length > 1 && <span className="absolute right-1 top-0.5 text-[0.55rem]">{events.length}</span>}
                </Link>
              ) : (
                <span className={`${base} ${isToday ? "font-semibold text-terracotta-deep ring-1 ring-terracotta" : isPast ? "text-ink/30" : "text-ink/75"}`}>{dayNum}</span>
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-4 border-t border-ink/[.06] pt-3">
        {inMonth.length ? (
          <ul className="space-y-1">
            {inMonth.map((b) => (
              <li key={b.id}>
                <Link href={`/admin/inquiries/${b.id}`} className="flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm hover:bg-linen/50">
                  <span className="w-20 shrink-0 text-xs text-muted">{formatEventDate(b.date).replace(/, \d{4}$/, "")}</span>
                  <span className="truncate">{b.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-2 py-2 text-xs text-muted">No events booked this month. Dates shown in green are taken.</p>
        )}
      </div>
    </section>
  );
}
