"use client";

import { startTransition, useOptimistic } from "react";
import type { Notice } from "@/components/ui/toast";
import { setTaskCompletion } from "../actions";
import { completeTask } from "../pending";
import type { Task, TaskCompletion } from "../types";

/** Shows a change at once. If saving fails, React goes back to `saved`. */
export function useTaskCompletion<T extends Task>(saved: T[], setNotice: (notice: Notice) => void) {
  const [tasks, showCompletion] = useOptimistic(saved, (current: T[], change: TaskCompletion) =>
    completeTask(current, change),
  );

  /** `completedOn` is the user's day, or null to make the task pending again. */
  function setCompletion(task: Task, completedOn: string | null) {
    const change = { id: task.id, completedOn };
    setNotice(null);
    startTransition(async () => {
      showCompletion(change);
      let error: string | null = null;
      try {
        const result = await setTaskCompletion(change);
        if (!result.ok) error = result.error;
      } catch {
        error = "No se pudo cambiar la tarea. Revisa tu conexión; volvió a su lugar.";
      }
      startTransition(() => {
        setNotice(
          error
            ? { kind: "error", text: error }
            : {
                kind: "success",
                text: completedOn ? "Tarea hecha. Está en el historial." : "La tarea volvió a pendientes.",
              },
        );
      });
    });
  }

  return { tasks, setCompletion };
}
