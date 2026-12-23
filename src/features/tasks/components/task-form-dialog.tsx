"use client";

import { SelectField, TextField } from "@/components/ui/field";
import { FormDialog } from "@/components/ui/form-dialog";
import { localDay } from "@/lib/dates";
import { isUuid } from "../../contacts/validation";
import type { DealContact } from "../../deals/types";
import { createTask, updateTask } from "../actions";
import type { Task } from "../types";
import { validateTaskInput } from "../validation";

type Props = {
  /** The contact of a new task, or the contacts the user can choose from. */
  contact: string | DealContact[];
  /** Omit it to create a new task. */
  task?: Task;
  /** Due date for a new task. It is today when omitted. */
  day?: string;
  onSaved: () => void;
  onDelete: () => void;
  onClose: () => void;
};

export function TaskFormDialog({ contact, task, day, onSaved, onDelete, onClose }: Props) {
  const options = !task && typeof contact !== "string" ? contact : null;

  function validate(fields: Record<string, FormDataEntryValue>) {
    const result = validateTaskInput(fields);
    if (!options || isUuid(fields.contactId)) return result;
    const others = result.ok ? {} : result.fieldErrors;
    return { ok: false as const, fieldErrors: { ...others, contactId: "Elige un contacto." } };
  }

  return (
    <FormDialog
      title={task ? "Editar tarea" : "Nueva tarea"}
      submitLabel={task ? "Guardar cambios" : "Guardar tarea"}
      validate={validate}
      save={(fields) => {
        if (task) return updateTask(task.id, fields);
        return createTask(typeof contact === "string" ? contact : String(fields.contactId), fields);
      }}
      onSaved={onSaved}
      onDelete={task && onDelete}
      onClose={onClose}
    >
      {(errors) => (
        <>
          <TextField
            label="Qué hay que hacer"
            name="title"
            required
            autoFocus
            autoComplete="off"
            defaultValue={task?.title}
            error={errors.title}
          />
          {options && (
            <SelectField
              label="Contacto"
              name="contactId"
              required
              defaultValue=""
              error={errors.contactId}
            >
              <option value="" disabled>
                Elige un contacto
              </option>
              {options.map(({ id, name, company }) => (
                <option key={id} value={id}>
                  {company ? `${name} (${company})` : name}
                </option>
              ))}
            </SelectField>
          )}
          <TextField
            label="Fecha límite"
            name="dueDate"
            type="date"
            defaultValue={task?.dueDate ?? day ?? localDay(new Date())}
            error={errors.dueDate}
          />
        </>
      )}
    </FormDialog>
  );
}
