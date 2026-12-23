"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { formatAmount, sumAmounts } from "../amount";
import type { DealStage } from "../stages";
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
      className={`min-w-0 flex-col rounded-[20px] p-2 transition-colors duration-150 md:flex md:min-h-96 ${visibleOnMobile ? "flex" : "hidden"} ${isOver ? "bg-line" : "bg-well"}`}
    >
      <div className="px-2 pt-2 pb-3">
        <h2 id={headingId} className="flex items-baseline justify-between gap-2 font-semibold">
          {label}
          <span className="font-medium text-ink-muted tabular-nums">
            {deals.length}
            <span className="sr-only"> {deals.length === 1 ? "oportunidad" : "oportunidades"}</span>
          </span>
        </h2>
        <p className="text-sm text-ink-muted tabular-nums">{formatAmount(sumAmounts(deals))}</p>
      </div>

      <SortableContext items={deals.map(({ id }) => id)} strategy={verticalListSortingStrategy}>
        {deals.length === 0 ? (
          <p className="px-2 pb-4 text-sm text-ink-muted">Sin oportunidades en esta etapa.</p>
        ) : (
          <ul className="space-y-2.5">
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
