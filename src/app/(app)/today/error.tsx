"use client";

import { LoadError } from "@/components/ui/load-error";

export default function TodayError(props: { error: unknown; retry: () => void }) {
  return <LoadError title="No se pudieron cargar tus tareas" {...props} />;
}
