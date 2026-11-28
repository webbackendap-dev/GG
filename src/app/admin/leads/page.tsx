import Link from "next/link";
import { updateLead } from "@/app/admin/actions";
import { LeadForm } from "@/components/admin/LeadForm";
import { NoDatabase } from "@/components/admin/NoDatabase";
import { PageTitle } from "@/components/admin/PageTitle";
import { ghostBtn } from "@/components/admin/ui";
import { LEAD_STATUSES, listLeads } from "@/lib/admin/queries";

const names: Record<string, string> = { new: "New", contacted: "Contacted", won: "Won", lost: "Lost" };
const tone: Record<string, string> = {
  new: "bg-gold text-ink",
  contacted: "bg-sand/90 text-ink",
  won: "bg-[#2f4a2a] text-[#cfe6c4]",
  lost: "bg-char text-mist",
};
const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" });


export const instant = false; // per-request admin page (see admin/layout.tsx)
export default async function LeadsPage({ searchParams }: PageProps<"/admin/leads">) {
  const { status } = await searchParams;
  const filter = typeof status === "string" ? status : undefined;
  const leads = await listLeads(filter);

  const exportLink = (
    <a href="/admin/leads/export" download className={ghostBtn}>
      Download CSV
    </a>
  );
  if (!leads) {
    return (
      <>
        <PageTitle>Enquiries</PageTitle>
        <NoDatabase />
      </>
    );
  }

  return (
    <>
      <PageTitle action={exportLink}>Enquiries</PageTitle>
      <nav aria-label="Filter by status" className="mb-6 flex flex-wrap gap-2">
        {[undefined, ...LEAD_STATUSES].map((s) => {
          const active = s === filter || (!s && !filter);
          return (
            <Link
              key={s ?? "all"}
              href={s ? `/admin/leads?status=${s}` : "/admin/leads"}
              aria-current={active ? "page" : undefined}
              className={`${ghostBtn} ${active ? "!text-gold !ring-gold/60" : ""}`}
            >
              {s ? names[s] : "All"}
            </Link>
          );
        })}
      </nav>

      {leads.length === 0 ? (
        <p className="text-mist">
          {filter
            ? `No enquiries marked ${names[filter]?.toLowerCase() ?? filter}.`
            : "No enquiries yet. They appear here as soon as someone sends the contact form."}
        </p>
      ) : (
        <ul className="divide-y divide-parchment/10 border-y border-parchment/10">
          {leads.map((l) => (
            <li key={l.id}>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 [&::-webkit-details-marker]:hidden">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${tone[l.status]}`}>{names[l.status]}</span>
                  <span className="font-medium">{l.name}</span>
                  <span className="text-mist">{l.email}</span>
                  {l.notifiedAt ? null : <span className="text-sm text-[#f0a37a]">Email to team failed</span>}
                  <span className="ml-auto text-sm text-mist">{when.format(l.createdAt)}</span>
                </summary>
                <div className="mt-4 grid gap-5 rounded-xl bg-char p-5">
                  <div className="grid gap-1 text-sm">
                    <p>
                      <span className="text-mist">Email: </span>
                      <a href={`mailto:${l.email}`} className="text-gold underline underline-offset-4">
                        {l.email}
                      </a>
                    </p>
                    {l.channelUrl ? (
                      <p>
                        <span className="text-mist">Channel: </span>
                        <a
                          href={l.channelUrl}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          className="break-all text-gold underline underline-offset-4"
                        >
                          {l.channelUrl}
                        </a>
                      </p>
                    ) : null}
                  </div>
                  <p className="whitespace-pre-wrap leading-relaxed">{l.message}</p>
                  <LeadForm action={updateLead.bind(null, l.id)} status={l.status} notes={l.notes ?? ""} uid={l.id} />
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
