import Link from "next/link";
import { notFound } from "next/navigation";
import { saveRow } from "@/app/admin/actions";
import { NoDatabase } from "@/components/admin/NoDatabase";
import { PageTitle } from "@/components/admin/PageTitle";
import { RowForm } from "@/components/admin/RowForm";
import { getDb } from "@/db/client";
import { getRow } from "@/lib/admin/queries";
import { getSection, type Section } from "@/lib/admin/sections";

/** Turns a DB row into the string values the form shows. */
function toFormValues(section: Section, row: Record<string, unknown> | null): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of section.fields) {
    const raw = f.name.startsWith("analysis.")
      ? (row?.analysis as Record<string, string[]> | undefined)?.[f.name.slice(9)]
      : row?.[f.name];
    if (f.type === "checkbox") out[f.name] = (row ? raw : f.name === "isPublished") ? "on" : "";
    else if (Array.isArray(raw)) out[f.name] = raw.join("\n");
    else out[f.name] = raw === null || raw === undefined ? (f.type === "select" ? (f.options?.[0]?.value ?? "") : "") : String(raw);
  }
  return out;
}


export const instant = false; // per-request admin page (see admin/layout.tsx)
export default async function EditRow({ params }: PageProps<"/admin/[section]/[id]">) {
  const { section: key, id: rawId } = await params;
  const section = getSection(key);
  if (!section) notFound();
  const id = decodeURIComponent(rawId);
  const isNew = id === "new";

  const back = (
    <Link href={`/admin/${section.key}`} className="text-mist hover:text-parchment">
      Back to {section.label.toLowerCase()}
    </Link>
  );

  const row = isNew ? null : await getRow(section, id);
  if ((row === null && !isNew) || !getDb()) return (<><PageTitle action={back}>{section.label}</PageTitle><NoDatabase /></>);
  if (row === undefined) notFound();

  return (
    <>
      <PageTitle action={back}>{isNew ? `New ${section.singular}` : `Edit ${section.singular}`}</PageTitle>
      <RowForm
        action={saveRow.bind(null, section.key, isNew ? null : id)}
        fields={section.fields}
        initial={toFormValues(section, row)}
        isNew={isNew}
        cancelHref={`/admin/${section.key}`}
        singular={section.singular}
        sectionKey={section.key}
      />
    </>
  );
}
