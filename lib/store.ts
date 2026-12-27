import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { defaultContent } from "@/content/site";
import type { SiteContent } from "./content-schema";
import type { Inquiry } from "./validators";
import type { Selection } from "./offers";
import { demoInquiries } from "./demo-inquiries";

/**
 * Inquiries live in Supabase (table: supabase/migrations) once SUPABASE_URL and SUPABASE_SECRET_KEY are set.
 * The secret key skips row level security: server only, never NEXT_PUBLIC_.
 */
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
const db = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;

/**
 * Demo mode, without Supabase: JSON files on local disk (DATA_DIR, default ./.data; /tmp on Vercel),
 * starting from the sample inquiries in lib/demo-inquiries.ts.
 */
export const demoMode = !db;
const dir =
  process.env.DATA_DIR ||
  (process.env.VERCEL ? "/tmp/sanaya-data" : path.join(/*turbopackIgnore: true*/ process.cwd(), ".data"));
const file = (name: string) => path.join(/*turbopackIgnore: true*/ dir, name);

async function readJson<T>(name: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file(name), "utf8")) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw e;
  }
}

// Read-modify-write runs through one queue so two saves in the same process can't lose each other's changes.
let queue: Promise<unknown> = Promise.resolve();
function mutateJson<T, R = void>(name: string, fallback: T, fn: (current: T) => { next: T; result?: R }): Promise<R | undefined> {
  const run = queue.then(async () => {
    const { next, result } = fn(await readJson(name, fallback));
    await mkdir(dir, { recursive: true });
    const tmp = `${file(name)}.${randomUUID()}.tmp`;
    await writeFile(tmp, JSON.stringify(next, null, 2));
    await rename(tmp, file(name));
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

/* ---------- Site content ---------- */

/** Landing-page content lives in content/site.ts; edit it there. */
export async function getContent(): Promise<SiteContent> {
  return defaultContent;
}

/* ---------- Inquiries & bookings ---------- */

export const INQUIRY_STATUSES = ["new", "contacted", "booked", "closed"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export type InquiryRecord = Omit<Inquiry, "cart"> & {
  /** Packages and suppliers the client added on the website, priced when they sent the inquiry. */
  selections?: Selection[];
  estimate?: number;
  id: string;
  createdAt: string;
  updatedAt: string;
  status: InquiryStatus;
  notes: string;
};

type Row = { id: string; created_at: string; updated_at: string; status: InquiryStatus; notes: string; details: NewInquiry };
type NewInquiry = Omit<InquiryRecord, "id" | "createdAt" | "updatedAt" | "status" | "notes">;

const toRecord = ({ details, created_at, updated_at, ...row }: Row): InquiryRecord => ({
  ...details,
  ...row,
  createdAt: new Date(created_at).toISOString(),
  updatedAt: new Date(updated_at).toISOString(),
});

export async function listInquiries(): Promise<InquiryRecord[]> {
  if (db) {
    // ponytail: Supabase returns at most 1,000 rows per request; add paging when inquiries get near that.
    const { data } = await db.from("inquiries").select().order("created_at", { ascending: false }).throwOnError();
    return (data as Row[]).map(toRecord);
  }
  const all = await readJson<InquiryRecord[]>("inquiries.json", demoInquiries());
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getInquiry(id: string) {
  if (db) {
    if (!UUID.test(id)) return null; // Postgres rejects a malformed uuid with an error
    const { data } = await db.from("inquiries").select().eq("id", id).maybeSingle().throwOnError();
    return data ? toRecord(data as Row) : null;
  }
  return (await listInquiries()).find((i) => i.id === id) ?? null;
}

export async function addInquiry(data: NewInquiry): Promise<void> {
  if (db) {
    await db.from("inquiries").insert({ details: data }).throwOnError();
    return;
  }
  // Vercel wipes /tmp, so saving there would lose a real client. Failing makes the form offer email instead.
  if (process.env.VERCEL) throw new Error("Supabase is not configured");
  const now = new Date().toISOString();
  const record: InquiryRecord = { ...data, id: randomUUID(), createdAt: now, updatedAt: now, status: "new", notes: "" };
  await mutateJson<InquiryRecord[]>("inquiries.json", demoInquiries(), (all) => ({ next: [...all, record] }));
}

export async function updateInquiry(id: string, patch: Partial<Pick<InquiryRecord, "status" | "notes">>) {
  if (db) {
    const { data } = await db.from("inquiries").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id).select("id").throwOnError();
    return data.length > 0;
  }
  const found = await mutateJson<InquiryRecord[], boolean>("inquiries.json", demoInquiries(), (all) => {
    const i = all.findIndex((r) => r.id === id);
    if (i !== -1) all[i] = { ...all[i], ...patch, updatedAt: new Date().toISOString() };
    return { next: all, result: i !== -1 };
  });
  return found === true;
}

export async function deleteInquiry(id: string) {
  if (db) {
    await db.from("inquiries").delete().eq("id", id).throwOnError();
    return;
  }
  await mutateJson<InquiryRecord[]>("inquiries.json", demoInquiries(), (all) => ({ next: all.filter((r) => r.id !== id) }));
}
