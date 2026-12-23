import { expect, it } from "vitest";
import type { Activity } from "../activities/types";
import type { Task } from "../tasks/types";
import { buildHistory } from "./history";

function activity(id: string, occurredOn: string, createdAt: string): Activity {
  return { id, type: "call", description: id, occurredOn, createdAt };
}

function task(id: string, completedOn: string | null, createdAt: string): Task {
  return { id, title: id, dueDate: "2026-12-01", completedOn, createdAt };
}

it("mixes activities and completed tasks, latest first", () => {
  const history = buildHistory(
    [
      activity("last year", "2025-12-31", "2026-12-23T12:00:00+00:00"),
      activity("early", "2026-12-22", "2026-12-22T08:00:00+00:00"),
      activity("late", "2026-12-22", "2026-12-22T08:00:00.5+00:00"),
    ],
    [
      task("pending", null, "2026-12-23T12:00:00+00:00"),
      task("done", "2026-12-23", "2026-12-01T08:00:00+00:00"),
    ],
  );
  expect(history.map((entry) => (entry.kind === "task" ? entry.task.id : entry.activity.id))).toEqual([
    "done",
    "late",
    "early",
    "last year",
  ]);
});
