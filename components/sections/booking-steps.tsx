import type { SiteContent } from "@/lib/content-schema";
import { SectionHeading } from "../ui";

export function BookingSteps({ section }: { section: SiteContent["bookingSteps"] }) {
  return (
    <section className="bg-mist">
      <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-24">
        <SectionHeading heading={section.heading} />
        <ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
          {section.items.map((s, i) => (
            <li key={s.title} className="border-t border-leaf pt-5">
              <h3 className="text-xl">
                <span className="mr-3 tabular-nums text-muted">{i + 1}</span>
                {s.title}
              </h3>
              <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
