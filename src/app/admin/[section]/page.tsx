import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteRow, moveRow } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { NoDatabase } from "@/components/admin/NoDatabase";
import { PageTitle } from "@/components/admin/PageTitle";
import { ghostBtn } from "@/components/admin/ui";
import { listRows } from "@/lib/admin/queries";
import { getSection, listLabel } from "@/lib/admin/sections";

function cell(v: unknown) {
  if (v === true) return "Yes";
  if (v === false) return "No";
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "number") return new Intl.NumberFormat("en").format(v);
  const s = String(v);
  if (/^https?:\/\//.test(s)) return "Uploaded";
  return s.length > 70 ? `${s.slice(0, 70)}…` : s;
}


export const instant = false; // per-request admin page (see admin/layout.tsx)
export default async function SectionList({ params, searchParams }: PageProps<"/admin/[section]">) {
  const { section: key } = await params;
  const sp = await searchParams;
  const section = getSection(key);
  if (!section) notFound();
  const rows = await listRows(section);

  const add = (
    <Link href={`/admin/${section.key}/new`} className="btn btn-gold">
      Add {section.singular}
    </Link>
  );
  if (!rows) return (<><PageTitle>{section.label}</PageTitle><NoDatabase /></>);

  const notice = sp.saved ? "Saved. The website now shows the change." : sp.deleted ? "Deleted." : null;

  return (
    <>
      <PageTitle action={add}>{section.label}</PageTitle>
      {notice ? (
        <p role="status" className="mb-6 text-gold">
          {notice}
        </p>
      ) : null}

      {rows.length === 0 ? (
        <p className="text-mist">Nothing here yet. Add the first {section.singular}; it appears on the website as soon as you save it.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-sm text-mist">
              <tr className="border-b border-parchment/15">
                {section.list.map((c, ci) => (
                  <th key={c} scope="col" className={`py-3 pr-4 font-normal ${ci > 0 ? "hidden md:table-cell" : ""}`}>
                    {listLabel(section, c)}
                  </th>
                ))}
                <th scope="col" className="py-3 font-normal">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const id = String(r[section.idColumn]);
                const name = String(r[section.list[0]] ?? id);
                return (
                  <tr key={id} className="border-b border-parchment/10 align-middle">
                    {section.list.map((c, ci) => (
                      <td key={c} className={`py-3 pr-4 ${ci > 0 ? "hidden md:table-cell" : ""}`}>
                        {ci === 0 ? (
                          <Link href={`/admin/${section.key}/${encodeURIComponent(id)}`} className="hover:text-gold">
                            {cell(r[c])}
                          </Link>
                        ) : (
                          <span className="text-parchment/80">{cell(r[c])}</span>
                        )}
                      </td>
                    ))}
                    <td className="py-2">
                      <div className="flex flex-wrap justify-end gap-2">
                        <form action={moveRow.bind(null, section.key, id, "up")}>
                          <button type="submit" className={ghostBtn} disabled={i === 0} aria-label={`Move ${name} up`}>
                            ↑
                          </button>
                        </form>
                        <form action={moveRow.bind(null, section.key, id, "down")}>
                          <button type="submit" className={ghostBtn} disabled={i === rows.length - 1} aria-label={`Move ${name} down`}>
                            ↓
                          </button>
                        </form>
                        <Link href={`/admin/${section.key}/${encodeURIComponent(id)}`} className={ghostBtn}>
                          Edit
                        </Link>
                        <DeleteButton action={deleteRow.bind(null, section.key, id)} name={name} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
