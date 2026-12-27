import Image from "next/image";
import { redirect } from "next/navigation";
import { demoLogin, getAdmin } from "@/lib/auth";
import { getContent } from "@/lib/store";
import { Logo } from "@/components/logo";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  const { venue } = await getContent();
  return (
    <main className="grid min-h-svh bg-paper lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden lg:block">
        <Image src={venue.photos[0].src} alt="" fill sizes="55vw" quality={70} className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(26,32,24,.35),rgba(26,32,24,.85))]" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-paper">
          <Logo tone="light" className="text-[1.3rem]" />
          <p className="mt-10 max-w-md font-display text-4xl leading-tight">Every celebration starts with a reply.</p>
          <p className="mt-4 max-w-sm text-sm text-paper/70">Inquiries, bookings and your event calendar, in one place.</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <Logo className="mx-auto text-[1.3rem] lg:hidden!" />
          <p className="mt-10 text-xs font-medium uppercase tracking-[0.14em] text-leaf-deep lg:mt-0">Admin</p>
          <h1 className="mt-2 text-[2.2rem] font-normal leading-tight">Welcome back.</h1>
          <p className="mt-2 text-sm text-muted">Sign in to manage inquiries and bookings.</p>
          <LoginForm />
          {demoLogin && <div className="mt-8 rounded-2xl border border-dashed border-marigold/60 bg-mist/50 p-4 text-xs text-muted">
            <p className="font-medium text-ink">Demo account</p>
            <p className="mt-1.5">
              Email: <code className="text-ink">{demoLogin.email}</code>
            </p>
            <p>
              Password: <code className="text-ink">{demoLogin.password}</code>
            </p>
          </div>}
        </div>
      </div>
    </main>
  );
}
