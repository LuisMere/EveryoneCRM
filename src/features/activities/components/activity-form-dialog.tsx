"use client";

import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { FormDialog } from "@/components/ui/form-dialog";
import { localDay } from "@/lib/dates";
import { createActivity, updateActivity } from "../actions";
import { activityTypes, type Activity } from "../types";
import { validateActivityInput } from "../validation";

type Props = {
  contactId: string;
  /** Omit it to log a new activity. */
  activity?: Activity;
  onSaved: () => void;
  onDelete: () => void;
  onClose: () => void;
};

export function ActivityFormDialog({ contactId, activity, onSaved, onDelete, onClose }: Props) {
  const today = localDay(new Date());

  return (
    <FormDialog
      title={activity ? "Editar actividad" : "Registrar actividad"}
      submitLabel={activity ? "Guardar cambios" : "Guardar actividad"}
      validate={(fields) => validateActivityInput(fields, localDay(new Date()))}
      save={(fields) =>
        activity ? updateActivity(activity.id, fields) : createActivity(contactId, fields)
      }
      onSaved={onSaved}
      onDelete={activity && onDelete}
      onClose={onClose}
    >
      {(errors) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Tipo"
              name="type"
              autoFocus
              defaultValue={activity?.type ?? "call"}
              error={errors.type}
            >
              {activityTypes.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </SelectField>
            <TextField
              label="Fecha"
              name="occurredOn"
              type="date"
              max={today}
              defaultValue={activity?.occurredOn ?? today}
              error={errors.occurredOn}
            />
          </div>
          <TextAreaField
            label="Qué pasó"
            name="description"
            required
            defaultValue={activity?.description}
            error={errors.description}
          />
        </>
      )}
    </FormDialog>
  );
}
