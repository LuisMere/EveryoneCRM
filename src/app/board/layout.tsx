import type { Metadata } from "next";
import { AppHeader } from "@/components/ui/app-header";

export const metadata: Metadata = { title: "Tablero | CRM ligero" };

export default function BoardLayout({ children }: LayoutProps<"/board">) {
  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-[90rem] flex-1 px-4 pt-4 pb-16 sm:px-6">{children}</main>
    </>
  );
}
