"use client";

import { useActionState } from "react";
import { Loader2, Save, Trash2 } from "lucide-react";
import { removeInquiry, saveInquiry, type InquiryActionState } from "@/app/admin/actions/inquiries";
import { field } from "@/components/admin/ui";
import type { InquiryRecord } from "@/lib/store";

const INQUIRY_STATUSES = ["new", "contacted", "booked", "closed"] as const;

export function InquiryEditor({ inquiry }: { inquiry: InquiryRecord }) {
  const initial: InquiryActionState = { status: "idle" };
  const [state, action, pending] = useActionState(saveInquiry, initial);

  return (
    <div className="space-y-4">
      <form action={action} className="rounded-2xl border border-ink/10 bg-white/70 p-4 sm:p-6">
        <input type="hidden" name="id" value={inquiry.id} />
        <div className="grid gap-5">
          <label className="block text-sm">
            Status
            <select name="status" defaultValue={inquiry.status} className={field}>
              {INQUIRY_STATUSES.map((status) => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}
            </select>
          </label>
          <label className="block text-sm">
            Internal notes
            <textarea name="notes" defaultValue={inquiry.notes} maxLength={4000} rows={7} className={field} placeholder="Add follow-up details, payment notes, or reminders…" />
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className={`text-sm ${state.status === "error" ? "text-red-800" : "text-moss"}`} aria-live="polite">{state.message}</p>
            <button disabled={pending} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-moss px-5 py-2.5 text-sm font-medium text-cream hover:bg-moss-deep disabled:opacity-60">
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Save className="size-4" aria-hidden />}
              Save changes
            </button>
          </div>
        </div>
      </form>

      <form action={removeInquiry} onSubmit={(event) => { if (!window.confirm("Delete this inquiry permanently? This cannot be undone.")) event.preventDefault(); }}>
        <input type="hidden" name="id" value={inquiry.id} />
        <button className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2.5 text-sm text-red-800 hover:bg-red-50">
          <Trash2 className="size-4" aria-hidden /> Delete inquiry
        </button>
      </form>
    </div>
  );
}
