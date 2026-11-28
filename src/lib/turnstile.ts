import "server-only";

/**
 * "pass": token accepted. "rejected": the visitor's token failed (bot, expired, reused).
 * "unavailable": our side failed (network, Cloudflare outage, bad secret), so the
 * visitor shouldn't be told they look like a bot.
 */
export type BotVerdict = "pass" | "rejected" | "unavailable";

const OUR_FAULT = new Set(["missing-input-secret", "invalid-input-secret", "internal-error"]);

/** https://developers.cloudflare.com/turnstile/get-started/server-side-validation/ */
export async function verifyTurnstile(token: string, ip?: string | null): Promise<BotVerdict> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.error("[turnstile] TURNSTILE_SECRET_KEY is not set");
    return "unavailable";
  }
  if (!token) return "rejected";

  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);

  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("[turnstile] siteverify HTTP", res.status);
      return "unavailable";
    }
    const data = (await res.json()) as { success: boolean; "error-codes"?: string[] };
    if (data.success === true) return "pass";
    const codes = data["error-codes"] ?? [];
    if (codes.some((c) => OUR_FAULT.has(c))) {
      console.error("[turnstile] configuration error", codes);
      return "unavailable";
    }
    return "rejected";
  } catch (err) {
    console.error("[turnstile] siteverify failed", err);
    return "unavailable";
  }
}
