import { redirect } from "next/navigation";
import { getAdmin, DEMO_ADMIN } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="grain flex min-h-svh items-center justify-center bg-linen px-4 py-12">
      <div className="w-full max-w-sm rounded-3xl bg-cream p-7 shadow-[0_40px_100px_-50px_rgba(34,38,31,.5)] sm:p-9">
        <Logo variant="full" className="mx-auto h-16 w-auto" />
        <h1 className="mt-8 text-xl font-normal">Admin sign in</h1>
        <p className="mt-1 text-sm text-muted">Manage the website, inquiries and bookings.</p>
        <LoginForm />
        <div className="mt-6 rounded-xl border border-dashed border-gold/60 bg-linen/60 p-3 text-xs text-muted">
          <p className="font-medium text-ink">Demo account</p>
          <p className="mt-1">Email: <code>{DEMO_ADMIN.email}</code></p>
          <p>Password: <code>{DEMO_ADMIN.password}</code></p>
        </div>
      </div>
    </main>
  );
}
