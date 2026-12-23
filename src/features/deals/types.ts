import type { DealStage } from "./stages";

export type DealContact = { id: string; name: string; company: string | null };

export type Deal = {
  id: string;
  title: string;
  amount: number | null;
  stage: DealStage;
  contact: DealContact;
};

export type DealInput = {
  title: string;
  contactId: string;
  amount: number | null;
  stage: DealStage;
};

export type DealFieldErrors = Partial<Record<keyof DealInput, string>>;

export type DealMove = { id: string; stage: DealStage; index: number };

export type DealFailure = { ok: false; error: string; fieldErrors?: DealFieldErrors };

export type DealResult = { ok: true } | DealFailure;
