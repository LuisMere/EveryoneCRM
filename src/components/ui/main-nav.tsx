"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { Icon } from "./icon";
import { ThemeToggle } from "./theme-toggle";

const sections = [
  { href: "/today", label: "Hoy", icon: "today" },
  { href: "/board", label: "Tablero", icon: "board" },
  { href: "/calendar", label: "Calendario", icon: "calendar" },
  { href: "/contacts", label: "Contactos", icon: "contacts" },
] as const;

const itemClass =
  "flex min-h-14 w-full flex-col items-center justify-center gap-1 rounded-[18px] text-xs font-medium transition-colors duration-150 md:min-h-16";

export function MainNav() {
  return <NavBar pathname={usePathname()} />;
}

/** "page" on the section itself, true on the pages inside it. */
function currentState(href: string, pathname = "") {
  if (pathname === href) return "page";
  return pathname.startsWith(`${href}/`) || undefined;
}

/** Slides to the current section. Every item has the same size, so its place is enough to move it. */
function CurrentPill({ index }: { index: number }) {
  return (
    <li
      aria-hidden="true"
      style={{ "--at": index } as CSSProperties}
      className="absolute inset-y-0 left-0 w-[calc((100%-0.75rem)/4)] translate-x-[calc(var(--at)*(100%+0.25rem))] rounded-[18px] bg-white transition-transform duration-300 ease-out md:inset-x-0 md:top-0 md:bottom-auto md:h-[calc((100%-1.125rem)/4)] md:w-auto md:translate-x-0 md:translate-y-[calc(var(--at)*(100%+0.375rem))]"
    />
  );
}

/** A side bar on large screens and a floating bottom bar on small ones. */
export function NavBar({ pathname }: { pathname?: string }) {
  const current = sections.findIndex(({ href }) => currentState(href, pathname));

  return (
    <header className="on-panel bg-panel fixed inset-x-4 bottom-3 z-20 rounded-panel p-1.5 text-white shadow-xl md:sticky md:inset-x-auto md:top-[calc(var(--island-gap)+1.3125rem)] md:bottom-auto md:flex md:h-[calc(100dvh-2*(var(--island-gap)+1.3125rem))] md:w-[5.25rem] md:shrink-0 md:flex-col md:shadow-none">
      <Link
        href="/"
        aria-label="EveryoneCRM, inicio"
        className="hidden h-16 items-center justify-center rounded-[18px] md:flex"
      >
        <span aria-hidden="true" className="flex items-end gap-1">
          <span className="h-4 w-1.5 rounded-full bg-white/60" />
          <span className="h-7 w-1.5 rounded-full bg-white" />
          <span className="h-5 w-1.5 rounded-full bg-[#f472b6]" />
        </span>
      </Link>
      <div className="flex gap-1 md:mt-4 md:gap-1.5 md:flex-1 md:flex-col">
        <nav aria-label="Secciones" className="min-w-0 flex-1 md:flex-none">
          <ul className="relative grid grid-cols-4 gap-1 md:auto-rows-fr md:grid-cols-1 md:gap-1.5">
            {current >= 0 && <CurrentPill index={current} />}
            {sections.map(({ href, label, icon }) => (
              <li key={href} className="relative min-w-0">
                <Link
                  href={href}
                  aria-current={currentState(href, pathname)}
                  className={`${itemClass} not-aria-[current]:hover:bg-white/15 aria-[current]:font-semibold aria-[current]:text-[#3730a3]`}
                >
                  <Icon name={icon} className="size-6" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="w-11 md:mt-auto md:w-auto">
          <ThemeToggle label="Tema" className={`${itemClass} hover:bg-white/15`} />
        </div>
      </div>
    </header>
  );
}
