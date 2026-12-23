import type { Activity } from "../activities/types";
import type { DealStage } from "../deals/stages";
import type { Task } from "../tasks/types";
import type { DuplicateMatch } from "./duplicates";
import type { Tag } from "./tags";

export type ContactDetails = {
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  notes: string | null;
};

/** `tags` has names, because some may not exist yet. */
export type ContactInput = ContactDetails & { tags: string[] };

export type SavedContact = ContactDetails & { id: string; tags: Tag[] };

export type Contact = SavedContact & {
  /** Stages where the contact has deals, in board order. */
  stages: DealStage[];
};

export type ContactDetail = SavedContact & {
  deals: { id: string; title: string; amount: number | null; stage: DealStage; expectedCloseOn: string | null }[];
  activities: Activity[];
  tasks: Task[];
};

/** A contact that looks like another one, with what it would bring when joining them. */
export type DuplicateContact = SavedContact & {
  counts: { deals: number; tasks: number; activities: number };
};

export type ContactFieldErrors = Partial<Record<keyof ContactInput, string>>;

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: ContactFieldErrors; duplicates?: DuplicateMatch[] };
