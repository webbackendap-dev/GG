import { checkAdmin } from "@/lib/admin/auth";
import { listLeads } from "@/lib/admin/queries";

// A cell starting with = + - @ (or tab/CR) would run as a formula in Excel/Sheets.
function csvCell(v: unknown) {
  let s = v instanceof Date ? v.toISOString() : String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET() {
  const check = await checkAdmin();
  if (!check.ok) return new Response("Not authorised", { status: 403 });
  const leads = await listLeads();
  if (!leads) return new Response("The database isn't connected.", { status: 503 });

  const cols = ["createdAt", "status", "name", "email", "channelUrl", "message", "notes", "notifiedAt"] as const;
  const lines = [cols.join(","), ...leads.map((l) => cols.map((c) => csvCell(l[c])).join(","))];
  return new Response("﻿" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="alayah-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
