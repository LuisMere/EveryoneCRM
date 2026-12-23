import type { Metadata } from "next";
import { ContactsView } from "@/features/contacts/components/contacts-view";
import { listContacts } from "@/features/contacts/queries";

export const metadata: Metadata = { title: "Contactos | CRM ligero" };

export default async function ContactsPage() {
  return <ContactsView contacts={await listContacts()} />;
}
