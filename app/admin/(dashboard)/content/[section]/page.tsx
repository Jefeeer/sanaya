import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sections } from "@/lib/content-schema";
import { customizedSections, getContent } from "@/lib/store";
import { PageHeader } from "@/components/admin/ui";
import { SectionEditor } from "@/components/admin/section-editor";

export async function generateMetadata({ params }: PageProps<"/admin/content/[section]">) {
  const { section } = await params;
  return { title: sections.find((s) => s.key === section)?.label ?? "Content" };
}

export default async function EditSection({ params }: PageProps<"/admin/content/[section]">) {
  await requireAdmin();
  const { section } = await params;
  const meta = sections.find((s) => s.key === section);
  if (!meta) notFound();
  const [content, customized] = await Promise.all([getContent(), customizedSections()]);

  return (
    <>
      <Link href="/admin/content" className="mb-4 inline-flex min-h-11 items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> All sections
      </Link>
      <PageHeader title={meta.label} description={meta.hint} />
      <SectionEditor key={meta.key} sectionKey={meta.key} label={meta.label} initial={content[meta.key]} customized={customized.includes(meta.key)} />
    </>
  );
}
