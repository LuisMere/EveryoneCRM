"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import type { ActionResult, FieldErrors } from "@/lib/action-result";
import { Button } from "./button";
import { Dialog } from "./dialog";

type Fields = Record<string, FormDataEntryValue>;

type Props<Field extends string> = {
  title: string;
  submitLabel: string;
  /** Checks the form before sending it. */
  validate: (fields: Fields) => { ok: true } | { ok: false; fieldErrors: FieldErrors<Field> };
  save: (fields: Fields) => Promise<ActionResult<Field>>;
  onSaved: () => void;
  onClose: () => void;
  /** Adds a delete button. */
  onDelete?: () => void;
  children: (errors: FieldErrors<Field>) => ReactNode;
};

/** A form in a dialog: field errors, pending state and data kept when saving fails. */
export function FormDialog<Field extends string>({
  title,
  submitLabel,
  validate,
  save,
  onSaved,
  onClose,
  onDelete,
  children,
}: Props<Field>) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<Field>>({});

  function showFailure(message: string, errors: FieldErrors<Field> = {}) {
    flushSync(() => {
      setPending(false);
      setError(message);
      setFieldErrors(errors);
    });
    formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const checked = validate(fields);
    if (!checked.ok) return showFailure("", checked.fieldErrors);

    setPending(true);
    setError("");
    setFieldErrors({});
    try {
      const result = await save(fields);
      if (result.ok) onSaved();
      else showFailure(result.error, result.fieldErrors);
    } catch {
      showFailure("No se pudo guardar. Revisa tu conexión e inténtalo de nuevo; tus datos siguen aquí.");
    }
  }

  return (
    <Dialog title={title} locked={pending} onClose={onClose}>
      <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        {children(fieldErrors)}

        <p role="alert" className="font-medium text-urgent empty:hidden">
          {error}
        </p>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              disabled={pending}
              className="min-h-11 rounded-full px-4 font-medium text-urgent transition-colors duration-150 hover:bg-canvas sm:mr-auto"
            >
              Eliminar
            </button>
          )}
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancelar
          </Button>
          <Button type="submit" pending={pending}>
            {pending ? "Guardando…" : submitLabel}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
