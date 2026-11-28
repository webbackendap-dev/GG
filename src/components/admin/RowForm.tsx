"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { AdminFormState } from "@/app/admin/actions";
import type { Field } from "@/lib/admin/sections";
import { errorText, hint, input, label } from "./ui";
import { UploadField } from "./UploadField";

type Props = {
  action: (prev: AdminFormState, data: FormData) => Promise<AdminFormState>;
  fields: Field[];
  initial: Record<string, string>;
  isNew: boolean;
  cancelHref: string;
  singular: string;
  sectionKey: string;
};

export function RowForm({ action, fields, initial, isNew, cancelHref, singular, sectionKey }: Props) {
  const [state, formAction, pending] = useActionState(action, { status: "idle", message: "" });
  const [uploading, setUploading] = useState(0);
  const v = state.values ?? initial;
  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="grid max-w-2xl gap-6">
      {fields.map((f) => {
        if (f.name === "slug" && !isNew) {
          return (
            <div key={f.name}>
              <p className={label}>{f.label}</p>
              <p className="mt-1 text-mist">{v.slug}</p>
            </div>
          );
        }
        const id = `f-${f.name.replace(".", "-")}`;
        const err = fe[f.name];
        const describedBy = [f.hint ? `${id}-hint` : "", err ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;
        const common = { id, name: f.name, "aria-invalid": Boolean(err), "aria-describedby": describedBy };

        if (f.type === "checkbox") {
          return (
            <label key={f.name} className="flex items-center gap-3">
              <input type="checkbox" {...common} defaultChecked={v[f.name] === "on"} className="size-5 accent-[#dbaa33]" />
              <span>{f.label}</span>
            </label>
          );
        }

        return (
          <div key={f.name}>
            <label htmlFor={id} className={label}>
              {f.label}
              {f.required ? null : <span className="font-normal text-mist"> (optional)</span>}
            </label>
            {f.hint ? (
              <p id={`${id}-hint`} className={hint}>
                {f.hint}
              </p>
            ) : null}
            <div className="mt-2">
              {f.type === "textarea" || f.type === "lines" ? (
                <textarea {...common} rows={f.type === "lines" ? 4 : 5} defaultValue={v[f.name]} className={`${input} resize-y`} />
              ) : f.type === "select" ? (
                <select {...common} defaultValue={v[f.name]} className={input}>
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : f.type === "upload" ? (
                <UploadField
                  key={v[f.name] ?? ""}
                  field={f}
                  sectionKey={sectionKey}
                  current={v[f.name] ?? ""}
                  inputProps={common}
                  onBusyChange={(d) => setUploading((n) => n + d)}
                />
              ) : (
                <input type={f.type === "number" ? "number" : "text"} {...common} min={f.min} max={f.max} defaultValue={v[f.name]} className={input} />
              )}
            </div>
            {err ? (
              <p id={`${id}-err`} className={errorText}>
                {err}
              </p>
            ) : null}
          </div>
        );
      })}

      <div className="flex flex-wrap items-center gap-4 pt-2">
        <button type="submit" className="btn btn-gold disabled:opacity-60" disabled={pending || uploading > 0}>
          {pending ? "Saving…" : uploading > 0 ? "Uploading…" : isNew ? `Add ${singular}` : "Save changes"}
        </button>
        <Link href={cancelHref} className="text-mist hover:text-parchment">
          Cancel
        </Link>
      </div>
      <p role="status" aria-live="polite" className={state.message ? errorText : "sr-only"}>
        {state.message}
      </p>
    </form>
  );
}
