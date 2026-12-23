import type { Contact } from "./types";

export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

export function filterContacts(contacts: Contact[], query: string): Contact[] {
  const needle = normalizeText(query);
  if (!needle) return contacts;

  return contacts.filter((contact) =>
    [contact.name, contact.company].some((field) => field && normalizeText(field).includes(needle)),
  );
}
