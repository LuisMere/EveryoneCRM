import type { Metadata } from "next";
import { DuplicatesView } from "@/features/contacts/components/duplicates-view";
import { getDuplicates } from "@/features/contacts/queries";

export const metadata: Metadata = { title: "Contactos repetidos | CRM ligero" };

export default async function DuplicatesPage() {
  return <DuplicatesView {...await getDuplicates()} />;
}
