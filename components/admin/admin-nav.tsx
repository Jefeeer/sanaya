"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Inbox, CalendarCheck, PanelsTopLeft, ExternalLink, LogOut } from "lucide-react";
import { logout } from "@/app/admin/actions/auth";
import { Logo } from "@/components/logo";

const links = [
  { href: "/admin", label: "Overview", Icon: LayoutDashboard },
  { href: "/admin/inquiries", label: "Inquiries", Icon: Inbox },
  { href: "/admin/bookings", label: "Bookings", Icon: CalendarCheck },
  { href: "/admin/content", label: "Website content", Icon: PanelsTopLeft },
];

export function AdminNav({ adminName, newCount }: { adminName: string; newCount: number }) {
  const path = usePathname();
  const active = (href: string) => (href === "/admin" ? path === href : path.startsWith(href));

  return (
    <aside className="sticky top-0 z-30 border-b border-cream/10 bg-night text-cream/80 lg:h-svh lg:border-b-0">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:block lg:px-6 lg:py-7">
          <Link href="/admin" aria-label="Admin overview">
            <Logo tone="light" className="h-8 w-auto lg:h-10" />
          </Link>
          <form action={logout} className="lg:hidden">
            <button className="grid size-11 place-items-center rounded-full hover:bg-cream/10" aria-label="Sign out">
              <LogOut className="size-4" aria-hidden />
            </button>
          </form>
        </div>

        <nav aria-label="Admin" className="overflow-x-auto px-2 pb-2 lg:flex-1 lg:px-3 lg:pb-0">
          <ul className="flex gap-1 lg:flex-col">
            {links.map(({ href, label, Icon }) => (
              <li key={href} className="shrink-0">
                <Link
                  href={href}
                  aria-current={active(href) ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                    active(href) ? "bg-cream/10 text-cream" : "hover:bg-cream/5 hover:text-cream"
                  }`}
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  {label}
                  {href === "/admin/inquiries" && newCount > 0 && (
                    <span className="ml-auto rounded-full bg-terracotta px-2 py-0.5 text-[0.7rem] font-medium text-white">
                      {newCount}
                      <span className="sr-only"> new</span>
                    </span>
                  )}
                </Link>
              </li>
            ))}
            <li className="shrink-0">
              <a href="/" target="_blank" rel="noopener" className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition hover:bg-cream/5 hover:text-cream">
                <ExternalLink className="size-4 shrink-0" aria-hidden />
                View site
              </a>
            </li>
          </ul>
        </nav>

        <div className="hidden border-t border-cream/10 px-6 py-5 lg:block">
          <p className="text-sm text-cream">{adminName}</p>
          <p className="text-xs text-cream/50">Demo account</p>
          <form action={logout} className="mt-3">
            <button className="inline-flex min-h-11 items-center gap-2 text-sm text-cream/70 transition hover:text-cream">
              <LogOut className="size-4" aria-hidden /> Sign out
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
