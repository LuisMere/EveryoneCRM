"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  { href: "/board", label: "Tablero" },
  { href: "/contacts", label: "Contactos" },
] as const;

export function MainNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Secciones">
      <ul className="flex gap-1">
        {sections.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="flex min-h-11 items-center rounded-xl px-4 font-medium transition-colors duration-150 hover:bg-surface aria-[current=page]:bg-surface aria-[current=page]:font-semibold aria-[current=page]:text-link aria-[current=page]:shadow-card"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
