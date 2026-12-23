import { validateTags } from "./tags";
import type { ContactFieldErrors, ContactInput } from "./types";

type ValidationResult =
  | { ok: true; data: ContactInput }
  | { ok: false; fieldErrors: ContactFieldErrors };

function toText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Accepts unknown because Server Actions can receive any payload. */
export function validateContactInput(input: unknown): ValidationResult {
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const name = toText(raw.name);

  const tags = validateTags(raw.tags);

  const fieldErrors: ContactFieldErrors = {};
  if (!name) fieldErrors.name = "Escribe el nombre del contacto.";
  if (!tags.ok) fieldErrors.tags = tags.error;
  // Repeats the checks so TypeScript knows the final types.
  if (!name || !tags.ok) return { ok: false, fieldErrors };

  return {
    ok: true,
    data: {
      name,
      company: toText(raw.company) || null,
      email: toText(raw.email) || null,
      phone: toText(raw.phone) || null,
      notes: toText(raw.notes) || null,
      tags: tags.names,
    },
  };
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}
