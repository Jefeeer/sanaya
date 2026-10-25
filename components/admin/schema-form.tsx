"use client";

import { z } from "zod";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { field } from "./ui";

/**
 * Renders an editable form for any value described by a Zod schema
 * (objects, arrays, strings, numbers, booleans, enums, nullable). The admin
 * content editor uses it so every landing-page section gets a form for free.
 */

type Schema = z.ZodType;
type Path = (string | number)[];
export type FieldErrors = Record<string, string>;

const labels: Record<string, string> = {
  q: "Question",
  a: "Answer (empty shows the fallback)",
  src: "Image URL",
  alt: "Image description (alt text)",
  href: "Link",
  forWho: "Who it's for",
  pax: "Guests included",
  startingPrice: "Starting price (₱)",
  tall: "Tall photo",
  featured: "Highlight as most requested",
  inquiryType: "Inquiry form event type",
  packageId: "Suggested package id",
  lat: "Latitude",
  lng: "Longitude",
  geo: "Map pin",
  full: "Full address (one line)",
  intro: "Intro (optional)",
  replyPromise: "Reply-time promise (optional)",
  listedOn: "Listed on (optional)",
  ctaTitle: "Closing headline",
  ctaButton: "Button label",
};

const hints: Record<string, string> = {
  title: "Wrap words in *asterisks* to show them in the accent italic.",
  ctaTitle: "Wrap words in *asterisks* to show them in the accent italic.",
  src: "A file in /public (e.g. /images/hall.jpg) or an images.unsplash.com link.",
  capacity: "e.g. 50–200 guests. Empty shows “Capacity on request”.",
  startingPrice: "Empty shows “Quoted for your date”.",
  packageId: "Must match a package id, e.g. classic.",
  setting: "Leave unset to hide.",
};

const humanize = (key: string) =>
  labels[key] ?? key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

function unwrap(schema: Schema): { base: Schema; nullable: boolean } {
  let s = schema;
  let nullable = false;
  for (;;) {
    const t = s.def.type;
    if (t === "nullable") nullable = true;
    if (t === "nullable" || t === "optional" || t === "default") s = (s as z.ZodNullable<Schema>).unwrap();
    else return { base: s, nullable };
  }
}

function maxItems(schema: z.ZodArray<Schema>) {
  const checks = (schema.def.checks ?? []).map((c) => c._zod.def as { check: string; maximum?: number; length?: number });
  const max = checks.find((c) => c.check === "max_length")?.maximum;
  const exact = checks.find((c) => c.check === "length_equals")?.length;
  return { max: exact ?? max ?? Infinity, fixed: exact !== undefined };
}

/** A blank value for a new array item. */
function blank(schema: Schema): unknown {
  const { base, nullable } = unwrap(schema);
  if (nullable && base.def.type !== "object") return null;
  switch (base.def.type) {
    case "object":
      return Object.fromEntries(Object.entries((base as z.ZodObject).shape).map(([k, v]) => [k, blank(v as Schema)]));
    case "array":
      return [];
    case "number":
      return 0;
    case "boolean":
      return false;
    case "enum":
      return (base as z.ZodEnum).options[0];
    default:
      return "";
  }
}

function setAt(root: unknown, path: Path, value: unknown): unknown {
  if (!path.length) return value;
  const [head, ...rest] = path;
  const copy = (Array.isArray(root) ? [...root] : { ...(root as object) }) as Record<string | number, unknown>;
  copy[head] = setAt(copy[head], rest, value);
  return copy;
}

export function SchemaForm({
  schema,
  value,
  onChange,
  errors,
  label,
}: {
  schema: Schema;
  value: unknown;
  onChange: (v: unknown) => void;
  errors: FieldErrors;
  label: string;
}) {
  const set = (path: Path, v: unknown) => onChange(setAt(value, path, v));
  return <Node schema={schema} value={value} path={[]} set={set} errors={errors} label={label} />;
}

type NodeProps = {
  schema: Schema;
  value: unknown;
  path: Path;
  set: (path: Path, v: unknown) => void;
  errors: FieldErrors;
  label?: string;
  hideLabel?: boolean;
};

