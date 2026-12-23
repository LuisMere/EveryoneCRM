"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { Toast, type Notice } from "@/components/ui/toast";
import { localDay } from "@/lib/dates";
import { deleteTask } from "../../tasks/actions";
import { TaskFormDialog } from "../../tasks/components/task-form-dialog";
import { useTaskCompletion } from "../../tasks/components/use-task-completion";
import type { Agenda } from "../queries";
import type { AgendaTask } from "../types";

type OpenDialog =
  | { type: "task"; task?: AgendaTask; day?: string }
  | { type: "delete"; task: AgendaTask }
  | null;

/** What Today and the calendar can do with tasks: complete, create, edit and delete. */
export function useAgenda({ tasks: saved, contacts }: Agenda) {
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const { tasks, setCompletion } = useTaskCompletion(saved, setNotice);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const itemMayBeGone = useRef(false);

  // A changed task can leave the page, and its button with it. Focus must not get lost.
  useEffect(() => {
    if (itemMayBeGone.current && document.activeElement === document.body) {
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [tasks, notice]);

  function open(next: OpenDialog) {
    itemMayBeGone.current = false;
    setNotice(null);
    setDialog(next);
  }

  function finish(text: string) {
    itemMayBeGone.current = true;
    // The page cannot receive focus until the dialog has closed.
    flushSync(() => {
      setDialog(null);
      setNotice({ kind: "success", text });
    });
  }

  return {
    tasks,
    headingRef,
    createTask: (day?: string) => open({ type: "task", day }),
    editTask: (task: AgendaTask) => open({ type: "task", task }),
    /** `focus` is a place near the task that stays on the page. */
    completeTask: (task: AgendaTask, done: boolean, focus: HTMLElement | null) => {
      itemMayBeGone.current = true;
      setCompletion(task, done ? localDay(new Date()) : null);
      focus?.focus({ preventScroll: true });
    },
    overlays: (
      <>
        <Toast notice={notice} onClose={() => setNotice(null)} />
        {dialog?.type === "task" && (
          <TaskFormDialog
            contact={contacts}
            task={dialog.task}
            day={dialog.day}
            onClose={() => setDialog(null)}
            onDelete={() => dialog.task && setDialog({ type: "delete", task: dialog.task })}
            onSaved={() => finish(dialog.task ? "Cambios guardados." : "Tarea guardada.")}
          />
        )}
        {dialog?.type === "delete" && (
          <ConfirmDeleteDialog
            title="Eliminar tarea"
            confirmLabel="Eliminar tarea"
            onConfirm={() => deleteTask(dialog.task.id)}
            onClose={() => setDialog(null)}
            onDeleted={() => finish("Tarea eliminada.")}
          >
            Vas a eliminar la tarea <strong>{dialog.task.title}</strong>.
          </ConfirmDeleteDialog>
        )}
      </>
    ),
  };
}
