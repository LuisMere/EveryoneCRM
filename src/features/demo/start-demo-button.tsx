"use client";

import { unstable_rethrow } from "next/navigation";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { localDay } from "@/lib/dates";
import { startDemo } from "./actions";
import { endVisit, isNewVisit, startVisit } from "./visit";

async function submit() {
  const isNew = await isNewVisit();
  startVisit();
  try {
    const result = await startDemo(localDay(new Date()), isNew);
    if (isNew) endVisit();
    return result;
  } catch (error) {
    unstable_rethrow(error); // Lets the redirect through.
    if (isNew) endVisit();
    return { error: "No se pudo iniciar la demo. Revisa tu conexión e inténtalo de nuevo." };
  }
}

export function StartDemoButton() {
  const [state, action, pending] = useActionState(submit, null);

  return (
    <form action={action}>
      <Button type="submit" pending={pending} className="min-h-14 w-full px-8 text-lg sm:w-auto">
        {pending ? "Preparando la demo…" : "Probar demo"}
      </Button>
      <p role="alert" className="mt-3 font-medium text-urgent empty:hidden">
        {!pending && state?.error}
      </p>
    </form>
  );
}
