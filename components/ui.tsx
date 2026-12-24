import { Reveal } from "./reveal";
import type { Heading } from "@/lib/content-schema";

const base = "inline-flex min-h-12 items-center justify-center gap-2 rounded-sm px-6 py-3 text-base font-semibold transition-colors duration-200";
export const btn = {
  primary: `${base} bg-leaf text-white hover:bg-leaf-deep`,
  dark: `${base} bg-ink text-paper hover:bg-leaf-deep`,
  outline: `${base} border border-ink/30 text-ink hover:border-ink hover:bg-ink hover:text-paper`,
  light: `${base} bg-paper text-ink hover:bg-marigold`,
  outlineLight: `${base} border border-paper/50 text-paper hover:bg-paper hover:text-ink`,
};

export function SectionHeading({ heading, tone = "light" }: { heading: Heading; tone?: "light" | "dark" }) {
  return (
    <Reveal className="max-w-3xl">
      <h2 className={`text-title ${tone === "dark" ? "text-paper" : "text-ink"}`}>{heading.title}</h2>
      {heading.intro && <p className={`mt-4 max-w-xl text-lg leading-relaxed ${tone === "dark" ? "text-paper/80" : "text-muted"}`}>{heading.intro}</p>}
    </Reveal>
  );
}
