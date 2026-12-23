import { stageLabel, type DealStage } from "../stages";

export function StagePill({ stage, small = false }: { stage: DealStage; small?: boolean }) {
  const color =
    stage === "won"
      ? "bg-pink-tint text-pink-tint-ink"
      : stage === "lost"
        ? "bg-well text-ink-muted"
        : "bg-tint text-tint-ink";
  return (
    <span
      className={`rounded-full font-medium ${small ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm"} ${color}`}
    >
      {stageLabel(stage)}
    </span>
  );
}
