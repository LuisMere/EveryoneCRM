import type { DealStage } from "./stages";

export type DealContact = { id: string; name: string; company: string | null; email: string | null };

export type Deal = {
  id: string;
  title: string;
  amount: number | null;
  stage: DealStage;
  /** The day the seller expects to close the sale. */
  expectedCloseOn: string | null;
  contact: DealContact;
};

export type DealInput = {
  title: string;
  contactId: string;
  amount: number | null;
  stage: DealStage;
  expectedCloseOn: string | null;
};

export type DealFieldErrors = Partial<Record<keyof DealInput, string>>;

export type DealMove = { id: string; stage: DealStage; index: number };

export type DealFailure = { ok: false; error: string; fieldErrors?: DealFieldErrors };

export type DealResult = { ok: true } | DealFailure;
