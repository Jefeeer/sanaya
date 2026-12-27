"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Inbox, CalendarCheck, Globe, LogOut, ArrowUpRight } from "lucide-react";
import { logout } from "@/app/admin/actions/auth";
import { Logo } from "@/components/logo";

const links = [
  { href: "/admin", label: "Overview", short: "Overview", Icon: LayoutDashboard },
  { href: "/admin/inquiries", label: "Inquiries", short: "Inquiries", Icon: Inbox },
  { href: "/admin/bookings", label: "Bookings", short: "Bookings", Icon: CalendarCheck },
] as const;

export function AdminNav({ adminName, newCount, upcomingCount }: { adminName: string; newCount: number; upcomingCount: number }) {
  const path = usePathname();
  const active = (href: string) => (href === "/admin" ? path === href : path.startsWith(href));
  const badge = (href: string) => (href === "/admin/inquiries" ? newCount : href === "/admin/bookings" ? upcomingCount : 0);
  const initials = adminName.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-svh flex-col bg-night text-paper/70 lg:flex">
        <div className="px-6 pb-6 pt-7">
          <Link href="/admin" aria-label="Sanaya Catering admin overview" className="inline-block">
            <Logo tone="light" className="text-[1.1rem]" />
          </Link>
        </div>

        <nav aria-label="Admin" className="flex-1 px-3">
          <p className="px-3 pb-2 text-[0.68rem] font-medium uppercase tracking-[0.16em] text-paper/70">Workspace</p>
          <ul className="space-y-1">
            {links.map(({ href, label, Icon }) => {
              const on = active(href);
              const count = badge(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={on ? "page" : undefined}
                    className={`group relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition ${
                      on ? "bg-paper/[.09] text-paper" : "hover:bg-paper/[.05] hover:text-paper"
                    }`}
                  >
                    {on && <span aria-hidden className="absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-marigold" />}
                    <Icon className={`size-[18px] shrink-0 ${on ? "text-marigold" : ""}`} aria-hidden />
                    {label}
                    {count > 0 && (
                      <span
                        className={`ml-auto min-w-6 rounded-full px-1.5 py-0.5 text-center text-[0.7rem] font-semibold tabular-nums ${
                          href === "/admin/inquiries" ? "bg-leaf text-white" : "bg-paper/10 text-paper/80"
                        }`}
                      >
                        {count}
                        <span className="sr-only">{href === "/admin/inquiries" ? " new" : " upcoming"}</span>
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <p className="mt-8 px-3 pb-2 text-[0.68rem] font-medium uppercase tracking-[0.16em] text-paper/70">Website</p>
          <a href="/" target="_blank" rel="noopener" className="group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition hover:bg-paper/[.05] hover:text-paper">
            <Globe className="size-[18px] shrink-0" aria-hidden />
            View live site
            <ArrowUpRight className="ml-auto size-4 opacity-0 transition group-hover:opacity-100" aria-hidden />
          </a>
        </nav>

        <div className="m-3 flex items-center gap-3 rounded-2xl bg-paper/[.05] p-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-marigold/90 text-sm font-semibold text-night">{initials}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-paper">{adminName}</p>
            <p className="text-xs text-paper/70">Demo account</p>
          </div>
          <form action={logout}>
            <button className="grid size-11 place-items-center rounded-full text-paper/70 transition hover:bg-paper/10 hover:text-paper" aria-label="Sign out" title="Sign out">
              <LogOut className="size-4" aria-hidden />
            </button>
          </form>
        </div>
      </aside>

      {/* Phone & tablet: slim top bar… */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink/[.06] bg-paper/90 px-4 backdrop-blur-xl sm:px-6 lg:hidden">
        <Link href="/admin" aria-label="Sanaya Catering admin overview">
          <Logo tone="dark" className="text-[.95rem]" />
        </Link>
        <div className="flex items-center gap-1">
          <a href="/" target="_blank" rel="noopener" className="grid size-11 place-items-center rounded-full text-muted hover:bg-ink/5 hover:text-ink" aria-label="View live site">
            <Globe className="size-[18px]" aria-hidden />
          </a>
          <form action={logout}>
            <button className="grid size-11 place-items-center rounded-full text-muted hover:bg-ink/5 hover:text-ink" aria-label="Sign out">
              <LogOut className="size-[18px]" aria-hidden />
            </button>
          </form>
        </div>
      </header>

      {/* …and a bottom tab bar within thumb reach */}
      <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-40 border-t border-paper/10 bg-night/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <ul className="mx-auto grid max-w-md grid-cols-3">
          {links.map(({ href, short, Icon }) => {
            const on = active(href);
            const count = badge(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={on ? "page" : undefined}
                  className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-[0.7rem] transition ${on ? "text-paper" : "text-paper/70"}`}
                >
                  {on && <span aria-hidden className="absolute top-0 h-0.5 w-10 rounded-b-full bg-marigold" />}
                  <span className="relative">
                    <Icon className={`size-5 ${on ? "text-marigold" : ""}`} aria-hidden />
                    {count > 0 && href === "/admin/inquiries" && (
                      <span className="absolute -right-2.5 -top-1.5 min-w-4 rounded-full bg-leaf px-1 text-center text-[0.6rem] font-semibold leading-4 text-white">
                        {count}
                        <span className="sr-only"> new</span>
                      </span>
                    )}
                  </span>
                  {short}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
