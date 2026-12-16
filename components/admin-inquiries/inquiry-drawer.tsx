"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { X, Maximize2 } from "lucide-react";
import type { InquiryRecord } from "@/lib/store";
import { InquiryDetailView } from "./inquiry-detail";

/**
 * Opens the inquiry drawer instantly, with no server round trip: rows are plain links marked `data-drawer`,
 * and clicks become `?open=<id>` via history.pushState (Next keeps useSearchParams in sync). Back button,
 * refresh and shared links all work because the state lives in the URL.
 */
export function InquiryDrawerController({ inquiries, today }: { inquiries: InquiryRecord[]; today: string }) {
  const params = useSearchParams();
  const openId = params.get("open");
  const open = openId ? inquiries.find((i) => i.id === openId) : undefined;

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest<HTMLAnchorElement>("a[data-drawer]");
      if (!a) return;
      e.preventDefault();
      window.history.pushState(null, "", a.href);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const close = () => {
    const next = new URLSearchParams(params);
    next.delete("open");
    window.history.replaceState(null, "", `?${next}`);
  };

  if (!open) return null;
  return (
    <InquiryDrawer key={open.id} title={`Inquiry from ${open.name}`} fullHref={`/admin/inquiries/${open.id}`} onClose={close}>
      <InquiryDetailView inquiry={open} today={today} stacked />
    </InquiryDrawer>
  );
}

function InquiryDrawer({ title, fullHref, onClose, children }: { title: string; fullHref: string; onClose: () => void; children: React.ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      // Keep Tab inside the drawer while it is open.
      if (e.key === "Tab" && panel.current) {
        const items = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last?.focus());
        else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first?.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
      <div aria-hidden onClick={onClose} className="absolute inset-0 animate-[fade-in_.2s_ease-out] bg-night/45 backdrop-blur-[2px]" />
      <div
        ref={panel}
        tabIndex={-1}
        className="absolute inset-y-0 right-0 flex w-full animate-[drawer-in_.32s_var(--ease-soft)] flex-col bg-[#f4f1ea] shadow-[-30px_0_80px_-30px_rgba(26,32,24,.5)] outline-none sm:w-[min(640px,92vw)] sm:rounded-l-3xl"
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-ink/[.07] px-3 sm:px-5">
          <p className="truncate pl-1 text-sm font-medium text-muted">Inquiry details</p>
          <div className="flex items-center gap-1">
            <Link href={fullHref} className="grid size-11 place-items-center rounded-full text-muted transition hover:bg-ink/5 hover:text-ink" aria-label="Open as full page" title="Open as full page">
              <Maximize2 className="size-4" aria-hidden />
            </Link>
            <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-full text-ink transition hover:bg-ink/5" aria-label="Close details">
              <X className="size-5" aria-hidden />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain p-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-5">{children}</div>
      </div>
    </div>
  );
}
