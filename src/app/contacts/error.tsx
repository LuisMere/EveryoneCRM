"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Message } from "@/components/ui/message";

export default function ContactsError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert">
      <Message
        title="No se pudieron cargar tus contactos"
        text="Tus datos siguen guardados. Revisa tu conexión y vuelve a cargar la lista."
      >
        <Button onClick={() => retry()}>Volver a cargar</Button>
      </Message>
    </div>
  );
}
