import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
      <Link href="/" className="flex min-h-11 items-center gap-2.5 rounded-lg text-lg font-bold">
        <span aria-hidden="true" className="h-6 w-2.5 rounded-full bg-brand" />
        CRM ligero
      </Link>
      <ThemeToggle />
    </header>
  );
}
