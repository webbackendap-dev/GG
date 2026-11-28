"use server";

import { SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminMode, SESSION_COOKIE, SESSION_HOURS, sessionClaims, sessionKey } from "@/lib/admin/auth";

export type SignInState = { error?: string };

async function sha256(text: string) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
}

/** Compares fixed-length hashes so the time taken doesn't reveal how much of the password matched. */
async function passwordMatches(given: string, expected: string) {
  const [a, b] = await Promise.all([sha256(given), sha256(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function signIn(_prev: SignInState, data: FormData): Promise<SignInState> {
  if (adminMode() !== "password") return { error: "Password sign-in isn't enabled." };

  const given = String(data.get("password") ?? "");
  if (!given || !(await passwordMatches(given, process.env.ADMIN_PASSWORD!))) {
    // Slow down guessing a little; the real protection is a long random password.
    await new Promise((r) => setTimeout(r, 600));
    return { error: "That password isn't right." };
  }

  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(sessionClaims.issuer)
    .setAudience(sessionClaims.audience)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(sessionKey());

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: SESSION_HOURS * 60 * 60,
  });
  redirect("/admin");
}

export async function signOut() {
  (await cookies()).delete({ name: SESSION_COOKIE, path: "/admin" });
  redirect("/admin");
}
