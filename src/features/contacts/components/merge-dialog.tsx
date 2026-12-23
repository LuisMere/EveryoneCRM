"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { mergeContacts } from "../actions";
import type { DuplicatePair } from "../duplicates";
import { conflictingFields, mergeDetails, type ChoosableField } from "../merge";
import type { DuplicateContact } from "../types";
import { TagList } from "./tag-list";

const fieldLabels: Record<ChoosableField, string> = {
  name: "Nombre",
  company: "Empresa",
  phone: "Teléfono",
  email: "Correo",
};

type Props = {
  pair: DuplicatePair<DuplicateContact>;
  onMerged: (name: string) => void;
  onClose: () => void;
};

function amount(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** Shows the result before saving and asks only about the details that differ. */
export function MergeDialog({ pair: { first, second }, onMerged, onClose }: Props) {
  const [fromSecond, setFromSecond] = useState<ChoosableField[]>([]);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const conflicts = conflictingFields(first, second);
  const result = mergeDetails(first, second, fromSecond);
  const tags = [...first.tags, ...second.tags.filter(({ id }) => first.tags.every((tag) => tag.id !== id))];
  const total = (kind: keyof DuplicateContact["counts"]) => first.counts[kind] + second.counts[kind];

  function choose(field: ChoosableField, second: boolean) {
    setFromSecond((current) => {
      const others = current.filter((other) => other !== field);
      return second ? [...others, field] : others;
    });
  }

  function handleMerge() {
    setError("");
    startTransition(async () => {
      try {
        const saved = await mergeContacts(first.id, second.id, result);
        if (saved.ok) onMerged(result.name);
        else setError(saved.error);
      } catch {
        setError("No se pudieron unir. Revisa tu conexión e inténtalo de nuevo.");
      }
    });
  }

  return (
    <Dialog title="Unir contactos" locked={pending} onClose={onClose}>
      <div className="mt-4 space-y-4">
        {conflicts.length > 0 && <p>Elige qué dato conservar donde no coinciden.</p>}
        {conflicts.map((field) => (
          <fieldset key={field} disabled={pending}>
            <legend className="mb-1.5 font-medium">{fieldLabels[field]}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {[first, second].map((contact, index) => (
                <label
                  key={contact.id}
                  className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-field-line bg-surface px-3.5 py-2 wrap-anywhere has-checked:border-action has-checked:ring-1 has-checked:ring-action"
                >
                  <input
                    type="radio"
                    name={field}
                    checked={fromSecond.includes(field) === (index === 1)}
                    onChange={() => choose(field, index === 1)}
                    className="size-4.5 shrink-0 accent-action"
                  />
                  <span className="min-w-0">{contact[field]}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <section aria-labelledby="merge-result" className="rounded-card bg-well p-4">
          <h3 id="merge-result" className="font-semibold">
            Así quedará
          </h3>
          <p className="mt-2 text-lg font-bold wrap-anywhere">{result.name}</p>
          {[result.company, result.phone, result.email].map(
            (text, index) =>
              text && (
                <p key={index} className="wrap-anywhere">
                  {text}
                </p>
              ),
          )}
          <TagList tags={tags} className="mt-2" />
          {result.notes && <p className="mt-2 text-sm wrap-anywhere whitespace-pre-line">{result.notes}</p>}
          <p className="mt-2 text-sm text-ink-muted">
            Con {amount(total("deals"), "oportunidad", "oportunidades")},{" "}
            {amount(total("tasks"), "tarea", "tareas")} y{" "}
            {amount(total("activities"), "actividad", "actividades")}.
          </p>
        </section>
      </div>

      <p className="mt-4 font-medium">Quedará un solo contacto. No se puede deshacer.</p>
      <p role="alert" className="mt-2 font-medium text-urgent empty:hidden">
        {error}
      </p>
      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose} disabled={pending}>
          Cancelar
        </Button>
        <Button onClick={handleMerge} pending={pending}>
          {pending ? "Uniendo…" : "Unir contactos"}
        </Button>
      </div>
    </Dialog>
  );
}
