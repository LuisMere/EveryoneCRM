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
