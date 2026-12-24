import Image from "next/image";
import markDark from "@/public/images/logo-mark-dark.png";
import markLight from "@/public/images/logo-mark-light.png";

const marks = { dark: markDark, light: markLight };

/**
 * Sanaya's own wordmark (from their Facebook profile) with "Catering" set beneath it.
 * TODO(owner): replace with the official Sanaya Catering logo when there is one.
 * Sized by font-size, so set a text-* class to scale the whole lockup.
 */
export function Logo({ tone = "dark", className = "text-[1rem]", preload }: { tone?: "dark" | "light"; className?: string; preload?: boolean }) {
  return (
    <span className={`inline-flex w-[6.6em] flex-col items-stretch ${tone === "dark" ? "text-ink" : "text-paper"} ${className}`}>
      <Image src={marks[tone]} alt="Sanaya" className="h-auto w-full" preload={preload} sizes="220px" quality={80} />
      <span className="mt-[.3em] flex items-center gap-[.5em] leading-none">
        <span aria-hidden className="h-px flex-1 bg-marigold" />
        <span className="font-display text-[.72em] font-medium uppercase tracking-[.2em]">Catering</span>
        <span aria-hidden className="h-px flex-1 bg-marigold" />
      </span>
    </span>
  );
}
