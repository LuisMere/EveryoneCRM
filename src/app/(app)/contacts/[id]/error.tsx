"use client";

import { LoadError } from "@/components/ui/load-error";

export default function ContactError(props: { error: unknown; retry: () => void }) {
  return <LoadError title="No se pudo cargar este contacto" {...props} />;
}
