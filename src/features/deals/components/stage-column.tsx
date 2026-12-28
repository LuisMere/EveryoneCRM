"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Icon } from "@/components/ui/icon";
import { stagger } from "@/components/ui/stagger";
import { formatAmount, sumAmounts } from "../amount";
import { stageFill, stages, type DealStage } from "../stages";
import type { Deal } from "../types";
import { DealCard } from "./deal-card";

type StageColumnProps = {
  stage: DealStage;
  label: string;
  deals: Deal[];
  /** On small screens only one stage is visible. */
  visibleOnMobile: boolean;
  canDrag: boolean;
  onEdit: (deal: Deal) => void;
  onMove: (deal: Deal) => void;
};

export function StageColumn({
  stage,
  label,
  deals,
  visibleOnMobile,
  canDrag,
  onEdit,
  onMove,
}: StageColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const headingId = `stage-${stage}`;

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      // The column enters, not its cards: those are drawn again each time they change stage.
      style={stagger(stages.findIndex(({ id }) => id === stage))}
      className={`animate-rise relative min-w-0 flex-col rounded-[22px] p-2 pt-9 transition-colors duration-150 md:flex md:min-h-80 md:p-1.5 md:pt-9 ${visibleOnMobile ? "flex" : "hidden"} ${isOver ? "bg-line" : "bg-well"}`}
    >
      <div className="px-2 pb-3 text-center">
        <span
          className={`absolute -top-6 left-1/2 grid size-13 -translate-x-1/2 place-items-center rounded-[18px] shadow-card ${stageFill[stage]}`}
        >
          <Icon name={stage} className="size-6" />
        </span>
        <h2 id={headingId} className="text-lg font-semibold">
          {label}
          <span className="absolute -top-8 left-1/2 ml-3.5 grid h-6 min-w-6 place-items-center rounded-full border border-line bg-surface px-1.5 text-xs font-bold tabular-nums">
            {deals.length}
          </span>
          <span className="sr-only"> {deals.length === 1 ? "oportunidad" : "oportunidades"}</span>
        </h2>
        <p className="text-sm text-ink-muted tabular-nums">{formatAmount(sumAmounts(deals))}</p>
      </div>

      <SortableContext items={deals.map(({ id }) => id)} strategy={verticalListSortingStrategy}>
        {deals.length === 0 ? (
          <p className="mx-1 mb-2 rounded-card border border-dashed border-field-line px-3 py-6 text-center text-sm text-ink-muted">
            Sin oportunidades
          </p>
        ) : (
          <ul className="space-y-2">
            {deals.map((deal) => (
              <DealCard
                key={deal.id}
                deal={deal}
                canDrag={canDrag}
                onEdit={() => onEdit(deal)}
                onMove={() => onMove(deal)}
              />
            ))}
          </ul>
        )}
      </SortableContext>
    </section>
  );
}
