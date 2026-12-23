"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { deleteDeal } from "../actions";
import type { Deal } from "../types";

type Props = { deal: Deal; onClose: () => void; onDeleted: () => void };

export function DeleteDealDialog({ deal, onClose, onDeleted }: Props) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setPending(true);
    setError("");
    try {
      const result = await deleteDeal(deal.id);
      if (result.ok) onDeleted();
      else setError(result.error);
    } catch {
      setError("No se pudo eliminar. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog title="Eliminar oportunidad" locked={pending} onClose={onClose}>
      <p className="mt-3 wrap-anywhere">
        Vas a eliminar <strong>{deal.title}</strong>. {deal.contact.name} seguirá en tus contactos. No
        se puede deshacer.
      </p>
      <p role="alert" className="mt-4 font-medium text-urgent empty:hidden">
        {error}
      </p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose} disabled={pending} autoFocus>
          Cancelar
        </Button>
        <Button variant="danger" onClick={handleDelete} pending={pending}>
          {pending ? "Eliminando…" : "Eliminar oportunidad"}
        </Button>
      </div>
    </Dialog>
  );
}
