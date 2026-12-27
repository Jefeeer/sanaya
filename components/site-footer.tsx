import Link from "next/link";
import { MessageCircle, Phone, Mail, MapPin } from "lucide-react";
import { Facebook, Instagram } from "./brand-icons";
import type { SiteContent } from "@/lib/content-schema";
import { Logo } from "./logo";

export function SiteFooter({ business, nav, footer }: { business: SiteContent["business"]; nav: SiteContent["nav"]; footer: SiteContent["footer"] }) {
  return (
    <footer className="relative overflow-hidden bg-night pb-28 text-paper/80 lg:pb-10">
      <div className="bg-leaf text-paper">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-8 px-5 py-12 sm:px-8 lg:flex-row lg:items-center lg:py-14">
          <p className="max-w-3xl font-display text-title font-medium">{footer.ctaTitle}</p>
          <Link href="/customize" className="inline-flex min-h-12 shrink-0 items-center rounded-sm bg-paper px-7 font-semibold text-ink transition-colors hover:bg-marigold">
            Create your event
          </Link>
        </div>
      </div>
      <div className="relative mx-auto max-w-[1320px] px-5 pt-6 sm:px-8">

        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr]">
          <div>
            <Logo tone="light" className="text-[1.6rem]" />
            <p className="mt-5 max-w-xs leading-relaxed text-paper/75">{business.description}</p>
            <div className="mt-6 flex gap-2">
              {[
                { href: business.facebook, label: "Facebook", Icon: Facebook },
                { href: business.instagram, label: "Instagram", Icon: Instagram },
                { href: business.messenger, label: "Messenger", Icon: MessageCircle },
              ].map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener" aria-label={`${business.name} on ${label}`} className="grid size-11 place-items-center rounded-xl bg-paper/10 transition-colors hover:bg-marigold hover:text-ink">
                  <Icon className="size-4" aria-hidden />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Footer">
            <p className="font-semibold text-marigold">Explore</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-6">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="inline-flex min-h-11 min-w-11 items-center transition hover:text-paper">{n.label}</a>
                </li>
              ))}
              <li>
                <a href="/#inquire" className="inline-flex min-h-11 min-w-11 items-center transition hover:text-paper">Inquire</a>
              </li>
            </ul>
          </nav>

          <div>
            <p className="font-semibold text-marigold">Contact</p>
            <ul className="mt-2.5 space-y-1">
              <li>
                <a href={business.phoneHref} className="flex min-h-11 items-center gap-3 transition hover:text-paper"><Phone className="size-4 shrink-0" aria-hidden /> {business.phoneDisplay} (Call / Viber)</a>
              </li>
              {business.phoneAlt && (
                <li>
                  <a href={business.phoneAlt.href} className="flex min-h-11 items-center gap-3 transition hover:text-paper"><Phone className="size-4 shrink-0" aria-hidden /> {business.phoneAlt.display}</a>
                </li>
              )}
              <li>
                <a href={`mailto:${business.email}`} className="flex min-h-11 items-center gap-3 break-all transition hover:text-paper"><Mail className="size-4 shrink-0" aria-hidden /> {business.email}</a>
              </li>
              <li>
                <a href={business.mapsUrl} target="_blank" rel="noopener" className="flex min-h-11 items-center gap-3 transition hover:text-paper"><MapPin className="size-4 shrink-0" aria-hidden /> {business.address.full}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-paper/10 pt-6 text-xs text-paper/70">
          <p>© {new Date().getFullYear()} {business.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
