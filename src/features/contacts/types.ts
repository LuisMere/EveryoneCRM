import type { DealStage } from "../deals/stages";

export type ContactInput = {
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  notes: string | null;
};

export type Contact = ContactInput & {
  id: string;
  /** Stages where the contact has deals, in board order. */
  stages: DealStage[];
};

export type ContactFieldErrors = Partial<Record<keyof ContactInput, string>>;

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: ContactFieldErrors };
