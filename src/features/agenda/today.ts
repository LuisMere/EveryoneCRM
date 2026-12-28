import { pendingTasks } from "../tasks/pending";
import type { AgendaDeal, AgendaTask } from "./types";

export type TodayGroups = {
  overdue: AgendaTask[];
  due: AgendaTask[];
  done: AgendaTask[];
  closings: AgendaDeal[];
  /** The first task after today. */
  next: AgendaTask | null;
};

/** `today` is the user's day. */
export function groupToday(tasks: AgendaTask[], deals: AgendaDeal[], today: string): TodayGroups {
  const pending = pendingTasks(tasks);
  return {
    overdue: pending.filter(({ dueDate }) => dueDate < today),
    due: pending.filter(({ dueDate }) => dueDate === today),
    done: tasks.filter(({ completedOn }) => completedOn === today),
    closings: deals
      .filter(({ expectedCloseOn }) => expectedCloseOn <= today)
      .sort((a, b) => (a.expectedCloseOn < b.expectedCloseOn ? -1 : a.expectedCloseOn > b.expectedCloseOn ? 1 : 0)),
    next: pending.find(({ dueDate }) => dueDate > today) ?? null,
  };
}

export type DayStop = { task: AgendaTask; done: boolean };

/** The tasks of the day as stops, done ones first. A long day shows the part around the next task. */
export function dayStops(done: AgendaTask[], pending: AgendaTask[], max = 6): DayStop[] {
  const stops = [
    ...done.map((task) => ({ task, done: true })),
    ...pending.map((task) => ({ task, done: false })),
  ];
  const start = Math.min(Math.max(done.length - 2, 0), Math.max(stops.length - max, 0));
  return stops.slice(start, start + max);
}

/** What is left, in one sentence. */
export function describeDay({ overdue, due, done }: Pick<TodayGroups, "overdue" | "due" | "done">): string {
  const left = overdue.length + due.length;
  if (left === 0) return done.length > 0 ? "Terminaste todo por hoy" : "No tienes tareas para hoy";

  const tasks = left === 1 ? "Te queda 1 tarea" : `Te quedan ${left} tareas`;
  if (overdue.length === 0) return `${tasks} para hoy`;
  if (due.length === 0) return `${tasks} ${left === 1 ? "atrasada" : "atrasadas"}`;
  return `${tasks}, ${overdue.length} ${overdue.length === 1 ? "atrasada" : "atrasadas"}`;
}
