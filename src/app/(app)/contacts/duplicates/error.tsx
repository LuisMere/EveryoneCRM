"use client";

import { LoadError } from "@/components/ui/load-error";

export default function DuplicatesError(props: { error: unknown; retry: () => void }) {
  return <LoadError title="No se pudieron buscar los contactos repetidos" {...props} />;
}
