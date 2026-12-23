import type { DealStage } from "../deals/stages";
import type { Task } from "../tasks/types";

export type AgendaContact = { id: string; name: string; phone: string | null; email: string | null };

export type AgendaTask = Task & { contact: AgendaContact };

/** An open deal with an expected close date. */
export type AgendaDeal = {
  id: string;
  title: string;
  amount: number | null;
  stage: DealStage;
  expectedCloseOn: string;
  contact: AgendaContact;
};
