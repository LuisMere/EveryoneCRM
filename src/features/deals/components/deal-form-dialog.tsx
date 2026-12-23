"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { SelectField, TextField } from "@/components/ui/field";
import { createDeal, updateDeal } from "../actions";
import { stages, type DealStage } from "../stages";
import type { Deal, DealContact, DealFailure } from "../types";
import { validateDealInput } from "../validation";

type Props = {
  /** Omit it to create a new deal. */
  deal?: Deal;
  contacts: DealContact[];
  onClose: () => void;
  onSaved: (stage: DealStage) => void;
  onDelete: () => void;
};

// In the order they appear, so focus goes to the first one with an error.
const fieldNames = ["title", "contactId", "amount", "stage", "expectedCloseOn"] as const;

export function DealFormDialog({ deal, contacts, onClose, onSaved, onDelete }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<DealFailure | null>(null);
  const errors = failure?.fieldErrors;

  function showFailure(result: DealFailure) {
    setFailure(result);
    const firstInvalid = fieldNames.find((name) => result.fieldErrors?.[name]);
    if (firstInvalid) formRef.current?.querySelector<HTMLElement>(`[name=${firstInvalid}]`)?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const fields = Object.fromEntries(new FormData(event.currentTarget));
    // The browser sends a half-written date as empty. It must not pass as "no date".
    const dateInput = event.currentTarget.elements.namedItem("expectedCloseOn") as HTMLInputElement;
    if (dateInput.validity.badInput) fields.expectedCloseOn = "incomplete";
    const input = validateDealInput(fields);
    if (!input.ok) {
      showFailure({ ok: false, error: "", fieldErrors: input.fieldErrors });
      return;
    }

    setPending(true);
    setFailure(null);
    try {
      const result = deal ? await updateDeal(deal.id, fields) : await createDeal(fields);
      if (result.ok) onSaved(input.data.stage);
      else showFailure(result);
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
    <Dialog
      title={deal ? "Editar oportunidad" : "Nueva oportunidad"}
      locked={pending}
      onClose={onClose}
    >
      <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <TextField
          label="Título"
          name="title"
          required
          autoFocus
          autoComplete="off"
          defaultValue={deal?.title}
          error={errors?.title}
        />
        <SelectField
          label="Contacto"
          name="contactId"
          required
          defaultValue={deal?.contact.id ?? ""}
          error={errors?.contactId}
        >
          <option value="" disabled>
            Elige un contacto
          </option>
          {contacts.map(({ id, name, company }) => (
            <option key={id} value={id}>
              {company ? `${name} (${company})` : name}
            </option>
          ))}
        </SelectField>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Monto en dólares"
            name="amount"
            inputMode="decimal"
            autoComplete="off"
            defaultValue={deal?.amount ?? ""}
            error={errors?.amount}
          />
          <SelectField
            label="Etapa"
            name="stage"
            defaultValue={deal?.stage ?? "new"}
            error={errors?.stage}
          >
            {stages.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </SelectField>
        </div>
        <TextField
          label="Fecha estimada de cierre"
          name="expectedCloseOn"
          type="date"
          defaultValue={deal?.expectedCloseOn ?? ""}
          error={errors?.expectedCloseOn}
        />

        <p role="alert" className="font-medium text-urgent empty:hidden">
          {failure?.error}
        </p>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          {deal && (
            <button
              type="button"
              onClick={onDelete}
              disabled={pending}
              className="min-h-11 rounded-xl px-3 font-medium text-urgent transition-colors duration-150 hover:bg-canvas sm:mr-auto"
            >
              Eliminar
            </button>
          )}
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancelar
          </Button>
          <Button type="submit" pending={pending}>
            {pending ? "Guardando…" : deal ? "Guardar cambios" : "Guardar oportunidad"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