function Node({ schema, value, path, set, errors, label, hideLabel }: NodeProps) {
  const { base, nullable } = unwrap(schema);
  const key = String(path.at(-1) ?? "");
  const id = `f-${path.join("-") || "root"}`;
  const error = errors[path.join(".")];
  const name = label ?? humanize(key);
  const hint = hints[key];

  const meta = (
    <>
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && (
        <span id={`${id}-err`} className="mt-1 block text-xs text-red-800">
          {error}
        </span>
      )}
    </>
  );
  const aria = { id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-err` : undefined };

  switch (base.def.type) {
    case "object": {
      const shape = (base as z.ZodObject).shape as Record<string, Schema>;
      const v = (value ?? {}) as Record<string, unknown>;
      const isPhoto = "src" in shape && "alt" in shape;
      const body = (
        <div className="grid gap-4 sm:grid-cols-2">
          {isPhoto && typeof v.src === "string" && v.src && (
            <img src={v.src} alt="" className="aspect-[16/9] w-full rounded-xl bg-linen object-cover sm:col-span-2 sm:max-w-sm" />
          )}
          {Object.entries(shape).map(([k, s]) => {
            const b = unwrap(s).base;
            const wide = b.def.type === "object" || b.def.type === "array" || ((b as z.ZodString).maxLength ?? 0) > 160;
            return (
              <div key={k} className={wide ? "sm:col-span-2" : ""}>
                <Node schema={s} value={v[k]} path={[...path, k]} set={set} errors={errors} />
              </div>
            );
          })}
        </div>
      );
      if (!path.length || hideLabel) return body;
      return (
        <fieldset className="rounded-2xl border border-ink/10 bg-cream/40 p-4">
          <legend className="px-1 text-sm font-medium">{name}</legend>
          {body}
          {error && <p className="mt-2 text-xs text-red-800">{error}</p>}
        </fieldset>
      );
    }

    case "array": {
      const arr = base as z.ZodArray<Schema>;
      const items = (value ?? []) as unknown[];
      const { max, fixed } = maxItems(arr);
      const simple = unwrap(arr.element).base.def.type !== "object";
      const move = (i: number, d: number) => {
        const next = [...items];
        [next[i], next[i + d]] = [next[i + d], next[i]];
        set(path, next);
      };
      return (
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-medium">{name}</p>
            <span className="text-xs text-muted">{items.length}{fixed ? ` of ${max}` : ""} item{items.length === 1 ? "" : "s"}</span>
          </div>
          {error && <p className="mt-1 text-xs text-red-800">{error}</p>}
          <ol className="mt-2 space-y-2">
            {items.map((item, i) => (
              <li key={i} className={simple ? "flex items-start gap-2" : "rounded-2xl border border-ink/10 bg-white/60 p-3 sm:p-4"}>
                {!simple && (
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs text-muted">#{i + 1}</span>
                    <ItemActions i={i} count={items.length} fixed={fixed} move={move} remove={() => set(path, items.filter((_, j) => j !== i))} />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <Node schema={arr.element} value={item} path={[...path, i]} set={set} errors={errors} label={`${name} #${i + 1}`} hideLabel />
                </div>
                {simple && (
                  <div className="pt-1.5">
                    <ItemActions i={i} count={items.length} fixed={fixed} move={move} remove={() => set(path, items.filter((_, j) => j !== i))} />
                  </div>
                )}
              </li>
            ))}
          </ol>
          {!fixed && items.length < max && (
            <button
              type="button"
              onClick={() => set(path, [...items, blank(arr.element)])}
              className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-dashed border-ink/25 px-3.5 py-2 text-sm transition hover:border-moss hover:text-moss"
            >
              <Plus className="size-4" aria-hidden /> Add {simple ? "item" : name.toLowerCase().replace(/s$/, "")}
            </button>
          )}
        </div>
      );
    }

    case "boolean":
      return (
        <label className="flex min-h-11 items-center gap-2.5 text-sm" htmlFor={id}>
          <input {...aria} type="checkbox" checked={Boolean(value)} onChange={(e) => set(path, e.target.checked)} className="size-4 accent-[var(--color-moss)]" />
          {name}
        </label>
      );

    case "enum":
      return (
        <label className="block text-sm" htmlFor={id}>
          {name}
          <select {...aria} value={value === null ? "" : String(value)} onChange={(e) => set(path, e.target.value === "" && nullable ? null : e.target.value)} className={field}>
            {nullable && <option value="">— Not set —</option>}
            {(base as z.ZodEnum).options.map((o) => (
              <option key={String(o)}>{String(o)}</option>
            ))}
          </select>
          {meta}
        </label>
      );

    case "number":
      return (
        <label className="block text-sm" htmlFor={id}>
          {name}
          <input
            {...aria}
            type="number"
            step="any"
            value={value === null || value === undefined ? "" : String(value)}
            onChange={(e) => set(path, e.target.value === "" ? (nullable ? null : 0) : Number(e.target.value))}
            className={field}
          />
          {meta}
        </label>
      );

    default: {
      const long = ((base as z.ZodString).maxLength ?? 0) > 160;
      const common = { ...aria, value: String(value ?? ""), onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(path, e.target.value), className: field };
      return (
        <label className="block text-sm" htmlFor={id}>
          <span className={hideLabel ? "sr-only" : undefined}>{name}</span>
          {long ? <textarea {...common} rows={3} /> : <input {...common} />}
          {meta}
        </label>
      );
    }
  }
}

function ItemActions({ i, count, fixed, move, remove }: { i: number; count: number; fixed: boolean; move: (i: number, d: number) => void; remove: () => void }) {
  const b = "grid size-11 place-items-center rounded-full text-muted transition hover:bg-linen hover:text-ink disabled:opacity-30";
  return (
    <div className="flex shrink-0 items-center">
      <button type="button" className={b} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move item ${i + 1} up`}>
        <ArrowUp className="size-4" aria-hidden />
      </button>
      <button type="button" className={b} disabled={i === count - 1} onClick={() => move(i, 1)} aria-label={`Move item ${i + 1} down`}>
        <ArrowDown className="size-4" aria-hidden />
      </button>
      {!fixed && (
        <button type="button" className={`${b} hover:text-red-800`} onClick={remove} aria-label={`Remove item ${i + 1}`}>
          <Trash2 className="size-4" aria-hidden />
        </button>
      )}
    </div>
  );
}
