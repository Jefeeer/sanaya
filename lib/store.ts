import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { defaultContent } from "@/content/site";
import type { SiteContent } from "./content-schema";
import type { Inquiry } from "./validators";
import type { Selection } from "./offers";
import { demoInquiries } from "./demo-inquiries";

/**
 * Demo persistence: JSON files on local disk (DATA_DIR, default ./.data; /tmp on Vercel).
 * Until the first save, inquiries come from lib/demo-inquiries.ts.
 * ponytail: on Vercel /tmp is per instance and wiped on cold starts, so live changes reset to the
 * demo data. Fine for demo mode; swap these functions for a database before going live.
 */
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

export async function listInquiries(): Promise<InquiryRecord[]> {
  const all = await readJson<InquiryRecord[]>("inquiries.json", demoInquiries());
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getInquiry(id: string) {
  return (await listInquiries()).find((i) => i.id === id) ?? null;
}

export async function addInquiry(data: Omit<InquiryRecord, "id" | "createdAt" | "updatedAt" | "status" | "notes">): Promise<InquiryRecord> {
  const now = new Date().toISOString();
  const record: InquiryRecord = { ...data, id: randomUUID(), createdAt: now, updatedAt: now, status: "new", notes: "" };
  await mutateJson<InquiryRecord[]>("inquiries.json", demoInquiries(), (all) => ({ next: [...all, record] }));
  return record;
}

export async function updateInquiry(id: string, patch: Partial<Pick<InquiryRecord, "status" | "notes">>) {
  const found = await mutateJson<InquiryRecord[], boolean>("inquiries.json", demoInquiries(), (all) => {
    const i = all.findIndex((r) => r.id === id);
    if (i !== -1) all[i] = { ...all[i], ...patch, updatedAt: new Date().toISOString() };
    return { next: all, result: i !== -1 };
  });
  return found === true;
}

export async function deleteInquiry(id: string) {
  await mutateJson<InquiryRecord[]>("inquiries.json", demoInquiries(), (all) => ({ next: all.filter((r) => r.id !== id) }));
}
