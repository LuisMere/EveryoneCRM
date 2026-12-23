import type { FieldErrors } from "../../lib/action-result";
import { isDate } from "../../lib/dates";
import type { TaskField, TaskInput } from "./types";

type ValidationResult =
  | { ok: true; data: TaskInput }
  | { ok: false; fieldErrors: FieldErrors<TaskField> };

/** Accepts unknown because Server Actions can receive any payload. */
export function validateTaskInput(input: unknown): ValidationResult {
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  const { dueDate } = raw;

  const fieldErrors: FieldErrors<TaskField> = {};
  if (!title) fieldErrors.title = "Escribe qué hay que hacer.";
  if (!isDate(dueDate)) fieldErrors.dueDate = "Elige una fecha válida.";

  // Repeats the checks so TypeScript knows the final types.
  if (!title || !isDate(dueDate)) return { ok: false, fieldErrors };
  return { ok: true, data: { title, dueDate } };
}
