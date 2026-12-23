import type { Metadata } from "next";
import { ContactsView } from "@/features/contacts/components/contacts-view";
import { listContacts } from "@/features/contacts/queries";

export const metadata: Metadata = { title: "Contactos | CRM ligero" };

export default async function ContactsPage({ searchParams }: PageProps<"/contacts">) {
  const [contacts, { deleted }] = await Promise.all([listContacts(), searchParams]);
  return <ContactsView contacts={contacts} justDeleted={deleted !== undefined} />;
}
