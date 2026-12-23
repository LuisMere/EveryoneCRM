import type { Activity } from "../activities/types";
import type { DealStage } from "../deals/stages";
import type { Task } from "../tasks/types";

export type ContactInput = {
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  notes: string | null;
};

export type SavedContact = ContactInput & { id: string };

export type Contact = SavedContact & {
  /** Stages where the contact has deals, in board order. */
  stages: DealStage[];
};

export type ContactDetail = SavedContact & {
  deals: { id: string; title: string; amount: number | null; stage: DealStage }[];
  activities: Activity[];
  tasks: Task[];
};

export type ContactFieldErrors = Partial<Record<keyof ContactInput, string>>;

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: ContactFieldErrors };
