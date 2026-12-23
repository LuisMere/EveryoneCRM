"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TextAreaField, TextField } from "@/components/ui/field";
import { createContact, updateContact } from "../actions";
import type { ActionResult, SavedContact } from "../types";
import { validateContactInput } from "../validation";

type Props = {
  /** Omit it to create a new contact. */
  contact?: SavedContact;
  onClose: () => void;
  onSaved: () => void;
};

export function ContactFormDialog({ contact, onClose, onSaved }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<Extract<ActionResult, { ok: false }> | null>(null);

  function showFieldErrors(result: Extract<ActionResult, { ok: false }>) {
    setFailure(result);
    if (result.fieldErrors?.name) {
      formRef.current?.querySelector<HTMLInputElement>("[name=name]")?.focus();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const input = validateContactInput(Object.fromEntries(new FormData(event.currentTarget)));
    if (!input.ok) {
      showFieldErrors({ ok: false, error: "", fieldErrors: input.fieldErrors });
      return;
    }

    setPending(true);
    setFailure(null);
    try {
      const result = contact
        ? await updateContact(contact.id, input.data)
        : await createContact(input.data);
      if (result.ok) onSaved();
      else showFieldErrors(result);
    } catch {
      setFailure({
        ok: false,
        error: "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo; tus datos siguen aquí.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog title={contact ? "Editar contacto" : "Nuevo contacto"} locked={pending} onClose={onClose}>
      <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <TextField
          label="Nombre"
          name="name"
          required
          autoFocus
          autoComplete="off"
          defaultValue={contact?.name}
          error={failure?.fieldErrors?.name}
        />
        <TextField label="Empresa" name="company" autoComplete="off" defaultValue={contact?.company ?? ""} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Teléfono"
            name="phone"
            type="tel"
            autoComplete="off"
            defaultValue={contact?.phone ?? ""}
          />
          <TextField
            label="Correo"
            name="email"
            type="email"
            autoComplete="off"
            defaultValue={contact?.email ?? ""}
          />
        </div>
        <TextAreaField label="Notas" name="notes" defaultValue={contact?.notes ?? ""} />

        <p role="alert" className="font-medium text-urgent empty:hidden">
          {failure?.error}
        </p>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancelar
          </Button>
          <Button type="submit" pending={pending}>
            {pending ? "Guardando…" : contact ? "Guardar cambios" : "Guardar contacto"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
