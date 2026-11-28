"use server";

import { asc, eq, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { leads } from "@/db/schema";
import { requireAdmin } from "@/lib/admin/auth";
import { createUploadTicket, uploadMedia, type UploadTicket } from "@/lib/admin/media";
import { getSection, type Field, type Section } from "@/lib/admin/sections";
import { CONTENT_TAG } from "@/lib/data";

export type AdminFormState = {
  status: "idle" | "error";
  message: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

/* eslint-disable @typescript-eslint/no-explicit-any -- one generic CRUD over
   several Drizzle tables; every value is validated against the section config first. */
type AnyTable = any;

function db() {
  const d = getDb();
  if (!d) throw new Error("The database isn't connected (DATABASE_URL is not set).");
  return d;
}

const MAX = { text: 300, textarea: 5000, line: 300, lines: 12 };
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// https links, or a site-relative path (not "//host", which would point off-site).
const isSafeUrl = (v: string) => /^https:\/\/\S+$/i.test(v) || /^\/(?!\/)[\w\-./]+$/.test(v);

/** Validates one field. Returns [value, error]. Uploads are handled separately. */
function readField(f: Field, data: FormData): [unknown, string | undefined] {
  const raw = String(data.get(f.name) ?? "").trim();
  switch (f.type) {
    case "checkbox":
      return [data.get(f.name) === "on", undefined];
    case "number": {
      if (raw === "") return [null, f.required ? "Enter a number." : undefined];
      const n = Number(raw.replace(/,/g, ""));
      if (!Number.isInteger(n)) return [null, "Enter a whole number."];
      if (f.min !== undefined && n < f.min) return [null, `Must be at least ${f.min}.`];
      if (f.max !== undefined && n > f.max) return [null, `Must be at most ${f.max}.`];
      return [n, undefined];
    }
    case "select": {
      const ok = f.options?.some((o) => o.value === raw);
      return [raw, ok ? undefined : "Choose one of the options."];
    }
    case "lines": {
      const items = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (f.required && items.length === 0) return [items, "Add at least one point."];
      if (items.length > MAX.lines) return [items, `Keep it to ${MAX.lines} points or fewer.`];
      if (items.some((l) => l.length > MAX.line)) return [items, `Keep each point under ${MAX.line} characters.`];
      return [items, undefined];
    }
    default: {
      const max = f.type === "textarea" ? MAX.textarea : MAX.text;
      if (f.required && !raw) return [raw, "This is required."];
      if (raw.length > max) return [raw, `Keep it under ${max} characters.`];
      return [raw, undefined];
    }
  }
}

function formValues(section: Section, data: FormData) {
  const values: Record<string, string> = {};
  for (const f of section.fields) {
    if (f.type === "upload") values[f.name] = String(data.get(`${f.name}__current`) ?? "");
    else if (f.type === "checkbox") values[f.name] = data.get(f.name) === "on" ? "on" : "";
    else values[f.name] = String(data.get(f.name) ?? "");
  }
  return values;
}

/**
 * Signed ticket for the browser to upload one file straight to Cloudinary
 * (see createUploadTicket). The field must be an upload field of the section.
 */
export async function prepareUpload(
  sectionKey: string,
  fieldName: string,
  type: string,
  size: number,
): Promise<{ ok: true; ticket: UploadTicket } | { ok: false; error: string }> {
  await requireAdmin();
  const field = getSection(sectionKey)?.fields.find((f) => f.name === fieldName && f.type === "upload");
  if (!field) return { ok: false, error: "Unknown upload field." };
  try {
    return { ok: true, ticket: await createUploadTicket(type, size, sectionKey, field.accept) };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}

export async function saveRow(sectionKey: string, id: string | null, _prev: AdminFormState, data: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const section = getSection(sectionKey);
  if (!section) return { status: "error", message: "Unknown section." };

  const values = formValues(section, data);
  const row: Record<string, any> = {};
  const analysis: Record<string, string[]> = {};
  const fieldErrors: Record<string, string> = {};

  for (const f of section.fields) {
    if (f.type === "upload") continue;
    if (f.name === "slug" && id !== null) continue; // primary key is fixed after creation
    const [value, error] = readField(f, data);
    if (error) fieldErrors[f.name] = error;
    if (f.name.startsWith("analysis.")) analysis[f.name.slice(9)] = value as string[];
    else row[f.name] = value;
  }
  if (section.key === "breakdowns") {
    if (id === null && !SLUG.test(String(row.slug ?? ""))) fieldErrors.slug = "Use lowercase letters, numbers and single dashes.";
    row.analysis = analysis;
    row.poster = Number(row.poster);
  }
  if (Object.keys(fieldErrors).length) return { status: "error", message: "Check the highlighted fields.", fieldErrors, values };

  // Uploads: a new file replaces the current one; "remove" clears it.
  for (const f of section.fields.filter((x) => x.type === "upload")) {
    const file = data.get(f.name);
    const current = String(data.get(`${f.name}__current`) ?? "").trim();
    if (file instanceof File && file.size > 0) {
      try {
        row[f.name] = await uploadMedia(file, section.key, f.accept);
      } catch (err) {
        return { status: "error", message: "Upload failed.", fieldErrors: { [f.name]: (err as Error).message }, values };
      }
    } else if (data.get(`${f.name}__remove`) === "on" || current === "") {
      row[f.name] = null;
    } else if (isSafeUrl(current)) {
      row[f.name] = current;
    } else {
      return { status: "error", message: "Check the highlighted fields.", fieldErrors: { [f.name]: "That link isn't valid." }, values };
    }
  }

  const table: AnyTable = section.table;
  try {
    if (id === null) {
      const [{ next }] = await db()
        .select({ next: sql<number>`coalesce(max(${table.sortOrder}), -1) + 1` })
        .from(table);
      await db().insert(table).values({ ...row, sortOrder: Number(next) });
    } else {
      const res = await db()
        .update(table)
        .set(row)
        .where(eq(table[section.idColumn], section.idColumn === "id" ? Number(id) : id))
        .returning({ k: table[section.idColumn] });
      if (res.length === 0) return { status: "error", message: "That item no longer exists. It may have been deleted.", values };
    }
  } catch (err) {
    const msg = String((err as Error).message ?? err);
    if (/duplicate key|unique/i.test(msg)) {
      return { status: "error", message: "Check the highlighted fields.", fieldErrors: { slug: "That web name is already used." }, values };
    }
    console.error("[admin] save failed", section.key, err);
    return { status: "error", message: "Saving failed. Try again in a moment.", values };
  }

  updateTag(CONTENT_TAG);
  redirect(`/admin/${section.key}?saved=1`);
}

export async function deleteRow(sectionKey: string, id: string) {
  await requireAdmin();
  const section = getSection(sectionKey);
  if (!section) throw new Error("Unknown section.");
  const table: AnyTable = section.table;
  await db().delete(table).where(eq(table[section.idColumn], section.idColumn === "id" ? Number(id) : id));
  updateTag(CONTENT_TAG);
  redirect(`/admin/${section.key}?deleted=1`);
}

/** Swaps an item with its neighbour. */
export async function moveRow(sectionKey: string, id: string, direction: "up" | "down") {
  await requireAdmin();
  const section = getSection(sectionKey);
  if (!section) throw new Error("Unknown section.");
  const table: AnyTable = section.table;
  const key = section.idColumn;
  const rows: { k: string | number; o: number }[] = await db()
    .select({ k: table[key], o: table.sortOrder })
    .from(table)
    .orderBy(asc(table.sortOrder), asc(table[key]));
  const i = rows.findIndex((r) => String(r.k) === id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= rows.length) return;
  // Renumber everything so duplicate sort values can't stall the swap.
  const order = rows.map((r) => r.k);
  [order[i], order[j]] = [order[j], order[i]];
  await db().batch(
    order.map((k, n) => db().update(table).set({ sortOrder: n }).where(eq(table[key], k))) as [any, ...any[]],
  );
  updateTag(CONTENT_TAG);
}

import { LEAD_STATUSES as STATUSES } from "@/lib/admin/queries";

export async function updateLead(id: string, _prev: AdminFormState, data: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const status = String(data.get("status") ?? "");
  const notes = String(data.get("notes") ?? "").trim().slice(0, 5000);
  if (!STATUSES.includes(status as (typeof STATUSES)[number])) return { status: "error", message: "Choose a status." };
  try {
    await db()
      .update(leads)
      .set({ status: status as (typeof STATUSES)[number], notes: notes || null })
      .where(eq(leads.id, id));
  } catch (err) {
    console.error("[admin] lead update failed", err);
    return { status: "error", message: "Saving failed. Try again in a moment." };
  }
  return { status: "idle", message: "Saved." };
}
