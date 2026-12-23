import type { ContactDetails } from "./types";

/** Notes are never chosen: both are kept. */
export const choosableFields = ["name", "company", "phone", "email"] as const;

export type ChoosableField = (typeof choosableFields)[number];

/** Fields where both contacts have a value and it is not the same. */
export function conflictingFields(first: ContactDetails, second: ContactDetails): ChoosableField[] {
  return choosableFields.filter(
    (field) => first[field] && second[field] && first[field] !== second[field],
  );
}

/** `fromSecond` has the conflicting fields where the user prefers the second contact. */
export function mergeDetails(
  first: ContactDetails,
  second: ContactDetails,
  fromSecond: ChoosableField[],
): ContactDetails {
  const pick = (field: ChoosableField) =>
    fromSecond.includes(field) ? (second[field] ?? first[field]) : (first[field] ?? second[field]);
  const notes = new Set([first.notes, second.notes].filter((text) => text !== null));

  return {
    name: pick("name") ?? first.name,
    company: pick("company"),
    phone: pick("phone"),
    email: pick("email"),
    notes: [...notes].join("\n\n") || null,
  };
}
