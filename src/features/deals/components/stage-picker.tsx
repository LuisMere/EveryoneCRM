import { dealsInStage } from "../board";
import { stages, type DealStage } from "../stages";
import type { Deal } from "../types";

type StagePickerProps = { deals: Deal[]; value: DealStage; onChange: (stage: DealStage) => void };

/** Small screens only: chooses which stage is visible. */
export function StagePicker({ deals, value, onChange }: StagePickerProps) {
  return (
    <div role="group" aria-label="Etapa visible" className="mb-4 grid grid-cols-3 gap-2 md:hidden">
      {stages.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === value}
          onClick={() => onChange(id)}
          className="min-h-14 rounded-xl border border-field-line bg-surface px-1 text-sm font-medium transition-colors duration-150 aria-pressed:border-action aria-pressed:bg-action aria-pressed:text-white"
        >
          <span className="block">{label}</span>
          <span className="block font-semibold tabular-nums">{dealsInStage(deals, id).length}</span>
        </button>
      ))}
    </div>
  );
}
