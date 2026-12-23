import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Message } from "@/components/ui/message";

export function NeedsContact() {
  return (
    <Message
      icon="contacts"
      title="Primero agrega un contacto"
      text="Cada tarea es algo que harás con un cliente. Guarda al primero y vuelve para anotar lo que sigue."
    >
      <Link href="/contacts" className={buttonClass()}>
        Ir a Contactos
      </Link>
    </Message>
  );
}
