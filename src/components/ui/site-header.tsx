import { ThemeToggle } from "./theme-toggle";

/** Header of the start page. The other sections use MainNav. */
export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4 md:px-8">
      <p className="flex min-h-11 items-center gap-3 text-lg font-bold">
        <span aria-hidden="true" className="flex items-end gap-1">
          <span className="h-3.5 w-1.5 rounded-full bg-brand/60" />
          <span className="h-6 w-1.5 rounded-full bg-brand" />
          <span className="h-4.5 w-1.5 rounded-full bg-[#ec4899]" />
        </span>
        EveryoneCRM
      </p>
      <ThemeToggle />
    </header>
  );
}
