import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Message } from "@/components/ui/message";

export default function ContactNotFound() {
  return (
    <Message
      icon="search"
      title="No encontramos este contacto"
      text="Puede que lo hayas eliminado o que el enlace no sea correcto."
    >
      <Link href="/contacts" className={buttonClass()}>
        Ir a Contactos
      </Link>
    </Message>
  );
}
