import Link from "next/link";
import { NoDatabase } from "@/components/admin/NoDatabase";
import { PageTitle } from "@/components/admin/PageTitle";
import { dashboardCounts } from "@/lib/admin/queries";


export const instant = false; // per-request admin page (see admin/layout.tsx)
export default async function AdminHome() {
  const counts = await dashboardCounts();
  if (!counts) return (<><PageTitle>Overview</PageTitle><NoDatabase /></>);
  const { leads, tables } = counts;

  return (
    <>
      <PageTitle>Overview</PageTitle>

      <section aria-labelledby="enq" className="max-w-3xl">
        <h2 id="enq" className="text-lg font-medium">Enquiries</h2>
        <p className="mt-2 text-mist">
          {leads.fresh === 0 ? "No new enquiries." : `${leads.fresh} new ${leads.fresh === 1 ? "enquiry" : "enquiries"} to answer.`}{" "}
          {leads.total} in total.
        </p>
        {leads.unnotified > 0 ? (
          <p className="mt-3 rounded-lg bg-[#3a2418] px-4 py-3 text-[#f0c9a8]">
            {leads.unnotified} {leads.unnotified === 1 ? "enquiry was" : "enquiries were"} saved but the notification email
            failed. Check them in Enquiries.
          </p>
        ) : null}
        <Link href="/admin/leads" className="btn btn-gold mt-5">
          Open enquiries
        </Link>
      </section>

      <section aria-labelledby="content" className="mt-14 max-w-3xl">
        <h2 id="content" className="text-lg font-medium">Website content</h2>
        <ul className="mt-4 divide-y divide-parchment/10 border-y border-parchment/10">
          {tables.map((t) => (
            <li key={t.key}>
              <Link href={`/admin/${t.key}`} className="flex items-center justify-between py-3.5 hover:text-gold">
                <span>{t.label}</span>
                <span className="text-mist">{t.n}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
