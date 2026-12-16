export const field =
  "mt-1.5 w-full rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink/35 focus:border-moss focus:ring-4 focus:ring-moss/10";

export const card = "rounded-2xl border border-ink/[.07] bg-white shadow-[0_1px_2px_rgba(34,38,31,.04),0_8px_24px_-18px_rgba(34,38,31,.25)]";

/** Small sans heading used inside cards (page titles use the display serif). */
export const panelTitle = "font-sans text-[0.95rem] font-semibold tracking-normal text-ink";

export const pill = {
  primary: "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-moss px-5 text-sm font-medium text-cream transition hover:bg-moss-deep disabled:opacity-60",
  ghost: "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink/12 bg-white px-4 text-sm text-ink transition hover:border-moss/40 hover:bg-linen/40",
};

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="text-xs font-medium uppercase tracking-[0.14em] text-terracotta-deep">{eyebrow}</p>}
        <h1 className="mt-1.5 text-[2rem] font-normal leading-tight sm:text-[2.4rem]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-[0.95rem]">{description}</p>}
      </div>
      {children && <div className="flex shrink-0 flex-wrap gap-2">{children}</div>}
    </div>
  );
}

const tones = ["bg-[#e9dccb] text-[#7a4a2c]", "bg-[#dfe5d6] text-moss-deep", "bg-[#efe1d0] text-terracotta-deep", "bg-[#e4e0d6] text-ink"];

export function Avatar({ name, initials, className = "size-10 text-sm" }: { name: string; initials: string; className?: string }) {
  const tone = tones[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % tones.length];
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-full font-medium ${tone} ${className}`}>
      {initials}
    </span>
  );
}

export function EmptyState({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-linen text-terracotta-deep">{icon}</span>
      <p className="mt-4 text-sm font-medium">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-muted">{body}</p>
    </div>
  );
}

const dayTile = (ymd: string) => {
  const d = new Date(`${ymd}T00:00:00Z`);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-PH", { timeZone: "UTC", ...o }).format(d);
  return { month: f({ month: "short" }), day: f({ day: "numeric" }), weekday: f({ weekday: "short" }) };
};

export function DateTile({ ymd, dark, small }: { ymd: string; dark?: boolean; small?: boolean }) {
  const t = dayTile(ymd);
  return (
    <span
      className={`flex shrink-0 flex-col items-center justify-center rounded-xl text-center leading-none ${
        small ? "size-12" : "size-16"
      } ${dark ? "bg-cream text-ink" : "bg-linen text-ink"}`}
    >
      <span className={`font-medium uppercase tracking-wider text-terracotta-deep ${small ? "text-[0.6rem]" : "text-[0.65rem]"}`}>{t.month}</span>
      <span className={`font-serif ${small ? "mt-0.5 text-xl" : "mt-1 text-[1.65rem]"}`}>{t.day}</span>
      {!small && <span className="mt-0.5 text-[0.6rem] text-muted">{t.weekday}</span>}
    </span>
  );
}
