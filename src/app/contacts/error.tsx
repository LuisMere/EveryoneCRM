"use client";

import { LoadError } from "@/components/ui/load-error";

export default function ContactsError(props: { error: unknown; retry: () => void }) {
  return <LoadError title="No se pudieron cargar tus contactos" {...props} />;
}
