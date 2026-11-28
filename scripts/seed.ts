/**
 * Copies the seed content in src/lib/content.ts into Neon.
 *
 *   npm run db:seed            # only seeds an empty database
 *   npm run db:seed -- --reset # replaces all page content (never touches leads or subscribers)
 *
 * After seeding a live site, refresh the cached pages with POST /api/revalidate.
 */
import { neon, neonConfig } from "@neondatabase/serverless";
import { count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import * as t from "../src/db/schema";
import * as seed from "../src/lib/content";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Put it in .env.local first.");
  process.exit(1);
}
// Local testing only (see src/db/client.ts): a Neon-compatible endpoint on localhost.
const local = process.env.NEON_FETCH_ENDPOINT;
if (local && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(local)) neonConfig.fetchEndpoint = local;

const db = drizzle(neon(url), { schema: t });
const reset = process.argv.includes("--reset");

async function main() {
  const tables = { breakdowns: t.breakdowns, clients: t.clients, results: t.results, services: t.services, processSteps: t.processSteps, faqs: t.faqs, resources: t.resources };
  const counts = await Promise.all(
    Object.entries(tables).map(async ([name, table]) => [name, (await db.select({ n: count() }).from(table))[0].n] as const),
  );
  const filled = counts.filter(([, n]) => n > 0);
  if (filled.length && !reset) {
    console.error(`The database already has content (${filled.map(([k, n]) => `${n} ${k}`).join(", ")}). Run with --reset to replace it.`);
    process.exit(1);
  }

  const order = <T extends object>(rows: readonly T[]) => rows.map((r, i) => ({ ...r, sortOrder: i }));

  // neon-http has no interactive transactions; batch() runs these as one transaction.
  await db.batch([
    db.delete(t.breakdowns),
    db.delete(t.clients),
    db.delete(t.results),
    db.delete(t.services),
    db.delete(t.processSteps),
    db.delete(t.faqs),
    db.delete(t.resources),
    db.insert(t.breakdowns).values(
      seed.breakdowns.map(({ video, featured, ...b }, i) => ({
        ...b,
        videoUrl: video ?? null,
        featured: featured ?? false,
        sortOrder: i,
      })),
    ),
    db.insert(t.clients).values(order(seed.clients.map((name) => ({ name })))),
    db.insert(t.results).values(
      order(seed.results.map((r) => ({ client: r.client, metric: r.metric, fromValue: r.from, toValue: r.to, period: r.period }))),
    ),
    db.insert(t.services).values(order(seed.services)),
    db.insert(t.processSteps).values(order(seed.process)),
    db.insert(t.faqs).values(order(seed.faqs)),
    db.insert(t.resources).values(order(seed.resources)),
  ]);

  console.log(
    `Seeded ${seed.breakdowns.length} breakdowns, ${seed.clients.length} clients, ${seed.results.length} results, ` +
      `${seed.services.length} services, ${seed.process.length} process steps, ${seed.faqs.length} FAQs, ` +
      `${seed.resources.length} resources.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
