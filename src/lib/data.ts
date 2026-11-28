import "server-only";
import { asc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import * as seed from "@/lib/content";
import type { Breakdown } from "@/lib/content";

/**
 * Public page content. Reads from Neon when DATABASE_URL is set; otherwise
 * serves the seed file (src/lib/content.ts) so local dev works without a DB.
 * With a DB configured, query errors are thrown, never hidden behind seed data,
 * because the seed is sample content that must not go live by accident.
 *
 * Everything is tagged "content": call updateTag("content") (server action) or
 * POST /api/revalidate to refresh after editing the database.
 */
export const CONTENT_TAG = "content";

/**
 * Sample content is only allowed in development, or when ALLOW_SEED_CONTENT=1
 * (local production builds). A production build without DATABASE_URL fails
 * loudly instead of baking sample data into the static pages.
 */
function seedFallback<T>(value: T): T {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_SEED_CONTENT !== "1") {
    throw new Error("DATABASE_URL is not set: refusing to serve sample content in production. Set it in the build environment.");
  }
  return value;
}

function cached() {
  cacheTag(CONTENT_TAG);
  cacheLife("days");
}

export async function getBreakdowns(): Promise<Breakdown[]> {
  "use cache";
  cached();
  const db = getDb();
  if (!db) return seedFallback(seed.breakdowns);
  const rows = await db
    .select()
    .from(t.breakdowns)
    .where(eq(t.breakdowns.isPublished, true))
    .orderBy(asc(t.breakdowns.sortOrder));
  return rows.map((r) => ({
    slug: r.slug,
    hook: r.hook,
    title: r.title,
    niche: r.niche,
    platform: r.platform,
    published: r.published,
    length: r.length,
    views: r.views,
    retention: r.retention,
    shares: r.shares,
    poster: Math.min(3, Math.max(0, r.poster)) as Breakdown["poster"],
    video: r.videoUrl ?? undefined,
    analysis: r.analysis,
    featured: r.featured,
  }));
}

export async function getClients(): Promise<string[]> {
  "use cache";
  cached();
  const db = getDb();
  if (!db) return seedFallback(seed.clients);
  const rows = await db.select({ name: t.clients.name }).from(t.clients).orderBy(asc(t.clients.sortOrder));
  return rows.map((r) => r.name);
}

export type Result = (typeof seed.results)[number];

export async function getResults(): Promise<Result[]> {
  "use cache";
  cached();
  const db = getDb();
  if (!db) return seedFallback(seed.results);
  const rows = await db.select().from(t.results).orderBy(asc(t.results.sortOrder));
  return rows.map((r) => ({ client: r.client, metric: r.metric, from: r.fromValue, to: r.toValue, period: r.period }));
}

export type Service = (typeof seed.services)[number];

export async function getServices(): Promise<Service[]> {
  "use cache";
  cached();
  const db = getDb();
  if (!db) return seedFallback(seed.services);
  return db
    .select({ name: t.services.name, summary: t.services.summary, price: t.services.price })
    .from(t.services)
    .orderBy(asc(t.services.sortOrder));
}

export async function getProcess(): Promise<{ title: string; body: string }[]> {
  "use cache";
  cached();
  const db = getDb();
  if (!db) return seedFallback(seed.process);
  return db
    .select({ title: t.processSteps.title, body: t.processSteps.body })
    .from(t.processSteps)
    .orderBy(asc(t.processSteps.sortOrder));
}

export async function getFaqs(): Promise<{ q: string; a: string }[]> {
  "use cache";
  cached();
  const db = getDb();
  if (!db) return seedFallback(seed.faqs);
  return db.select({ q: t.faqs.q, a: t.faqs.a }).from(t.faqs).orderBy(asc(t.faqs.sortOrder));
}

export type Resource = { title: string; mood: string; body: string; fileUrl?: string };

export async function getResources(): Promise<Resource[]> {
  "use cache";
  cached();
  const db = getDb();
  if (!db) return seedFallback(seed.resources);
  const rows = await db.select().from(t.resources).orderBy(asc(t.resources.sortOrder));
  return rows.map((r) => ({ title: r.title, mood: r.mood, body: r.body, fileUrl: r.fileUrl ?? undefined }));
}
