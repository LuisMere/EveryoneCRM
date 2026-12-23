"use client";

import { useEffect } from "react";
import { Button } from "./button";
import { Message } from "./message";

type LoadErrorProps = { title: string; error: unknown; retry: () => void };

/** Content for the error.tsx file of a section. */
export function LoadError({ title, error, retry }: LoadErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert">
      <Message
        icon="lost"
        title={title}
        text="Tus datos siguen guardados. Revisa tu conexión y vuelve a cargar la página."
      >
        <Button onClick={() => retry()}>Volver a cargar</Button>
      </Message>
    </div>
  );
}
