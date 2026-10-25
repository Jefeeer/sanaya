"use client";

import { useActionState, useState, useTransition } from "react";
import { CheckCircle2, Loader2, RotateCcw, Save, AlertCircle } from "lucide-react";
import { contentSchema, type SectionKey } from "@/lib/content-schema";
import { resetContent, saveContent, type SaveState } from "@/app/admin/actions/content";
import { SchemaForm } from "./schema-form";

export function SectionEditor({ sectionKey, label, initial, customized }: { sectionKey: SectionKey; label: string; initial: unknown; customized: boolean }) {
  const [value, setValue] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [state, action, saving] = useActionState<SaveState, FormData>(saveContent.bind(null, sectionKey), { status: "idle" });
  const [resetting, startReset] = useTransition();
  const errors = state.status === "error" ? state.fieldErrors : {};

  return (
    <form action={action} onSubmit={() => setDirty(false)} className="pb-44 sm:pb-28">
      <input type="hidden" name="value" value={JSON.stringify(value)} />
      <div className="rounded-2xl border border-ink/10 bg-white/70 p-4 sm:p-6">
        <SchemaForm
          schema={contentSchema.shape[sectionKey]}
          value={value}
          label={label}
          errors={errors}
          onChange={(v) => {
            setValue(v);
            setDirty(true);
          }}
        />
      </div>

      {/* Sticky save bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-ink/10 bg-cream/95 backdrop-blur lg:left-[248px]">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-8">
          <div aria-live="polite" className="w-full min-w-0 text-sm sm:w-auto sm:flex-1">
            {dirty ? (
              <span className="text-muted">Unsaved changes</span>
            ) : state.status === "error" ? (
              <span className="inline-flex items-center gap-1.5 text-red-800">
                <AlertCircle className="size-4 shrink-0" aria-hidden /> {state.message}
              </span>
            ) : state.status === "saved" ? (
              <span className="inline-flex items-center gap-1.5 text-moss">
                <CheckCircle2 className="size-4 shrink-0" aria-hidden /> Saved and live on the site.
              </span>
            ) : null}
          </div>
          {customized && (
            <button
              type="button"
              disabled={resetting}
              onClick={() => {
                if (!confirm(`Reset "${label}" to the original content? Your edits to this section will be lost.`)) return;
                startReset(async () => {
                  const fresh = await resetContent(sectionKey);
                  if (fresh) setValue(fresh);
                  setDirty(false);
                });
              }}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-ink/20 px-4 py-2.5 text-sm transition hover:border-ink disabled:opacity-70 sm:flex-none"
            >
              <RotateCcw className="size-4" aria-hidden /> Reset to default
            </button>
          )}
          <button
            disabled={saving}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-moss px-5 py-2.5 text-sm font-medium text-cream transition hover:bg-moss-deep disabled:opacity-70 sm:flex-none"
          >
            {saving ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Save className="size-4" aria-hidden />}
            Save changes
          </button>
        </div>
      </div>
    </form>
  );
}
