"use server";

import { and, count, eq, gt } from "drizzle-orm";
import { headers } from "next/headers";
import { getDb } from "@/db/client";
import { leads, subscribers } from "@/db/schema";
import { getResources } from "@/lib/data";
import { sendLeadAutoReply, sendLeadNotification, sendResourceLinks } from "@/lib/email";
import { site } from "@/lib/site";
import { verifyTurnstile } from "@/lib/turnstile";
import { enquirySchema, fieldErrors, resourceSchema } from "@/lib/validators";

export type FormState = {
  status: "idle" | "ok" | "error";
  message: string;
  fieldErrors?: Partial<Record<string, string>>;
  /** What the visitor typed, so React's post-action form reset doesn't wipe it on errors. */
  values?: Record<string, string>;
};

const REQUIRED_ENV = [
  "DATABASE_URL",
  "RESEND_API_KEY",
  "EMAIL_FROM",
  "LEAD_NOTIFY_EMAIL",
  "TURNSTILE_SECRET_KEY",
  "NEXT_PUBLIC_TURNSTILE_SITE_KEY", // inlined at build: without it no widget renders
] as const;

function backendReady() {
  const missing = REQUIRED_ENV.filter((k) => !process.env[k]);
  if (missing.length) console.error("[forms] backend not configured, missing:", missing.join(", "));
  return missing.length === 0;
}

const fallback = `email ${site.email} or message us on WhatsApp at ${site.phoneDisplay}`;
const notConnected = `The online form isn't connected yet. Please ${fallback}.`;
const failed = `Something went wrong on our side. Please try again, or ${fallback}.`;
const botRejected = "The security check expired or didn't finish. Wait a moment, then send again.";

const MAX_ENQUIRIES_PER_HOUR = 3;

/** Honeypot first (a hidden field people never fill in), then Turnstile. */
async function botCheck(data: FormData): Promise<string | null> {
  if (String(data.get("company") ?? "") !== "") return botRejected;
  const ip = (await headers()).get("cf-connecting-ip");
  const verdict = await verifyTurnstile(String(data.get("cf-turnstile-response") ?? ""), ip);
  if (verdict === "rejected") return botRejected;
  if (verdict === "unavailable") return failed;
  return null;
}

const text = (data: FormData, key: string) => String(data.get(key) ?? "");

export async function sendEnquiry(_prev: FormState, data: FormData): Promise<FormState> {
  const values = {
    name: text(data, "name"),
    email: text(data, "email"),
    channel: text(data, "channel"),
    message: text(data, "message"),
  };
  const error = (message: string, extra?: Partial<FormState>): FormState => ({ status: "error", message, values, ...extra });

  const parsed = enquirySchema.safeParse(values);
  if (!parsed.success) return error("Check the highlighted fields.", { fieldErrors: fieldErrors(parsed.error) });

  const db = getDb();
  if (!db || !backendReady()) return error(notConnected);
  const botError = await botCheck(data);
  if (botError) return error(botError);

  const lead = parsed.data;
  let leadId: string;
  try {
    const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const [{ recent }] = await db
      .select({ recent: count() })
      .from(leads)
      .where(and(eq(leads.email, lead.email), gt(leads.createdAt, hourAgo)));
    if (recent >= MAX_ENQUIRIES_PER_HOUR) {
      return error(`We've already received your messages. We'll reply soon, or ${fallback}.`);
    }

    const [row] = await db
      .insert(leads)
      .values({ name: lead.name, email: lead.email, channelUrl: lead.channel, message: lead.message, source: "contact" })
      .returning({ id: leads.id });
    leadId = row.id;
  } catch (err) {
    console.error("[sendEnquiry] database error", err);
    return error(failed);
  }

  // The lead is saved, so the message isn't lost even if email fails. Retry the
  // team notification once (Resend 5xx/timeouts are usually transient).
  const notified = await sendLeadNotification(lead)
    .catch(() => sendLeadNotification(lead))
    .then(
      () => true,
      (err) => {
        console.error("[sendEnquiry] LEAD_NOT_NOTIFIED", { leadId }, err);
        return false;
      },
    );

  if (!notified) {
    // Don't send an auto-reply promising a reply the team doesn't know about yet.
    return { status: "ok", message: `Message received. If you don't hear from us within one working day, please ${fallback}.` };
  }

  await Promise.allSettled([
    db
      .update(leads)
      .set({ notifiedAt: new Date() })
      .where(eq(leads.id, leadId))
      .catch((err) => console.error("[sendEnquiry] could not mark lead notified", { leadId }, err)),
    sendLeadAutoReply(lead).catch((err) => console.error("[sendEnquiry] auto-reply failed", { leadId }, err)),
  ]);

  return { status: "ok", message: "Message sent. We'll reply within one working day, in shaa Allah." };
}

export async function requestResource(_prev: FormState, data: FormData): Promise<FormState> {
  const values = { email: text(data, "email") };
  const parsed = resourceSchema.safeParse(values);
  if (!parsed.success) {
    const errors = fieldErrors(parsed.error);
    return { status: "error", message: errors.email ?? "Enter a valid email address.", fieldErrors: errors, values };
  }

  const db = getDb();
  if (!db || !backendReady()) return { status: "error", message: notConnected, values };
  const botError = await botCheck(data);
  if (botError) return { status: "error", message: botError, values };

  const { email } = parsed.data;
  let isNew: boolean;
  let packs: { title: string; fileUrl: string }[];
  try {
    // Only a first request sends mail, so the form can't be used to email someone repeatedly.
    const inserted = await db
      .insert(subscribers)
      .values({ email, source: "resources" })
      .onConflictDoNothing()
      .returning({ email: subscribers.email });
    isNew = inserted.length > 0;
    packs = (await getResources()).flatMap((r) => (r.fileUrl ? [{ title: r.title, fileUrl: r.fileUrl }] : []));
  } catch (err) {
    console.error("[requestResource] database error", err);
    return { status: "error", message: failed, values };
  }

  if (!isNew) {
    return {
      status: "ok",
      message: `This address is already on our list. Check your inbox and spam folder, or ${fallback}.`,
    };
  }
  if (packs.length === 0) {
    return { status: "ok", message: "You're on the list. We'll email you the packs as soon as they're released." };
  }

  try {
    await sendResourceLinks(email, packs);
  } catch (err) {
    console.error("[requestResource] email failed", err);
    // Let them try again: remove the row so a retry counts as a first request.
    await db
      .delete(subscribers)
      .where(eq(subscribers.email, email))
      .catch((e) => console.error("[requestResource] cleanup failed", e));
    return { status: "error", message: failed, values };
  }
  return { status: "ok", message: "Check your inbox: the download links are on their way." };
}
