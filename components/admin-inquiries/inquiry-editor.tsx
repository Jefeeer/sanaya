"use client";

import { useActionState } from "react";
import { Loader2, Check, Trash2 } from "lucide-react";
import { removeInquiry, saveInquiry, type InquiryActionState } from "@/app/admin/actions/inquiries";
import { card, field, panelTitle, pill } from "@/components/admin/ui";
import type { InquiryRecord } from "@/lib/store";
import { statusStyle } from "./status-badge";

const options = [
  { value: "new", hint: "Not replied yet" },
  { value: "contacted", hint: "Talking, quote sent" },
  { value: "booked", hint: "Date confirmed" },
  { value: "closed", hint: "Didn't go ahead" },
] as const;

export function InquiryEditor({ inquiry }: { inquiry: InquiryRecord }) {
  const initial: InquiryActionState = { status: "idle" };
  const [state, action, pending] = useActionState(saveInquiry, initial);

  return (
    <div className="space-y-4">
      <form action={action} className={`${card} p-5 sm:p-6`}>
        <input type="hidden" name="id" value={inquiry.id} />
        <h2 className={panelTitle}>Manage</h2>
        <fieldset className="mt-4">
          <legend className="text-sm text-muted">Status</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {options.map(({ value, hint }) => (
              <label key={value} className="cursor-pointer">
                <input type="radio" name="status" value={value} defaultChecked={inquiry.status === value} className="peer sr-only" />
                <span className="flex min-h-14 flex-col justify-center rounded-xl border border-ink/10 px-3 py-2 transition hover:border-ink/25 peer-checked:border-moss peer-checked:bg-moss/[.06] peer-checked:ring-1 peer-checked:ring-moss peer-focus-visible:ring-2 peer-focus-visible:ring-terracotta">
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    <span aria-hidden className={`size-1.5 rounded-full ${statusStyle[value].dot}`} />
                    {statusStyle[value].label}
                  </span>
                  <span className="text-xs text-muted">{hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="mt-5 block text-sm text-muted">
          Internal notes
          <textarea
            name="notes"
            defaultValue={inquiry.notes}
            maxLength={4000}
            rows={6}
            className={`${field} leading-relaxed text-ink`}
            placeholder="Quote sent, tasting on Sat 2pm, deposit pending…"
          />
        </label>
        <p className="mt-1 text-xs text-muted">Only your team sees these.</p>

        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className={`flex items-center gap-1.5 text-sm ${state.status === "error" ? "text-red-800" : "text-moss"}`} aria-live="polite">
            {state.status === "saved" && <Check className="size-4" aria-hidden />}
            {state.message}
          </p>
          <button disabled={pending} className={`${pill.primary} w-full sm:w-auto`}>
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {pending ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>

      <form
        action={removeInquiry}
        onSubmit={(event) => {
          if (!window.confirm(`Delete ${inquiry.name}'s inquiry permanently? This cannot be undone.`)) event.preventDefault();
        }}
        className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-red-900/15 px-5 py-3"
      >
        <input type="hidden" name="id" value={inquiry.id} />
        <p className="text-xs text-muted">Spam or duplicate?</p>
        <button className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-red-800 transition hover:bg-red-50">
          <Trash2 className="size-4" aria-hidden /> Delete
        </button>
      </form>
    </div>
  );
}
