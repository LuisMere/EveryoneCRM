import type { FieldErrors } from "../../lib/action-result";
import { isDate } from "../../lib/dates";
import { isActivityType, type ActivityField, type ActivityInput } from "./types";

type ValidationResult =
  | { ok: true; data: ActivityInput }
  | { ok: false; fieldErrors: FieldErrors<ActivityField> };

/** Accepts unknown because Server Actions can receive any payload. */
export function validateActivityInput(input: unknown, today: string): ValidationResult {
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const description = typeof raw.description === "string" ? raw.description.trim() : "";
  const { type, occurredOn } = raw;

  const fieldErrors: FieldErrors<ActivityField> = {};
  if (!isActivityType(type)) fieldErrors.type = "Elige un tipo de actividad.";
  if (!description) fieldErrors.description = "Escribe qué pasó.";
  if (!isDate(occurredOn)) fieldErrors.occurredOn = "Elige una fecha válida.";
  else if (occurredOn > today) {
    fieldErrors.occurredOn = "Esa fecha aún no ha llegado. Si es algo por hacer, crea una tarea.";
  }

  // Repeats the checks so TypeScript knows the final types.
  if (Object.keys(fieldErrors).length > 0 || !isActivityType(type) || !isDate(occurredOn)) {
    return { ok: false, fieldErrors };
  }
  return { ok: true, data: { type, description, occurredOn } };
}
