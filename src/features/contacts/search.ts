import type { DealStage } from "../deals/stages";
import type { Contact } from "./types";

/** Text without case or accents. Same rule as the text_key SQL function. */
export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export type ContactFilters = {
  query: string;
  /** The contact must have all of them. */
  tagIds: string[];
  /** The contact must have a deal in this stage. */
  stage: DealStage | null;
};

export const noFilters: ContactFilters = { query: "", tagIds: [], stage: null };

export function filterContacts(contacts: Contact[], { query, tagIds, stage }: ContactFilters): Contact[] {
  const needle = normalizeText(query);

  return contacts.filter(
    (contact) =>
      (!needle ||
        [contact.name, contact.company].some((field) => field && normalizeText(field).includes(needle))) &&
      tagIds.every((id) => contact.tags.some((tag) => tag.id === id)) &&
      (stage === null || contact.stages.includes(stage)),
  );
}
