"use client";

import { useRef, useState } from "react";
import { prepareUpload } from "@/app/admin/actions";
import type { Field } from "@/lib/admin/sections";
import { hint } from "./ui";

type Status = { kind: "idle" } | { kind: "uploading"; pct: number } | { kind: "done" } | { kind: "error"; message: string };

type Props = {
  field: Field;
  sectionKey: string;
  current: string;
  inputProps: { id: string; name: string; "aria-invalid": boolean; "aria-describedby"?: string };
  onBusyChange: (delta: 1 | -1) => void;
};

/** POSTs the file to Cloudinary with the signed ticket; resolves to the file's https URL. */
function sendToCloudinary(endpoint: string, fields: Record<string, string>, file: File, onProgress: (pct: number) => void) {
  return new Promise<string>((resolve, reject) => {
    const body = new FormData();
    for (const [k, v] of Object.entries(fields)) body.append(k, v);
    body.append("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let json: { secure_url?: string; error?: { message?: string } } = {};
      try {
        json = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status < 300 && json.secure_url) resolve(json.secure_url);
      else reject(new Error(json.error?.message ? `Upload rejected: ${json.error.message}` : "Upload failed. Try again."));
    };
    xhr.onerror = () => reject(new Error("Couldn't reach the media service. Check your connection and try again."));
    xhr.send(body);
  });
}

/**
 * Uploads straight from the browser to Cloudinary (large files never pass
 * through our server), then stores the resulting URL in `<name>__current`,
 * which the save action reads like any existing file.
 */
export function UploadField({ field, sectionKey, current, inputProps, onBusyChange }: Props) {
  const [url, setUrl] = useState(current);
  const [remove, setRemove] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const fileRef = useRef<HTMLInputElement>(null);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    onBusyChange(1);
    setStatus({ kind: "uploading", pct: 0 });
    try {
      const res = await prepareUpload(sectionKey, field.name, file.type, file.size);
      if (!res.ok) throw new Error(res.error);
      const uploaded = await sendToCloudinary(res.ticket.endpoint, res.ticket.fields, file, (pct) => setStatus({ kind: "uploading", pct }));
      setUrl(uploaded);
      setRemove(false);
      setStatus({ kind: "done" });
    } catch (err) {
      setStatus({ kind: "error", message: (err as Error).message });
    } finally {
      // The file is already stored (or failed): don't send it again with the form.
      if (fileRef.current) fileRef.current.value = "";
      onBusyChange(-1);
    }
  }

  return (
    <div className="grid gap-3">
      <input type="hidden" name={`${field.name}__current`} value={url} />
      {url ? (
        <p className="flex flex-wrap items-center gap-4 text-sm">
          <a href={url} target="_blank" rel="noopener noreferrer" className="text-gold underline underline-offset-4">
            {status.kind === "done" ? "New file (save to keep it)" : "Current file"}
          </a>
          <label className="flex items-center gap-2 text-mist">
            <input
              type="checkbox"
              name={`${field.name}__remove`}
              checked={remove}
              onChange={(e) => setRemove(e.target.checked)}
              className="size-4 accent-[#dbaa33]"
            />
            Remove it
          </label>
        </p>
      ) : null}
      <input
        ref={fileRef}
        type="file"
        {...inputProps}
        accept={field.accept}
        onChange={onChange}
        disabled={status.kind === "uploading"}
        className="text-sm text-mist file:mr-4 file:rounded-full file:border-0 file:bg-char file:px-4 file:py-2 file:text-parchment hover:file:text-gold disabled:opacity-60"
      />
      <p role="status" aria-live="polite" className={status.kind === "error" ? "text-sm text-[#f0a37a]" : hint}>
        {status.kind === "uploading"
          ? `Uploading… ${status.pct}%`
          : status.kind === "done"
            ? "Uploaded. Press Save to publish it."
            : status.kind === "error"
              ? status.message
              : ""}
      </p>
    </div>
  );
}
