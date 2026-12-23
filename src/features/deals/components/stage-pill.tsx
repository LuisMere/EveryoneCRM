import { stageLabel, type DealStage } from "../stages";

export function StagePill({ stage }: { stage: DealStage }) {
  const color =
    stage === "won"
      ? "bg-pink-tint text-pink-tint-ink"
      : stage === "lost"
        ? "bg-well text-ink-muted"
        : "bg-tint text-tint-ink";
  return (
    <span className={`rounded-full px-3 py-1 text-sm font-medium ${color}`}>{stageLabel(stage)}</span>
  );
}
