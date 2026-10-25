import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sections } from "@/lib/content-schema";
import { customizedSections } from "@/lib/store";
import { PageHeader, card } from "@/components/admin/ui";

export const metadata = { title: "Website content" };

export default async function ContentIndex() {
  await requireAdmin();
  const customized = new Set(await customizedSections());
  return (
    <>
      <PageHeader title="Website content" description="Edit any section of the landing page. Changes go live as soon as you save." />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map((s) => (
          <li key={s.key}>
            <Link href={`/admin/content/${s.key}`} className={`${card} flex items-center gap-4 p-4 transition hover:border-moss/40 sm:p-5`}>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-sm">
                  {s.label}
                  {customized.has(s.key) && <span className="rounded-full bg-moss/10 px-2 py-0.5 text-[0.65rem] text-moss">Edited</span>}
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted">{s.hint}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
