import { Mail, MessageCircle, Phone, CalendarDays, CalendarClock, Users, Wallet, Calculator, Send, Inbox, PenLine } from "lucide-react";
import type { InquiryRecord } from "@/lib/store";
import { CATEGORIES, peso } from "@/lib/offers";
import { card, panelTitle, Avatar, pill } from "@/components/admin/ui";
import { InquiryEditor } from "./inquiry-editor";
import { StatusBadge } from "./status-badge";
import { countdownLabel, daysBetween, formatEventDate, formatManilaTimestamp, initials, timeAgo } from "./inquiry-utils";

/** Everything about one inquiry. `stacked` = single column, for the drawer. */
export function InquiryDetailView({ inquiry, today, stacked = false }: { inquiry: InquiryRecord; today: string; stacked?: boolean }) {
  const viber = `viber://chat?number=${encodeURIComponent(inquiry.phone)}`;
  const days = daysBetween(today, inquiry.date);
  const firstName = inquiry.name.split(" ")[0];

  const details = [
    { Icon: CalendarDays, label: "Preferred date", value: formatEventDate(inquiry.date), sub: countdownLabel(days) },
    { Icon: CalendarClock, label: "Alternate date", value: inquiry.altDate ? formatEventDate(inquiry.altDate) : "—" },
    { Icon: Users, label: "Guests", value: `${inquiry.guests.toLocaleString("en-PH")} expected` },
    { Icon: Wallet, label: "Budget", value: inquiry.budget || "Not shared" },
    { Icon: Calculator, label: "Website estimate", value: inquiry.estimate ? peso(inquiry.estimate) : "Nothing selected" },
    { Icon: Send, label: "Prefers", value: inquiry.contactVia || "Any" },
  ];

  return (
    <>
      {/* Client header */}
      <section className={`${card} mb-6 p-5 sm:p-6`}>
        <div className={`flex flex-col gap-5 ${stacked ? "" : "md:flex-row md:items-center md:justify-between"}`}>
          <div className="flex items-center gap-4">
            <Avatar name={inquiry.name} initials={initials(inquiry.name)} className="size-14 text-lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h2 className="text-[1.75rem] font-normal leading-tight sm:text-[2rem]">{inquiry.name}</h2>
                <StatusBadge status={inquiry.status} />
              </div>
              <p className="mt-1 text-sm text-muted">
                {inquiry.eventType} · {formatEventDate(inquiry.date)} · <span className={days >= 0 && days <= 30 ? "font-medium text-terracotta-deep" : ""}>{countdownLabel(days)}</span>
              </p>
            </div>
          </div>
          <div className={`grid grid-cols-3 gap-2 ${stacked ? "" : "md:flex"}`}>
            <a href={`tel:${inquiry.phone}`} className={pill.primary}>
              <Phone className="size-4" aria-hidden /> Call
            </a>
            <a href={viber} className={pill.ghost}>
              <MessageCircle className="size-4" aria-hidden /> Viber
            </a>
            <a href={`mailto:${inquiry.email}?subject=${encodeURIComponent(`Your ${inquiry.eventType.toLowerCase()} inquiry at Sanaya`)}`} className={pill.ghost}>
              <Mail className="size-4" aria-hidden /> Email
            </a>
          </div>
        </div>
        <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-ink/[.06] pt-4 text-sm">
          <div className="flex gap-2">
            <dt className="text-muted">Phone</dt>
            <dd className="tabular-nums">{inquiry.phone}</dd>
          </div>
          <div className="flex min-w-0 gap-2">
            <dt className="text-muted">Email</dt>
            <dd className="break-all">{inquiry.email}</dd>
          </div>
        </dl>
      </section>

      <div className={`grid grid-cols-1 gap-6 ${stacked ? "" : "lg:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)] lg:items-start"}`}>
        <div className="space-y-6">
          <section className={`${card} p-5 sm:p-6`} aria-labelledby="event-h">
            <h2 id="event-h" className={panelTitle}>Event details</h2>
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              {details.map(({ Icon, label, value, sub }) => (
                <div key={label} className="flex items-start gap-3 rounded-xl bg-linen/40 p-3.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-moss shadow-sm">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs text-muted">{label}</dt>
                    <dd className="mt-0.5 break-words text-sm font-medium">{value}</dd>
                    {sub && <dd className="text-xs text-terracotta-deep">{sub}</dd>}
                  </div>
                </div>
              ))}
            </dl>
          </section>

          {inquiry.selections && inquiry.selections.length > 0 && <Selections inquiry={inquiry} />}

          <section className={`${card} p-5 sm:p-6`} aria-labelledby="msg-h">
            <h2 id="msg-h" className={panelTitle}>Their message</h2>
            {inquiry.message ? (
              <blockquote className="mt-4 border-l-2 border-gold pl-4 font-serif text-lg italic leading-relaxed text-ink/85">{inquiry.message}</blockquote>
            ) : (
              <p className="mt-3 text-sm text-muted">{firstName} didn&rsquo;t add a message.</p>
            )}
          </section>

          <section className={`${card} p-5 sm:p-6`} aria-labelledby="time-h">
            <h2 id="time-h" className={panelTitle}>Timeline</h2>
            <ol className="mt-4 space-y-4 border-l border-ink/10 pl-5">
              <li className="relative">
                <span className="absolute -left-[1.85rem] grid size-5 place-items-center rounded-full bg-terracotta text-white">
                  <Inbox className="size-3" aria-hidden />
                </span>
                <p className="text-sm">Inquiry received from the website</p>
                <p className="text-xs text-muted">
                  {formatManilaTimestamp(inquiry.createdAt)} · {timeAgo(inquiry.createdAt)}
                </p>
              </li>
              {inquiry.updatedAt !== inquiry.createdAt && (
                <li className="relative">
                  <span className="absolute -left-[1.85rem] grid size-5 place-items-center rounded-full bg-moss text-white">
                    <PenLine className="size-3" aria-hidden />
                  </span>
                  <p className="text-sm">Status or notes last updated</p>
                  <p className="text-xs text-muted">
                    {formatManilaTimestamp(inquiry.updatedAt)} · {timeAgo(inquiry.updatedAt)}
                  </p>
                </li>
              )}
            </ol>
          </section>
        </div>

        <div className={stacked ? "" : "lg:sticky lg:top-8"}>
          <InquiryEditor inquiry={inquiry} />
        </div>
      </div>
    </>
  );
}

