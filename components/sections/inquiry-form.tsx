"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { Phone, MessageCircle, Mail, Send, Loader2, AlertCircle, ShoppingBag } from "lucide-react";
import { submitInquiry, type InquiryState } from "@/app/actions/inquiry";
import type { SiteContent } from "@/lib/content-schema";
import { EVENT_TYPES } from "@/lib/inquiry-basics";
import { peso } from "@/lib/offers";
import { useCart } from "../cart/cart-context";
import { PREFILL_EVENT, type Prefill } from "../prefill";
import { useToday } from "../use-today";
import { SectionHeading } from "../ui";

const input =
  "mt-1.5 w-full rounded-xl border border-ink/55 bg-white px-3.5 py-3 text-base font-normal text-ink outline-none transition placeholder:text-ink/70 focus:border-leaf focus:bg-white focus:ring-4 focus:ring-leaf/10 aria-[invalid=true]:border-red-700";

/** The form itself: on the landing page, and as the last step of the kiosk. */
export function InquiryCard({
  section,
  business,
  defaults = {},
}: {
  section: SiteContent["inquiry"];
  business: SiteContent["business"];
  defaults?: { eventType?: string; date?: string };
}) {
  const { budgetRanges, contactMethods } = section;
  const [state, action, pending] = useActionState<InquiryState, FormData>(submitInquiry, { status: "idle" });
  const form = useRef<HTMLFormElement>(null);
  const today = useToday();
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const cart = useCart();
  const { setGuests } = cart;

  // Accept choices made elsewhere on the page
  useEffect(() => {
    const onPrefill = (e: Event) => {
      const detail = (e as CustomEvent<Prefill>).detail;
      const f = form.current;
      if (!f) return;
      for (const [name, value] of Object.entries(detail)) {
        // Guests is shared with the cart (it prices per-guest catering), so it goes through the cart.
        if (name === "guests") {
          if (value) setGuests(Number(value));
          continue;
        }
        const el = f.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
        if (el && value) el.value = value;
      }
      setTimeout(() => (f.elements.namedItem("name") as HTMLInputElement | null)?.focus({ preventScroll: true }), 900);
    };
    window.addEventListener(PREFILL_EVENT, onPrefill);
    return () => window.removeEventListener(PREFILL_EVENT, onPrefill);
  }, [setGuests]);

  useEffect(() => {
    if (state.status === "fallback") window.location.href = state.mailto;
    if (state.status === "error") form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  const fieldProps = (name: string) => ({
    name,
    id: `f-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `f-${name}-err` : undefined,
  });
  const Err = ({ name }: { name: string }) =>
    errors[name] ? (
      <span id={`f-${name}-err`} className="mt-1 block text-xs text-red-800">
        {errors[name]}
      </span>
    ) : null;

  return (
    <form
      ref={form}
      noValidate={false}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        // Calling the action manually keeps typed values if the server sends back errors.
        startTransition(() => action(data));
      }}
      className="relative self-start rounded-sm bg-mist p-5 sm:p-8"
    >
      <div aria-live="polite" role="status">
        {state.status === "error" && (
          <p className="mb-6 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-900">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {state.message}
          </p>
        )}
        {state.status === "fallback" && (
          <p className="mb-6 rounded-xl bg-leaf/10 p-4 text-sm">
            Almost there — your email app should open with your details filled in. If it doesn&rsquo;t,{" "}
            <a href={state.mailto} className="underline">tap here to send it</a> or message us on{" "}
            <a href={business.messenger} target="_blank" rel="noopener" className="underline">Messenger</a>.
          </p>
        )}
      </div>

      {/* Honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block font-medium sm:col-span-2" htmlFor="f-name">
          Full name *
          <input {...fieldProps("name")} required autoComplete="name" className={input} placeholder="Juan Dela Cruz" />
          <Err name="name" />
        </label>
        <label className="block font-medium" htmlFor="f-phone">
          Mobile number *
          <input
            {...fieldProps("phone")}
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            pattern="[0-9+\s\(\)\-]{10,18}"
            title="PH mobile number, e.g. 0917 123 4567 or +63 917 123 4567"
            className={input}
            placeholder="0917 123 4567"
          />
          <Err name="phone" />
        </label>
        <label className="block font-medium" htmlFor="f-email">
          Email *
          <input {...fieldProps("email")} required type="email" autoComplete="email" className={input} placeholder="you@email.com" />
          <Err name="email" />
        </label>
        <label className="block font-medium" htmlFor="f-eventType">
          Event type *
          <select {...fieldProps("eventType")} required defaultValue={defaults.eventType ?? ""} className={input}>
            <option value="" disabled>Choose one</option>
            {EVENT_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <Err name="eventType" />
        </label>
        <label className="block font-medium" htmlFor="f-guests">
          Estimated guests *
          <input
            {...fieldProps("guests")}
            required
            type="number"
            min={1}
            max={5000}
            inputMode="numeric"
            className={input}
            placeholder="150"
            value={cart.guests ?? ""}
            onChange={(e) => setGuests(e.target.value ? Number(e.target.value) : null)}
          />
          <Err name="guests" />
        </label>
        <label className="block font-medium" htmlFor="f-date">
          Preferred date *
          <input {...fieldProps("date")} required type="date" min={today} defaultValue={defaults.date} className={input} />
          <Err name="date" />
        </label>
        <label className="block font-medium" htmlFor="f-altDate">
          Alternate date
          <input {...fieldProps("altDate")} type="date" min={today} className={input} />
          <Err name="altDate" />
        </label>
        <label className="block font-medium sm:col-span-2" htmlFor="f-budget">
          Budget range
          <select {...fieldProps("budget")} defaultValue="" className={input}>
            <option value="">Select a range</option>
            {budgetRanges.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
        <div className="sm:col-span-2">
          <input type="hidden" name="cart" value={JSON.stringify(cart.lines)} />
          <p className="text-sm">Your selections</p>
          {cart.items.length ? (
            <div className="mt-1.5 rounded-xl border border-ink/15 bg-white/80 p-3.5">
              <ul className="space-y-1.5 text-sm">
                {cart.items.map((i) => (
                  <li key={i.id} className="flex justify-between gap-3">
                    <span className="min-w-0">
                      {i.name} <span className="text-xs text-muted">· {i.provider}</span>
                    </span>
                    <span className="shrink-0 tabular-nums text-muted">{i.amount ? peso(i.amount) : "in your quote"}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-ink/10 pt-3">
                <button type="button" onClick={() => cart.setOpen(true)} className="min-h-11 text-sm text-leaf-deep underline underline-offset-4">
                  Review or change
                </button>
                <span className="text-sm">
                  Estimate <strong className="font-display text-lg font-normal tabular-nums">{peso(cart.total)}</strong>
                </span>
              </div>
            </div>
          ) : (
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-dashed border-ink/20 p-3.5 text-sm text-muted">
              <ShoppingBag className="size-4 shrink-0" aria-hidden />
              Want an estimate?
              <Link href="/customize" className="inline-flex min-h-11 items-center text-leaf-deep underline underline-offset-4">Create your event</Link>
            </p>
          )}
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="text-sm">Best way to reach you</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {contactMethods.map((m, i) => (
              <label key={m} className="cursor-pointer">
                <input type="radio" name="contactVia" value={m} defaultChecked={m === "Messenger" || (i === 0 && !contactMethods.includes("Messenger"))} className="peer sr-only" />
                <span className="block rounded-lg border border-ink/55 bg-white px-4 py-2.5 transition peer-checked:border-leaf peer-checked:bg-leaf peer-checked:text-paper peer-focus-visible:ring-2 peer-focus-visible:ring-leaf">
                  {m}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block font-medium sm:col-span-2" htmlFor="f-message">
          Anything else we should know?
          <textarea {...fieldProps("message")} rows={4} className={input} placeholder="Theme, ceremony plans, dietary needs, questions…" />
        </label>
      </div>

      <div className="mt-7 flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-xs text-muted">We only use your details to reply to this inquiry.</p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-leaf px-7 py-4 font-semibold text-white transition-colors hover:bg-leaf-deep disabled:opacity-70 sm:w-auto"
        >
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
          {pending ? "Sending…" : "Send my inquiry"}
        </button>
      </div>
    </form>
  );
}

export function InquiryForm({
  section,
  business,
}: {
  section: SiteContent["inquiry"];
  business: SiteContent["business"];
}) {
  return (
    <section id="inquire">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:py-32">
        <div>
          <SectionHeading heading={section.heading} />
          <div className="relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-sm lg:block">
            <Image src="/images/events/round-table.webp" alt="Round table with white linen and gold chairs in Sanaya's hall" fill sizes="38vw" quality={80} className="object-cover" />
          </div>
          <div className="mt-10 space-y-3">
            <p>Prefer to talk? Reach us directly:</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <Contact href={business.messenger} icon={<MessageCircle className="size-4" />} label="Messenger" value="Chat with us" external />
              <Contact href={business.phoneHref} icon={<Phone className="size-4" />} label="Call or Viber" value={business.phoneDisplay} />
              <Contact href={`mailto:${business.email}`} icon={<Mail className="size-4" />} label="Email" value={business.email} wide />
            </div>
            {business.replyPromise && <p className="pt-2 text-sm text-muted">We usually reply {business.replyPromise}.</p>}
          </div>
        </div>
        <InquiryCard section={section} business={business} />
      </div>
    </section>
  );
}

function Contact({ href, icon, label, value, external, wide }: { href: string; icon: React.ReactNode; label: string; value: string; external?: boolean; wide?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
      className={`group flex items-center gap-3 rounded-2xl border border-ink/15 bg-mist p-3.5 transition-colors hover:border-ink ${wide ? "sm:col-span-2 lg:col-span-1 xl:col-span-2" : ""}`}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-leaf text-paper transition group-hover:bg-leaf">{icon}</span>
      <span className="min-w-0">
        <span className="block text-xs text-muted">{label}</span>
        <span className="block truncate text-sm">{value}</span>
      </span>
    </a>
  );
}
