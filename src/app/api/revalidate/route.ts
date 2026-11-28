import { revalidateTag } from "next/cache";
import { CONTENT_TAG } from "@/lib/data";

/**
 * Refreshes every page that reads database content.
 *   curl -X POST https://alayahproductions.com/api/revalidate -H "Authorization: Bearer $REVALIDATE_SECRET"
 * The admin (phase 6) calls updateTag directly instead.
 */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!secret || secret.length < 32) {
    console.error("[revalidate] REVALIDATE_SECRET is missing or shorter than 32 characters");
    return Response.json({ ok: false, error: "not configured" }, { status: 500 });
  }
  if (!safeEqual(given, secret)) return Response.json({ ok: false }, { status: 401 });
  // expire: 0 so the next visit gets fresh content instead of one stale render.
  revalidateTag(CONTENT_TAG, { expire: 0 });
  return Response.json({ ok: true });
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
