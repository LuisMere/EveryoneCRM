import type { DealStage } from "./stages";

export function isOpen(stage: DealStage): boolean {
  return stage !== "won" && stage !== "lost";
}

/** The expected close date has passed and the deal is still open. */
export function isCloseOverdue(stage: DealStage, expectedCloseOn: string, today: string): boolean {
  return isOpen(stage) && expectedCloseOn < today;
}
