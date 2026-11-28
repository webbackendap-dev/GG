import "server-only";
import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export type Db = NeonHttpDatabase<typeof schema>;

let cached: Db | undefined;

/**
 * Local testing only: NEON_FETCH_ENDPOINT points the driver at a local
 * Neon-compatible HTTP endpoint. Ignored unless it's on localhost.
 */
export function applyLocalEndpoint() {
  const local = process.env.NEON_FETCH_ENDPOINT;
  if (local && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(local)) neonConfig.fetchEndpoint = local;
}

/**
 * Neon over HTTP: one fetch per query, no TCP pool, so it runs the same on
 * Cloudflare Workers and Node. Returns null when DATABASE_URL isn't set.
 */
export function getDb(): Db | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!cached) applyLocalEndpoint();
  cached ??= drizzle(neon(url), { schema });
  return cached;
}
