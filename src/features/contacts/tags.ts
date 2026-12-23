import { normalizeText } from "./search";

export type Tag = { id: string; name: string };

const MAX_LENGTH = 30;

/** Two names with the same key are the same tag. Same rule as the text_key SQL function. */
export const tagKey = normalizeText;

/** Accepts unknown because Server Actions can receive any payload. */
export function validateTagName(value: unknown): { ok: true; name: string } | { ok: false; error: string } {
  const name = typeof value === "string" ? value.trim() : "";
  if (!name) return { ok: false, error: "Escribe el nombre de la etiqueta." };
  // Counts characters as the database does.
  if ([...name].length > MAX_LENGTH) {
    return { ok: false, error: `Usa ${MAX_LENGTH} letras o menos en cada etiqueta.` };
  }
  return { ok: true, name };
}

/** Adds a name, or keeps the list as it is when the tag is already there. */
export function addTag(names: string[], name: string): string[] {
  return names.some((other) => tagKey(other) === tagKey(name)) ? names : [...names, name];
}

/** Names without repeats, or the first error. */
export function validateTags(value: unknown): { ok: true; names: string[] } | { ok: false; error: string } {
  if (value === undefined || value === null) return { ok: true, names: [] };
  if (!Array.isArray(value)) return { ok: false, error: "Revisa las etiquetas." };

  let names: string[] = [];
  for (const item of value) {
    const result = validateTagName(item);
    if (!result.ok) return result;
    names = addTag(names, result.name);
  }
  return { ok: true, names };
}
