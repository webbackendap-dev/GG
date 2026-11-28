"use client";

import { useActionState } from "react";
import { sendEnquiry, type FormState } from "@/app/actions";
import { BotCheck } from "@/components/forms/BotCheck";

const initial: FormState = { status: "idle", message: "" };

function Field({
  id,
  label,
  error,
  children,
  hint,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm text-parchment/85">
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mt-0.5 text-xs text-mist">
          {hint}
        </p>
      ) : null}
      <div className="mt-2">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-[#f0a37a]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const input =
  "w-full rounded-xl bg-ink px-4 py-3 text-parchment ring-1 ring-parchment/15 placeholder:text-parchment/35 focus:outline-none focus:ring-2 focus:ring-gold aria-[invalid=true]:ring-[#f0a37a]";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendEnquiry, initial);
  const fe = state.fieldErrors ?? {};
  const v = state.values ?? {};

  return (
    <form action={action} noValidate className="relative grid gap-5 rounded-3xl bg-char p-6 ring-1 ring-gold/20 md:p-8">
      <Field id="name" label="Your name" error={fe.name}>
        <input
          id="name"
          name="name"
          defaultValue={v.name}
          autoComplete="name"
          required
          className={input}
          aria-invalid={Boolean(fe.name)}
          aria-describedby={fe.name ? "name-error" : undefined}
        />
      </Field>
      <Field id="email" label="Email" error={fe.email}>
        <input
          id="email"
          name="email"
          defaultValue={v.email}
          type="email"
          autoComplete="email"
          required
          className={input}
          aria-invalid={Boolean(fe.email)}
          aria-describedby={fe.email ? "email-error" : undefined}
        />
      </Field>
      <Field id="channel" label="Channel or brand link" hint="Optional">
        <input
          id="channel"
          name="channel"
          defaultValue={v.channel}
          type="url"
          inputMode="url"
          placeholder="https://youtube.com/@yourchannel"
          className={input}
          aria-describedby="channel-hint"
        />
      </Field>
      <Field id="message" label="What do you want to make?" error={fe.message}>
        <textarea
          id="message"
          name="message"
          defaultValue={v.message}
          rows={5}
          required
          className={`${input} resize-y`}
          aria-invalid={Boolean(fe.message)}
          aria-describedby={fe.message ? "message-error" : undefined}
        />
      </Field>

      <BotCheck resetKey={state} />

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-gold disabled:opacity-60" disabled={pending}>
          {pending ? "Sending…" : "Send message"}
        </button>
      </div>

      <p
        role="status"
        aria-live="polite"
        className={`text-sm ${state.status === "ok" ? "text-gold" : "text-[#f0a37a]"} ${state.message ? "" : "sr-only"}`}
      >
        {state.message}
      </p>
    </form>
  );
}
