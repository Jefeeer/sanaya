import Link from "next/link";
import type { SiteContent } from "@/lib/content-schema";
import { RoomLoop } from "../kiosk/room-loop";
import { SectionHeading, btn } from "../ui";

/** The door to the kiosk. Choosing happens on /customize, not here. */
export function CreateTeaser({ section }: { section: SiteContent["create"] }) {
  return (
    <section id="create" className="bg-leaf-deep text-paper">
      <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:gap-20 lg:py-24">
        <div>
          <SectionHeading heading={section.heading} tone="dark" />
          <Link href="/customize" className={`${btn.light} mt-8`}>
            Create your event
          </Link>
        </div>
        <Link href="/customize" aria-label="Open the event builder" className="block overflow-hidden rounded-sm">
          <RoomLoop />
        </Link>
      </div>
    </section>
  );
}
