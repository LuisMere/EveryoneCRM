import { dealsInStage } from "../board";
import { stages, type DealStage } from "../stages";
import type { Deal } from "../types";

type StagePickerProps = { deals: Deal[]; value: DealStage; onChange: (stage: DealStage) => void };

/** Small screens only: chooses which stage is visible. It sits inside the summary panel. */
export function StagePicker({ deals, value, onChange }: StagePickerProps) {
  return (
    <div role="group" aria-label="Etapa visible" className="mt-3 grid grid-cols-3 gap-1.5 md:hidden">
      {stages.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === value}
          onClick={() => onChange(id)}
          className="min-h-14 rounded-2xl bg-white/10 px-1 text-sm font-medium transition-colors duration-150 aria-pressed:bg-white aria-pressed:text-[#3730a3]"
        >
          <span className="block text-base font-bold tabular-nums">{dealsInStage(deals, id).length}</span>
          <span className="block">{label}</span>
        </button>
      ))}
    </div>
  );
}
