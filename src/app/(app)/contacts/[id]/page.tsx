import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactDetailView } from "@/features/contacts/components/contact-detail-view";
import { getContact } from "@/features/contacts/queries";

export const metadata: Metadata = { title: "Contacto | CRM ligero" };

export default async function ContactPage({ params }: PageProps<"/contacts/[id]">) {
  const { id } = await params;
  const contact = await getContact(id);
  if (!contact) notFound();

  return <ContactDetailView key={contact.id} contact={contact} />;
}
