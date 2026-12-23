"use client";

import { LoadError } from "@/components/ui/load-error";

export default function CalendarError(props: { error: unknown; retry: () => void }) {
  return <LoadError title="No se pudo cargar tu calendario" {...props} />;
}
