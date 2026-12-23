import { addDays } from "../../lib/dates";
import type { Task, TaskCompletion } from "./types";

/** Nearest or most overdue first. */
export function pendingTasks<T extends Task>(tasks: T[]): T[] {
  return tasks
    .filter(({ completedOn }) => completedOn === null)
    .sort((a, b) => compare(a.dueDate, b.dueDate) || compare(a.createdAt, b.createdAt));
}

function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function completeTask<T extends Task>(tasks: T[], { id, completedOn }: TaskCompletion): T[] {
  return tasks.map((task) => (task.id === id ? { ...task, completedOn } : task));
}

/** A word for the dates that need attention. */
export function dueLabel(dueDate: string, today: string): "Atrasada" | "Hoy" | "Mañana" | null {
  if (dueDate < today) return "Atrasada";
  if (dueDate === today) return "Hoy";
  return dueDate === addDays(today, 1) ? "Mañana" : null;
}
