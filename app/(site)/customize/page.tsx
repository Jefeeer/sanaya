import type { Metadata } from "next";
import { getContent } from "@/lib/store";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EventBuilder } from "@/components/sections/event-builder";
import { InquiryForm } from "@/components/sections/inquiry-form";
import { KioskChoices } from "@/components/kiosk/kiosk-choices";

export const metadata: Metadata = {
  title: "Customize your event | Sanaya Events Place",
  description: "Choose your venue, style, chairs, colours, food and suppliers, and see your room and estimate change as you go.",
  alternates: { canonical: "/customize" },
};

export default async function CustomizePage({ searchParams }: { searchParams: Promise<{ view?: string | string[] }> }) {
  const [c, { view }] = await Promise.all([getContent(), searchParams]);
  const { business } = c;
  return (
    // One wrapper, not a fragment: Next scrolls to the page's first element on navigation, and the header is fixed.
    <div>
      <SiteHeader business={business} nav={c.nav} overHero={false} />
      <main id="main" className="pt-16 lg:pt-[72px]">
        {view === "wedding" || view === "all" ? (
          <EventBuilder key={view} view={view} />
        ) : (
          <section className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-8 lg:pt-12">
            <h1 className="mb-7 max-w-3xl text-title font-light">{c.builder.heading.title}</h1>
            <KioskChoices />
            <p className="mt-5 text-sm text-muted">Planning a debut, birthday or company event? Start the same way and choose your event type.</p>
          </section>
        )}
        <InquiryForm section={c.inquiry} business={business} steps={c.bookingSteps.items} />
      </main>
      <SiteFooter business={business} nav={c.nav} footer={c.footer} />
    </div>
  );
}
