import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactDetailView } from "@/features/contacts/components/contact-detail-view";
import { getContact } from "@/features/contacts/queries";

export const metadata: Metadata = { title: "Contacto | CRM ligero" };

export default async function ContactPage({ params }: PageProps<"/contacts/[id]">) {
  const { id } = await params;
  const found = await getContact(id);
  if (!found) notFound();

  return <ContactDetailView key={found.contact.id} {...found} />;
}
