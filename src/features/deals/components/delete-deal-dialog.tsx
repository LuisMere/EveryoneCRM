"use client";

import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { deleteDeal } from "../actions";
import type { Deal } from "../types";

type Props = { deal: Deal; onClose: () => void; onDeleted: () => void };

export function DeleteDealDialog({ deal, onClose, onDeleted }: Props) {
  return (
    <ConfirmDeleteDialog
      title="Eliminar oportunidad"
      confirmLabel="Eliminar oportunidad"
      onConfirm={() => deleteDeal(deal.id)}
      onClose={onClose}
      onDeleted={onDeleted}
    >
      Vas a eliminar <strong>{deal.title}</strong>. {deal.contact.name} seguirá en tus contactos.
    </ConfirmDeleteDialog>
  );
}
