"use client";

import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { deleteContact } from "../actions";
import type { SavedContact } from "../types";

type Props = {
  contact: SavedContact;
  /** Goes to the contact list, for the page of the contact itself. */
  leavePage?: boolean;
  onClose: () => void;
  onDeleted?: () => void;
};

export function DeleteContactDialog({ contact, leavePage = false, onClose, onDeleted }: Props) {
  return (
    <ConfirmDeleteDialog
      title="Eliminar contacto"
      confirmLabel="Eliminar contacto"
      onConfirm={() => deleteContact(contact.id, leavePage)}
      onClose={onClose}
      onDeleted={() => onDeleted?.()}
    >
      Vas a eliminar a <strong>{contact.name}</strong> junto con sus oportunidades, actividades y
      tareas.
    </ConfirmDeleteDialog>
  );
}
