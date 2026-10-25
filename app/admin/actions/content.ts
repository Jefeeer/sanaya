"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { contentSchema, type SectionKey } from "@/lib/content-schema";
import { saveSection } from "@/lib/store";
import { defaultContent } from "@/content/site";

export type SaveState =
  | { status: "idle" }
  | { status: "saved"; at: string }
  | { status: "error"; message: string; fieldErrors: Record<string, string> };

const isSection = (k: string): k is SectionKey => Object.hasOwn(contentSchema.shape, k);

export async function saveContent(key: string, _prev: SaveState, formData: FormData): Promise<SaveState> {
  await requireAdmin();
  if (!isSection(key)) return { status: "error", message: "Unknown section.", fieldErrors: {} };

  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get("value") ?? ""));
  } catch {
    return { status: "error", message: "Could not read the form. Reload and try again.", fieldErrors: {} };
  }

  const parsed = contentSchema.shape[key].safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
    const n = Object.keys(fieldErrors).length;
    return { status: "error", message: `Please fix ${n} highlighted field${n === 1 ? "" : "s"}.`, fieldErrors };
  }

  try {
    await saveSection(key, parsed.data as never);
  } catch (e) {
    console.error("Saving content failed", e);
    return { status: "error", message: "Saving failed: the server could not write its data folder.", fieldErrors: {} };
  }
  revalidatePath("/", "layout");
  return { status: "saved", at: new Date().toISOString() };
}

/** Drops the saved edits for a section and returns its default content. */
export async function resetContent(key: string) {
  await requireAdmin();
  if (!isSection(key)) return null;
  await saveSection(key, null);
  revalidatePath("/", "layout");
  return defaultContent[key];
}
