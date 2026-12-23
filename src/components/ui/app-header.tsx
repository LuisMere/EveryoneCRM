import Link from "next/link";
import { MainNav } from "./main-nav";
import { ThemeToggle } from "./theme-toggle";

/** Header for the sections that need a session. The start page uses SiteHeader. */
export function AppHeader() {
  return (
    <header className="mx-auto flex w-full max-w-[90rem] items-center gap-3 px-4 py-4 sm:gap-8 sm:px-6">
      <Link href="/" className="flex min-h-11 items-center gap-2.5 rounded-lg text-lg font-bold">
        <span aria-hidden="true" className="h-6 w-2.5 rounded-full bg-brand" />
        <span className="sr-only sm:not-sr-only">CRM ligero</span>
      </Link>
      <MainNav />
      <div className="ml-auto">
        <ThemeToggle />
      </div>
    </header>
  );
}
