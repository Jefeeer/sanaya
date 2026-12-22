import { getContent } from "@/lib/store";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileActionBar } from "@/components/mobile-action-bar";
import { Hero } from "@/components/sections/hero";
import { EventTypes } from "@/components/sections/event-types";
import { Spaces } from "@/components/sections/spaces";
import { MenuStory } from "@/components/sections/menu-story";
import { Packages } from "@/components/sections/packages";
import { Suppliers } from "@/components/sections/suppliers";
import { WhySanaya } from "@/components/sections/why-sanaya";
import { Gallery } from "@/components/sections/gallery";
import { EventBuilder } from "@/components/sections/event-builder";
import { Faq } from "@/components/sections/faq";
import { InquiryForm } from "@/components/sections/inquiry-form";
import { Location } from "@/components/sections/location";

export default async function Home() {
  const c = await getContent();
  const { business } = c;
  return (
    <>
      <SiteHeader business={business} nav={c.nav} />
      <main id="main">
        <Hero hero={c.hero} business={business} />
        <WhySanaya section={c.whySanaya} />
        <EventTypes section={c.eventTypes} />
        <Spaces section={c.spaces} />
        <MenuStory section={c.menuStory} />
        <Packages section={c.packages} />
        <Suppliers section={c.suppliers} />
        <Gallery section={c.gallery} business={business} />
        <EventBuilder section={c.builder} />
        {/* TODO(owner): add a testimonials carousel once real reviews (with permission) are available */}
        <InquiryForm section={c.inquiry} business={business} steps={c.bookingSteps.items} />
        <Faq section={c.faq} business={business} />
        <Location section={c.location} business={business} />
      </main>
      <SiteFooter business={business} nav={c.nav} footer={c.footer} />
      <MobileActionBar business={business} />
    </>
  );
}
