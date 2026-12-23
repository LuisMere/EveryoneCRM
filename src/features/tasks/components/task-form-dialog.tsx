"use client";

import { TextField } from "@/components/ui/field";
import { FormDialog } from "@/components/ui/form-dialog";
import { localDay } from "@/lib/dates";
import { createTask, updateTask } from "../actions";
import type { Task } from "../types";
import { validateTaskInput } from "../validation";

type Props = {
  contactId: string;
  /** Omit it to create a new task. */
  task?: Task;
  onSaved: () => void;
  onDelete: () => void;
  onClose: () => void;
};

export function TaskFormDialog({ contactId, task, onSaved, onDelete, onClose }: Props) {
  return (
    <FormDialog
      title={task ? "Editar tarea" : "Nueva tarea"}
      submitLabel={task ? "Guardar cambios" : "Guardar tarea"}
      validate={validateTaskInput}
      save={(fields) => (task ? updateTask(task.id, fields) : createTask(contactId, fields))}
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
          <TextField
            label="Fecha límite"
            name="dueDate"
            type="date"
            defaultValue={task?.dueDate ?? localDay(new Date())}
            error={errors.dueDate}
          />
        </>
      )}
    </FormDialog>
  );
}
