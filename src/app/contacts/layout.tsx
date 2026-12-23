import type { Metadata } from "next";
import { SiteHeader } from "@/components/ui/site-header";

export const metadata: Metadata = { title: "Contactos | CRM ligero" };

export default function ContactsLayout({ children }: LayoutProps<"/contacts">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-4 pb-16 sm:px-6">{children}</main>
    </>
  );
}
