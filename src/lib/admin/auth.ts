import "server-only";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { headers } from "next/headers";
import { cache } from "react";

/**
 * Admin access = Cloudflare Access in front of /admin (email one-time code),
 * plus this server-side check on every admin page and action:
 *   1. the Cf-Access-Jwt-Assertion header is a valid token signed by your
 *      Access team, issued for this application's audience (AUD) tag, and
 *   2. its email is in ADMIN_EMAILS.
 * So even if the Access policy is misconfigured or bypassed, nobody gets in
 * without a token Cloudflare signed for an allowed email.
 *
 * Env: CF_ACCESS_TEAM_DOMAIN (e.g. alayah.cloudflareaccess.com), CF_ACCESS_AUD,
 * ADMIN_EMAILS (comma-separated). Local `next dev` only: ADMIN_DEV_EMAIL skips Access.
 */

export type AdminCheck = { ok: true; email: string } | { ok: false; reason: "not-configured" | "no-token" | "invalid" | "not-allowed" };

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;
let jwksTeam: string | undefined;

function allowed(email: string) {
  const list = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}

/** Checked once per request (React cache), so pages and the layout share it. */
export const checkAdmin = cache(async (): Promise<AdminCheck> => {
  // Read the request first: this makes every admin page request-time (never
  // prerendered at build), whichever branch returns below.
  const token = (await headers()).get("cf-access-jwt-assertion");

  const dev = process.env.ADMIN_DEV_EMAIL;
  if (process.env.NODE_ENV === "development" && dev) return { ok: true, email: dev };

  const team = process.env.CF_ACCESS_TEAM_DOMAIN?.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const aud = process.env.CF_ACCESS_AUD;
  if (!team || !aud || !process.env.ADMIN_EMAILS) return { ok: false, reason: "not-configured" };

  if (!token) return { ok: false, reason: "no-token" };

  if (!jwks || jwksTeam !== team) {
    jwks = createRemoteJWKSet(new URL(`https://${team}/cdn-cgi/access/certs`));
    jwksTeam = team;
  }
  try {
    // Cloudflare Access signs with RS256; refuse anything else.
    const { payload } = await jwtVerify(token, jwks, { issuer: `https://${team}`, audience: aud, algorithms: ["RS256"] });
    const email = typeof payload.email === "string" ? payload.email : "";
    if (!email || !allowed(email)) return { ok: false, reason: "not-allowed" };
    return { ok: true, email };
  } catch (err) {
    console.warn("[admin] Access token rejected", err instanceof Error ? err.message : err);
    return { ok: false, reason: "invalid" };
  }
});

/** For server actions and route handlers: throws unless the caller is an admin. */
export async function requireAdmin(): Promise<string> {
  const check = await checkAdmin();
  if (!check.ok) throw new Error(`Not authorised (${check.reason})`);
  return check.email;
}
