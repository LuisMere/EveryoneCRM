import type { Activity } from "../activities/types";
import type { Task } from "../tasks/types";

export type HistoryEntry =
  | { kind: "activity"; date: string; activity: Activity }
  | { kind: "task"; date: string; task: Task };

function createdAt(entry: HistoryEntry): string {
  return entry.kind === "activity" ? entry.activity.createdAt : entry.task.createdAt;
}

/** Activities and completed tasks together. Latest day first, then latest created. */
export function buildHistory(activities: Activity[], tasks: Task[]): HistoryEntry[] {
  const entries: HistoryEntry[] = activities.map((activity) => ({
    kind: "activity",
    date: activity.occurredOn,
    activity,
  }));
  for (const task of tasks) {
    if (task.completedOn) entries.push({ kind: "task", date: task.completedOn, task });
  }

  return entries.sort((a, b) => {
    const [first, second] = [`${a.date} ${createdAt(a)}`, `${b.date} ${createdAt(b)}`];
    return first < second ? 1 : first > second ? -1 : 0;
  });
}
