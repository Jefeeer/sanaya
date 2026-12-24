import { Plus } from "lucide-react";
import type { SiteContent } from "@/lib/content-schema";
import { SectionHeading } from "../ui";
import { JsonLd } from "../json-ld";

export function Faq({ section, business }: { section: SiteContent["faq"]; business: SiteContent["business"] }) {
  const faqs = section.items.filter((f) => f.a);
  return (
    <section id="faq" className="bg-mist">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:py-28">
      <div>
        <SectionHeading heading={section.heading} />
        <p className="mt-4 text-lg text-muted">
          Don&rsquo;t see yours?{" "}
          <a href={business.messenger} target="_blank" rel="noopener" className="text-ink underline decoration-marigold underline-offset-4 hover:text-leaf-deep">
            Ask us on Messenger
          </a>
          .
        </p>
      </div>
      <div className="divide-y divide-ink/20 border-y border-ink/20">
        {faqs.map((f, i) => (
          <details key={i} className="group py-1 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold transition-colors hover:text-leaf-deep">
              {f.q}
              <Plus className="size-5 shrink-0 text-leaf transition-transform duration-300 group-open:rotate-45" aria-hidden />
            </summary>
            <p className="pb-5 pr-10 max-w-2xl leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      </div>
    </section>
  );
}
