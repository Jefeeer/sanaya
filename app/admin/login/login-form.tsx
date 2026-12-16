"use client";

import { useActionState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { login } from "../actions/auth";
import { field } from "@/components/admin/ui";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="mt-8 space-y-4">
      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-900">
          {state.error}
        </p>
      )}
      <label className="block text-sm">
        Email
        <input name="email" type="email" required autoComplete="username" defaultValue={state.email} className={field} />
      </label>
      <label className="block text-sm">
        Password
        <input name="password" type="password" required autoComplete="current-password" className={field} />
      </label>
      <button
        disabled={pending}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-moss px-5 text-sm font-medium text-cream transition hover:bg-moss-deep disabled:opacity-70"
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <LogIn className="size-4" aria-hidden />}
        Sign in
      </button>
    </form>
  );
}
