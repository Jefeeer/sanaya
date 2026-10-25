import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { defaultContent } from "@/content/site";
import { contentSchema, type SectionKey, type SiteContent } from "./content-schema";
import type { Inquiry } from "./validators";

/**
 * Demo persistence: JSON files on local disk (DATA_DIR, default ./.data).
 * ponytail: fine for one server with a writable disk (local dev, a VPS). Serverless hosts like
 * Vercel have a read-only, per-instance filesystem — swap these functions for a database there.
 */
const dir = process.env.DATA_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), ".data");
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

type ContentOverrides = Partial<Record<SectionKey, unknown>>;

/** Defaults with any saved sections on top. A saved section that no longer matches the schema is ignored. */
export async function getContent(): Promise<SiteContent> {
  const saved = await readJson<ContentOverrides>("content.json", {});
  const content = { ...defaultContent } as Record<SectionKey, unknown>;
  for (const key of Object.keys(contentSchema.shape) as SectionKey[]) {
    if (!(key in saved)) continue;
    const parsed = contentSchema.shape[key].safeParse(saved[key]);
    if (parsed.success) content[key] = parsed.data;
    else console.warn(`Ignoring saved "${key}" content that no longer matches the schema`);
  }
  return content as SiteContent;
}

/** Saves one section. `value` must already be validated. Pass `null` to reset it to the default. */
export async function saveSection<K extends SectionKey>(key: K, value: SiteContent[K] | null) {
  await mutateJson<ContentOverrides>("content.json", {}, (saved) => {
    if (value === null) delete saved[key];
    else saved[key] = value;
    return { next: saved };
  });
}

export async function customizedSections(): Promise<SectionKey[]> {
  return Object.keys(await readJson<ContentOverrides>("content.json", {})) as SectionKey[];
}

/* ---------- Inquiries & bookings ---------- */

export const INQUIRY_STATUSES = ["new", "contacted", "booked", "closed"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export type InquiryRecord = Inquiry & {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: InquiryStatus;
  notes: string;
};

export async function listInquiries(): Promise<InquiryRecord[]> {
  const all = await readJson<InquiryRecord[]>("inquiries.json", []);
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getInquiry(id: string) {
  return (await listInquiries()).find((i) => i.id === id) ?? null;
}

export async function addInquiry(data: Inquiry): Promise<InquiryRecord> {
  const now = new Date().toISOString();
  const record: InquiryRecord = { ...data, id: randomUUID(), createdAt: now, updatedAt: now, status: "new", notes: "" };
  await mutateJson<InquiryRecord[]>("inquiries.json", [], (all) => ({ next: [...all, record] }));
  return record;
}

export async function updateInquiry(id: string, patch: Partial<Pick<InquiryRecord, "status" | "notes">>) {
  const found = await mutateJson<InquiryRecord[], boolean>("inquiries.json", [], (all) => {
    const i = all.findIndex((r) => r.id === id);
    if (i !== -1) all[i] = { ...all[i], ...patch, updatedAt: new Date().toISOString() };
    return { next: all, result: i !== -1 };
  });
  return found === true;
}

export async function deleteInquiry(id: string) {
  await mutateJson<InquiryRecord[]>("inquiries.json", [], (all) => ({ next: all.filter((r) => r.id !== id) }));
}
