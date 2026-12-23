import type { ActionResult } from "@/lib/action-result";

export type TaskInput = { title: string; dueDate: string };

export type Task = TaskInput & {
  id: string;
  /** The day it was completed, or null while it is pending. */
  completedOn: string | null;
  createdAt: string;
};

export type TaskField = keyof TaskInput;

export type TaskResult = ActionResult<TaskField>;

export type TaskCompletion = { id: string; completedOn: string | null };
