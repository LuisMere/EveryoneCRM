import { stages, type DealStage } from "./stages";
import type { Deal, DealMove } from "./types";

export function dealsInStage(deals: Deal[], stage: DealStage): Deal[] {
  return deals.filter((deal) => deal.stage === stage);
}

export function locateDeal(deals: Deal[], id: string): { stage: DealStage; index: number } | null {
  const deal = deals.find((item) => item.id === id);
  if (!deal) return null;
  return { stage: deal.stage, index: dealsInStage(deals, deal.stage).indexOf(deal) };
}

/** `index` is the final place of the deal in its new stage, as in the move_deal SQL function. */
export function moveDeal(deals: Deal[], { id, stage, index }: DealMove): Deal[] {
  const deal = deals.find((item) => item.id === id);
  if (!deal) return deals;

  const others = deals.filter((item) => item.id !== id);
  return stages.flatMap((item) => {
    const column = dealsInStage(others, item.id);
    return item.id === stage ? column.toSpliced(Math.max(index, 0), 0, { ...deal, stage }) : column;
  });
}
