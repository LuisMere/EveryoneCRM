import type { Metadata } from "next";
import { ContactsView } from "@/features/contacts/components/contacts-view";
import { getContactList } from "@/features/contacts/queries";

export const metadata: Metadata = { title: "Contactos | CRM ligero" };

export default async function ContactsPage({ searchParams }: PageProps<"/contacts">) {
  const [list, { deleted }] = await Promise.all([getContactList(), searchParams]);
  return <ContactsView {...list} justDeleted={deleted !== undefined} />;
}
