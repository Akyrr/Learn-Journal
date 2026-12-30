import { notFound } from "next/navigation";
import { getEntry } from "@/lib/db";
import { EntryForm } from "@/components/entry-form";

export default async function EditEntryPage({ params }: PageProps<"/entry/[id]/edit">) {
  const { id } = await params;
  let entry;
  try {
    entry = await getEntry(id);
  } catch {
    notFound();
  }
  if (!entry) notFound();

  return <EntryForm entry={entry} heading="Edit entry" />;
}
