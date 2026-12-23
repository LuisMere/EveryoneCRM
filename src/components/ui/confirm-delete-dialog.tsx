"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";

type Props = {
  title: string;
  confirmLabel: string;
  /** What will be deleted. */
  children: ReactNode;
  /** May redirect instead of returning. */
  onConfirm: () => Promise<{ ok: true } | { ok: false; error: string }>;
  onDeleted: () => void;
  onClose: () => void;
};

export function ConfirmDeleteDialog({
  title,
  confirmLabel,
  children,
  onConfirm,
  onDeleted,
  onClose,
}: Props) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleDelete() {
    setError("");
    startTransition(async () => {
      try {
        const result = await onConfirm();
        if (result.ok) onDeleted();
        else setError(result.error);
      } catch (failure) {
        unstable_rethrow(failure); // Lets a redirect through.
        setError("No se pudo eliminar. Revisa tu conexión e inténtalo de nuevo.");
      }
    });
  }

  return (
    <Dialog title={title} locked={pending} onClose={onClose}>
      <p className="mt-3 wrap-anywhere">{children} No se puede deshacer.</p>
      <p role="alert" className="mt-4 font-medium text-urgent empty:hidden">
        {error}
      </p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose} disabled={pending} autoFocus>
          Cancelar
        </Button>
        <Button variant="danger" onClick={handleDelete} pending={pending}>
          {pending ? "Eliminando…" : confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
