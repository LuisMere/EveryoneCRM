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

/** The stage that says most about a contact: the furthest open one, or else how it ended. */
export function leadStage(present: DealStage[]): DealStage | null {
  const order: DealStage[] = ["negotiation", "proposal", "contacted", "new", "won", "lost"];
  return order.find((stage) => present.includes(stage)) ?? null;
}

/** The color of a stage on badges and cards. It gets deeper as the sale moves forward. */
export const stageFill: Record<DealStage, string> = {
  new: "bg-linear-145 from-[#e0e7ff] to-[#a5b4fc] text-[#312e81]",
  contacted: "bg-linear-145 from-[#a5b4fc] to-[#818cf8] text-[#1e1b4b]",
  proposal: "bg-panel text-white",
  negotiation: "bg-linear-145 from-[#5b21b6] to-[#312e81] text-white",
  won: "bg-pink-panel text-pink-ink",
  lost: "bg-ink-muted text-surface",
};
