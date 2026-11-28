"use client";

import { useActionState } from "react";
import type { AdminFormState } from "@/app/admin/actions";
import { errorText, input, label } from "./ui";

const statuses = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
];

export function LeadForm({
  action,
  status,
  notes,
  uid,
}: {
  action: (prev: AdminFormState, data: FormData) => Promise<AdminFormState>;
  status: string;
  notes: string;
  uid: string;
}) {
  const [state, formAction, pending] = useActionState(action, { status: "idle", message: "" });
  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-[12rem_1fr] sm:items-start">
      <div>
        <label htmlFor={`st-${uid}`} className={label}>
          Status
        </label>
        <select id={`st-${uid}`} name="status" defaultValue={status} className={`${input} mt-2`}>
          {statuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`nt-${uid}`} className={label}>
          Notes
        </label>
        <textarea id={`nt-${uid}`} name="notes" rows={2} defaultValue={notes} className={`${input} mt-2 resize-y`} />
      </div>
      <div className="flex items-center gap-4 sm:col-span-2">
        <button type="submit" disabled={pending} className="btn btn-gold min-h-10 px-5 text-sm disabled:opacity-60">
          {pending ? "Saving…" : "Save"}
        </button>
        <p role="status" aria-live="polite" className={state.status === "error" ? errorText : "text-sm text-gold"}>
          {state.message}
        </p>
      </div>
    </form>
  );
}
