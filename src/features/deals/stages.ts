export const stages = [
  { id: "new", label: "Nueva" },
  { id: "contacted", label: "Contactada" },
  { id: "proposal", label: "Propuesta" },
  { id: "negotiation", label: "Negociación" },
  { id: "won", label: "Ganada" },
  { id: "lost", label: "Perdida" },
] as const;

export type DealStage = (typeof stages)[number]["id"];

export function isDealStage(value: unknown): value is DealStage {
  return stages.some(({ id }) => id === value);
}

export function stageLabel(stage: DealStage): string {
  return stages.find(({ id }) => id === stage)!.label;
}
