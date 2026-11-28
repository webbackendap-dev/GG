"use client";

import { useActionState } from "react";
import { signIn } from "@/app/admin/session";
import { errorText, input, label } from "./ui";

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <form action={action} className="mt-8 grid gap-4 text-left">
      <div>
        <label htmlFor="admin-password" className={label}>
          Password
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          aria-invalid={Boolean(state.error)}
          aria-describedby={state.error ? "admin-password-err" : undefined}
          className={`${input} mt-2`}
        />
        <p id="admin-password-err" role="status" aria-live="polite" className={state.error ? errorText : "sr-only"}>
          {state.error}
        </p>
      </div>
      <button type="submit" className="btn btn-gold disabled:opacity-60" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
