"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TextAreaField, TextField } from "@/components/ui/field";
import { saveContact } from "../actions";
import { describeReasons } from "../duplicates";
import type { Tag } from "../tags";
import type { ActionResult, SavedContact } from "../types";
import { validateContactInput } from "../validation";
import { TagField, type TagDraft } from "./tag-field";

type Failure = Extract<ActionResult, { ok: false }>;

type Props = {
  /** Omit it to create a new contact. */
  contact?: SavedContact;
  /** Every tag of the user. */
  tags: Tag[];
  onClose: () => void;
  onSaved: () => void;
};

export function ContactFormDialog({ contact, tags, onClose, onSaved }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const warningRef = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [tagDraft, setTagDraft] = useState<TagDraft>({
    names: contact?.tags.map(({ name }) => name) ?? [],
    text: "",
  });
  const duplicates = failure?.duplicates;

  function showFailure(result: Failure) {
    flushSync(() => {
      setPending(false);
      setFailure(result);
    });
    if (result.duplicates) warningRef.current?.focus();
    else formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }

  /** The warning was about the old details, so the next save has to look again. */
  function forgetDuplicates() {
    if (duplicates) setFailure(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    // A tag that was typed but not added yet also counts.
    const names = tagDraft.text.trim() ? [...tagDraft.names, tagDraft.text] : tagDraft.names;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const input = validateContactInput({ ...fields, tags: names });
    if (!input.ok) return showFailure({ ok: false, error: "", fieldErrors: input.fieldErrors });

    setPending(true);
    try {
      const result = await saveContact(contact?.id ?? null, input.data, duplicates !== undefined);
      if (result.ok) onSaved();
      else showFailure(result);
    } catch {
      showFailure({
        ok: false,
        error: "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo; tus datos siguen aquí.",
        duplicates,
      });
    }
  }

  const saveLabel = contact ? "Guardar cambios" : "Guardar contacto";

  return (
    <Dialog title={contact ? "Editar contacto" : "Nuevo contacto"} locked={pending} onClose={onClose}>
      <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div onChange={forgetDuplicates} className="space-y-4">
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
        </div>
        <TagField tags={tags} value={tagDraft} error={failure?.fieldErrors?.tags} onChange={setTagDraft} />
        <TextAreaField label="Notas" name="notes" defaultValue={contact?.notes ?? ""} />

        {duplicates && (
          <div
            ref={warningRef}
            tabIndex={-1}
            role="group"
            aria-labelledby="duplicate-warning"
            className="rounded-card bg-pink-tint p-4 text-pink-tint-ink"
          >
            <p id="duplicate-warning" className="font-semibold">
              {duplicates.length === 1
                ? "Ya tienes un contacto parecido"
                : `Ya tienes ${duplicates.length} contactos parecidos`}
            </p>
            <ul className="mt-2 max-h-40 space-y-2 overflow-y-auto">
              {duplicates.map(({ id, name, company, reasons }) => (
                <li key={id} className="flex items-center justify-between gap-3">
                  <span className="min-w-0 wrap-anywhere">
                    <strong>{company ? `${name} (${company})` : name}</strong>: {describeReasons(reasons)}
                  </span>
                  <Link
                    href={`/contacts/${id}`}
                    onClick={onClose}
                    aria-label={`Abrir a ${name} sin guardar`}
                    className="inline-flex min-h-11 items-center px-1 font-semibold underline underline-offset-4"
                  >
                    Abrir
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm">Si abres uno, lo que escribiste aquí no se guarda.</p>
          </div>
        )}

        <p role="alert" className="font-medium text-urgent empty:hidden">
          {failure?.error}
        </p>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancelar
          </Button>
          <Button type="submit" pending={pending}>
            {pending ? "Guardando…" : duplicates ? "Guardar de todas formas" : saveLabel}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
