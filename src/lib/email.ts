import "server-only";
import { site } from "@/lib/site";

/**
 * Sends mail through Resend's HTTP API (plain fetch, so it runs on Workers).
 * https://resend.com/docs/api-reference/emails/send-email
 * Throws on failure so callers decide what a failed send means.
 */
async function send(msg: { to: string; subject: string; html: string; text: string; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) throw new Error("RESEND_API_KEY or EMAIL_FROM is not set");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [msg.to],
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
      ...(msg.replyTo ? { reply_to: msg.replyTo } : {}),
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Strip CR/LF so visitor input can never add lines to a subject header.
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").slice(0, 120);

const wrap = (inner: string) =>
  `<div style="font-family:Inter,Arial,sans-serif;font-size:15px;line-height:1.6;color:#161616;max-width:560px">${inner}<hr style="border:0;border-top:2px solid #C58C3D;margin:28px 0 12px"><p style="font-size:12px;color:#6b6257">${esc(site.name)} · ${esc(site.tagline)}</p></div>`;

export type Lead = { name: string; email: string; channel: string | null; message: string };

/** Notification to the team. Reply-To is the visitor, so replying goes straight to them. */
export async function sendLeadNotification(lead: Lead) {
  const to = process.env.LEAD_NOTIFY_EMAIL;
  if (!to) throw new Error("LEAD_NOTIFY_EMAIL is not set");
  const rows: [string, string][] = [
    ["Name", lead.name],
    ["Email", lead.email],
    ["Channel", lead.channel ?? "(none)"],
  ];
  return send({
    to,
    replyTo: lead.email,
    subject: `New enquiry from ${oneLine(lead.name)}`,
    text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${lead.message}`,
    html: wrap(
      `<h2 style="font-family:Georgia,serif;font-weight:400">New enquiry</h2>${rows
        .map(([k, v]) => `<p style="margin:4px 0"><strong>${k}:</strong> ${esc(v)}</p>`)
        .join("")}<p style="white-space:pre-wrap;margin-top:16px">${esc(lead.message)}</p>`,
    ),
  });
}

/**
 * Auto-reply to the visitor. The body is entirely fixed text (no visitor input),
 * so the form can't be used to send links or messages to someone else.
 */
export async function sendLeadAutoReply(lead: Pick<Lead, "email">) {
  const text = `Assalamu alaikum,\n\nThank you for contacting ${site.name}. We've received your message and will reply within one working day, in shaa Allah.\n\nIf it's urgent, message us on WhatsApp: ${site.phoneDisplay}.`;
  return send({
    to: lead.email,
    subject: `We've received your message | ${site.name}`,
    text,
    html: wrap(text.split("\n\n").map((p) => `<p>${esc(p)}</p>`).join("")),
  });
}

/** Sends the Halal Beats download links. */
export async function sendResourceLinks(to: string, packs: { title: string; fileUrl: string }[]) {
  const text = `Assalamu alaikum,\n\nHere are your free Halal Beats packs from ${site.name}:\n\n${packs
    .map((p) => `${p.title}: ${p.fileUrl}`)
    .join("\n")}\n\nEvery pack is made without musical instruments.`;
  return send({
    to,
    subject: `Your Halal Beats packs | ${site.name}`,
    text,
    html: wrap(
      `<p>Assalamu alaikum,</p><p>Here are your free Halal Beats packs:</p><ul>${packs
        .map((p) => `<li><a href="${esc(p.fileUrl)}" style="color:#964E1B">${esc(p.title)}</a></li>`)
        .join("")}</ul><p>Every pack is made without musical instruments.</p>`,
    ),
  });
}
