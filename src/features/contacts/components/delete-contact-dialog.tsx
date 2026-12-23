"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { deleteContact } from "../actions";
import type { Contact } from "../types";

type Props = { contact: Contact; onClose: () => void; onDeleted: () => void };

export function DeleteContactDialog({ contact, onClose, onDeleted }: Props) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setPending(true);
    setError("");
    try {
      const result = await deleteContact(contact.id);
      if (result.ok) onDeleted();
      else setError(result.error);
    } catch {
      setError("No se pudo eliminar. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog title="Eliminar contacto" locked={pending} onClose={onClose}>
      <p className="mt-3 wrap-anywhere">
        Vas a eliminar a <strong>{contact.name}</strong> junto con sus oportunidades, actividades y
        tareas. No se puede deshacer.
      </p>
      <p role="alert" className="mt-4 font-medium text-urgent empty:hidden">
        {error}
      </p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose} disabled={pending} autoFocus>
          Cancelar
        </Button>
        <Button variant="danger" onClick={handleDelete} pending={pending}>
          {pending ? "Eliminando…" : "Eliminar contacto"}
        </Button>
      </div>
    </Dialog>
  );
}