/** What the client added to their cart on the website, grouped like the landing page. */
function Selections({ inquiry }: { inquiry: InquiryRecord }) {
  const selections = inquiry.selections ?? [];
  const groups = CATEGORIES.map((c) => ({ ...c, items: selections.filter((s) => s.category === c.id) })).filter((g) => g.items.length);
  return (
    <section className={`${card} p-5 sm:p-6`} aria-labelledby="sel-h">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="sel-h" className={panelTitle}>Selected on the website</h2>
        <p className="text-xs text-muted">Priced when they sent the inquiry</p>
      </div>
      <div className="mt-4 space-y-4">
        {groups.map((g) => (
          <div key={g.id}>
            <p className="text-xs text-muted">
              {g.title} · {g.provider}
            </p>
            <ul className="mt-1.5 divide-y divide-ink/[.06] rounded-xl border border-ink/[.07]">
              {g.items.map((i) => (
                <li key={i.id} className="flex items-start justify-between gap-4 px-3.5 py-2.5 text-sm">
                  <span className="min-w-0">
                    <span className="block font-medium">{i.name}</span>
                    {i.detail && <span className="block text-xs text-muted">{i.detail}</span>}
                  </span>
                  <span className="shrink-0 tabular-nums">{i.amount ? peso(i.amount) : "—"}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-baseline justify-between border-t border-ink/[.07] pt-4">
        <span className="text-sm text-muted">Estimated total</span>
        <span className="font-serif text-2xl tabular-nums">{peso(inquiry.estimate ?? 0)}</span>
      </div>
    </section>
  );
}
