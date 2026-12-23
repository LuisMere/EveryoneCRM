import { describe, expect, it } from "vitest";
import { completeTask, dueLabel, pendingTasks } from "./pending";
import type { Task } from "./types";
import { validateTaskInput } from "./validation";

function task(id: string, dueDate: string, changes: Partial<Task> = {}): Task {
  return { id, title: id, dueDate, completedOn: null, createdAt: "2026-12-01T10:00:00+00:00", ...changes };
}

describe("validateTaskInput", () => {
  it("trims the title and accepts past dates", () => {
    expect(validateTaskInput({ title: " Llamar ", dueDate: "2020-01-01" })).toEqual({
      ok: true,
      data: { title: "Llamar", dueDate: "2020-01-01" },
    });
  });

  it("reports a missing title and an impossible date", () => {
    const result = validateTaskInput({ title: " ", dueDate: "2026-02-30" });
    expect(result.ok || Object.keys(result.fieldErrors)).toEqual(["title", "dueDate"]);
    expect(validateTaskInput(undefined).ok).toBe(false);
  });
});

describe("pendingTasks", () => {
  it("puts the most overdue first and leaves completed ones out", () => {
    const tasks = [
      task("later", "2027-01-02"),
      task("done", "2026-01-01", { completedOn: "2026-01-01" }),
      task("second", "2026-12-20", { createdAt: "2026-12-02T10:00:00+00:00" }),
      task("first", "2026-12-20"),
    ];
    expect(pendingTasks(tasks).map(({ id }) => id)).toEqual(["first", "second", "later"]);
  });
});

describe("completeTask", () => {
  it("changes only that task and keeps its due date", () => {
    const tasks = [task("a", "2026-12-20"), task("b", "2026-12-21")];
    const done = completeTask(tasks, { id: "a", completedOn: "2026-12-23" });
    expect(done[0]).toMatchObject({ completedOn: "2026-12-23", dueDate: "2026-12-20" });
    expect(completeTask(done, { id: "a", completedOn: null })).toEqual(tasks);
  });
});

describe("dueLabel", () => {
  it("names overdue, today and tomorrow, also across years", () => {
    expect(dueLabel("2026-12-30", "2026-12-31")).toBe("Atrasada");
    expect(dueLabel("2026-12-31", "2026-12-31")).toBe("Hoy");
    expect(dueLabel("2027-01-01", "2026-12-31")).toBe("Mañana");
    expect(dueLabel("2027-01-02", "2026-12-31")).toBeNull();
  });
});
