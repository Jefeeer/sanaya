import Image from "next/image";
import { MessageCircle, Phone, Mail, MapPin, ArrowRight } from "lucide-react";
import { Facebook, Instagram } from "./brand-icons";
import type { SiteContent } from "@/lib/content-schema";
import { Emph } from "./ui";
import { Logo } from "./logo";

export function SiteFooter({ business, nav, footer }: { business: SiteContent["business"]; nav: SiteContent["nav"]; footer: SiteContent["footer"] }) {
  return (
    <footer className="relative overflow-hidden bg-night pb-28 text-cream/80 lg:pb-10">
      {/* Closing CTA over a photo */}
      <div className="relative isolate">
        <Image src={footer.image.src} alt="" fill sizes="100vw" quality={70} className="-z-10 object-cover" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(26,32,24,.55),rgba(26,32,24,.8)_70%,#1a2018)]" />
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-5 py-24 sm:px-8 lg:py-36">
          <p className="max-w-3xl font-serif text-display font-light text-cream">
            <Emph text={footer.ctaTitle} />
          </p>
          <a href="#inquire" className="group inline-flex items-center gap-2 rounded-full bg-terracotta px-7 py-4 text-sm font-medium text-white transition hover:bg-terracotta-deep">
            {footer.ctaButton}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </a>
        </div>
      </div>
      <div className="relative mx-auto max-w-7xl px-5 pt-6 sm:px-8">

        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr]">
          <div>
            <Logo variant="full" tone="light" className="h-20 w-auto" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream/60">{business.description}</p>
            <div className="mt-6 flex gap-2">
              {[
                { href: business.facebook, label: "Facebook", Icon: Facebook },
                { href: business.instagram, label: "Instagram", Icon: Instagram },
                { href: business.messenger, label: "Messenger", Icon: MessageCircle },
              ].map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener" aria-label={`${business.name} on ${label}`} className="grid size-11 place-items-center rounded-full border border-cream/15 transition hover:border-gold hover:text-gold">
                  <Icon className="size-4" aria-hidden />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Footer">
            <p className="eyebrow text-gold">Explore</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-6 text-sm">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="inline-block py-2 transition hover:text-cream">{n.label}</a>
                </li>
              ))}
              <li>
                <a href="#inquire" className="inline-block py-2 transition hover:text-cream">Inquire</a>
              </li>
            </ul>
          </nav>

          <div>
            <p className="eyebrow text-gold">Contact</p>
            <ul className="mt-2.5 space-y-1 text-sm">
              <li>
                <a href={business.phoneHref} className="flex gap-3 py-1.5 transition hover:text-cream"><Phone className="mt-0.5 size-4 shrink-0" aria-hidden /> {business.phoneDisplay} (Call / Viber)</a>
              </li>
              {business.phoneAlt && (
                <li>
                  <a href={business.phoneAlt.href} className="flex gap-3 py-1.5 transition hover:text-cream"><Phone className="mt-0.5 size-4 shrink-0" aria-hidden /> {business.phoneAlt.display}</a>
                </li>
              )}
              <li>
                <a href={`mailto:${business.email}`} className="flex gap-3 break-all py-1.5 transition hover:text-cream"><Mail className="mt-0.5 size-4 shrink-0" aria-hidden /> {business.email}</a>
              </li>
              <li>
                <a href={business.mapsUrl} target="_blank" rel="noopener" className="flex gap-3 py-1.5 transition hover:text-cream"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /> {business.address.full}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-cream/10 pt-6 text-xs text-cream/50">
          <p>© {new Date().getFullYear()} {business.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
