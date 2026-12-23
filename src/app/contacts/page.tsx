import { ContactsView } from "@/features/contacts/components/contacts-view";
import { listContacts } from "@/features/contacts/queries";

export default async function ContactsPage() {
  return <ContactsView contacts={await listContacts()} />;
}
