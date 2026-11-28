import "server-only";
import { asc, count, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import { leads } from "@/db/schema";
import { requireAdmin } from "@/lib/admin/auth";
import { sections, type Section } from "@/lib/admin/sections";

/* eslint-disable @typescript-eslint/no-explicit-any -- generic reads over the section tables */

export const LEAD_STATUSES = ["new", "contacted", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

/** Every admin read goes through here: admin check first, never cached. */
async function adminDb() {
  await requireAdmin();
  return getDb();
}

export async function listRows(section: Section): Promise<Record<string, any>[] | null> {
  const db = await adminDb();
  if (!db) return null;
  const table: any = section.table;
  return db.select().from(table).orderBy(asc(table.sortOrder), asc(table[section.idColumn]));
}

export async function getRow(section: Section, id: string): Promise<Record<string, any> | null | undefined> {
  const db = await adminDb();
  if (!db) return null;
  const table: any = section.table;
  const key = section.idColumn === "id" ? Number(id) : id;
  if (section.idColumn === "id" && !Number.isInteger(key)) return undefined;
  const [row] = await db.select().from(table).where(eq(table[section.idColumn], key)).limit(1);
  return row;
}

export async function dashboardCounts() {
  const db = await adminDb();
  if (!db) return null;
  const tables = await Promise.all(
    sections.map(async (s) => {
      const [{ n }] = await db.select({ n: count() }).from(s.table as any);
      return { key: s.key, label: s.label, n };
    }),
  );
  const [[{ fresh }], [{ unnotified }], [{ total }]] = await Promise.all([
    db.select({ fresh: count() }).from(leads).where(eq(leads.status, "new")),
    db.select({ unnotified: count() }).from(leads).where(isNull(leads.notifiedAt)),
    db.select({ total: count() }).from(leads),
  ]);
  return { tables, leads: { fresh, unnotified, total } };
}

export async function listLeads(status?: string) {
  const db = await adminDb();
  if (!db) return null;
  const valid = LEAD_STATUSES.includes(status as LeadStatus) ? (status as LeadStatus) : undefined;
  return db
    .select()
    .from(leads)
    .where(valid ? eq(leads.status, valid) : undefined)
    .orderBy(desc(leads.createdAt))
    .limit(500);
}
