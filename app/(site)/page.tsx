import { getContent } from "@/lib/store";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileActionBar } from "@/components/mobile-action-bar";
import { Hero } from "@/components/sections/hero";
import { Catering, MenuBoard } from "@/components/sections/catering";
import { CreateTeaser } from "@/components/sections/create-teaser";
import { Occasions } from "@/components/sections/occasions";
import { BookingSteps } from "@/components/sections/booking-steps";
import { Venue } from "@/components/sections/venue";
import { Suppliers } from "@/components/sections/suppliers";
import { Faq } from "@/components/sections/faq";
import { InquiryForm } from "@/components/sections/inquiry-form";
import { Location } from "@/components/sections/location";

export default async function Home() {
  const c = await getContent();
  const { business } = c;
  return (
    <>
      <SiteHeader business={business} nav={c.nav} />
      <main id="main" className="landing">
        <Hero hero={c.hero} />
        <Occasions section={c.occasions} />
        <MenuBoard section={c.menu} />
        <Catering section={c.catering} />
        <Venue section={c.venue} />
        <CreateTeaser section={c.create} />
        <Suppliers section={c.suppliers} />
        {/* TODO(owner): add testimonials once real reviews (with permission) are available */}
        <BookingSteps section={c.bookingSteps} />
        <InquiryForm section={c.inquiry} business={business} />
        <Faq section={c.faq} business={business} />
        <Location section={c.location} business={business} />
      </main>
      <SiteFooter business={business} nav={c.nav} footer={c.footer} />
      <MobileActionBar business={business} />
    </>
  );
}
