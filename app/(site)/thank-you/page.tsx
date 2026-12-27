import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { getContent } from "@/lib/store";
import { Logo } from "@/components/logo";
import { ClearCart } from "@/components/cart/clear-cart";
import { KioskReturn } from "@/components/kiosk/kiosk-return";

export const metadata: Metadata = {
  title: "Thank you | Sanaya Catering",
  robots: { index: false },
};

export default async function ThankYou() {
  const { business, bookingSteps: steps } = await getContent();
  const bookingSteps = steps.items;
  return (
    <main id="main" className="grain flex min-h-svh items-center bg-mist px-5 py-16">
      <ClearCart />
      <KioskReturn />
      <div className="mx-auto w-full max-w-xl rounded-3xl bg-paper p-7 shadow-[0_40px_100px_-50px_rgba(34,38,31,.5)] sm:p-10">
        <Link href="/" aria-label="Sanaya Catering, back to home" className="inline-flex min-h-11 items-center text-ink">
          <Logo className="text-[1.4rem]" />
        </Link>
        <CheckCircle2 className="mt-10 size-10 text-leaf" aria-hidden />
        <h1 className="mt-4 text-title font-normal">Salamat! Your inquiry is in.</h1>
        <p className="mt-3 leading-relaxed text-muted">
          We will check your date and get back to you with availability and a quote. Here&rsquo;s what happens next:
        </p>
        <ol className="mt-6 space-y-3 text-sm">
          {bookingSteps.slice(1).map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full border border-marigold text-xs">{i + 2}</span>
              <span>
                <span className="text-ink">{s.title}.</span> <span className="text-muted">{s.body}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-sm">Can&rsquo;t wait? Message us now:</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <a href={business.messenger} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-xl bg-leaf px-5 py-3 text-sm font-medium text-white hover:bg-leaf-deep">
            <MessageCircle className="size-4" aria-hidden /> Messenger
          </a>
          <a href={business.phoneHref} className="inline-flex items-center gap-2 rounded-xl border border-ink/20 px-5 py-3 text-sm hover:bg-ink hover:text-paper">
            <Phone className="size-4" aria-hidden /> {business.phoneDisplay}
          </a>
        </div>
        <Link href="/" className="mt-8 inline-flex min-h-11 items-center underline decoration-marigold underline-offset-4">
          Back to the site
        </Link>
      </div>
    </main>
  );
}
