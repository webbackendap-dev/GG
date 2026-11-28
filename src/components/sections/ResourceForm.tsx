"use client";

import { useActionState } from "react";
import { requestResource, type FormState } from "@/app/actions";
import { BotCheck } from "@/components/forms/BotCheck";

const initial: FormState = { status: "idle", message: "" };

export function ResourceForm() {
  const [state, action, pending] = useActionState(requestResource, initial);
  const err = state.fieldErrors?.email;

  return (
    <form action={action} noValidate className="relative mx-auto w-full max-w-xl">
      <label htmlFor="res-email" className="block text-center text-[0.95rem] text-ink/80">
        Enter your email and we&apos;ll send you all four packs, free.
      </label>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          id="res-email"
          name="email"
          defaultValue={state.values?.email}
          type="email"
          autoComplete="email"
          required
          placeholder="name@example.com"
          aria-invalid={Boolean(err)}
          className="min-h-12 flex-1 rounded-full bg-white px-5 text-ink ring-1 ring-ink/20 placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-umber aria-[invalid=true]:ring-[#a23b12]"
        />
        <button type="submit" disabled={pending} className="btn bg-ink text-parchment hover:bg-char disabled:opacity-60">
          {pending ? "Sending…" : "Send me the packs"}
        </button>
      </div>
      <div className="mt-4 flex justify-center">
        <BotCheck resetKey={state} theme="light" />
      </div>
      <p
        role="status"
        aria-live="polite"
        className={`mt-3 text-center text-sm ${state.status === "ok" ? "text-umber" : "text-[#a23b12]"} ${
          state.message ? "" : "sr-only"
        }`}
      >
        {state.message}
      </p>
    </form>
  );
}
