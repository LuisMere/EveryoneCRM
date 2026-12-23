"use client";

import {
  closestCenter,
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useReducedMotion } from "motion/react";
import { useState } from "react";
import { dealsInStage, locateDeal, moveDeal } from "../board";
import { isDealStage, stageLabel, stages, type DealStage } from "../stages";
import type { Deal, DealMove } from "../types";
import { DealCardPreview } from "./deal-card";
import { StageColumn } from "./stage-column";
import { useIsDesktop } from "./use-is-desktop";

type BoardColumnsProps = {
  deals: Deal[];
  mobileStage: DealStage;
  onMoved: (move: DealMove) => void;
  onEdit: (deal: Deal) => void;
  onMove: (deal: Deal) => void;
};

/** Finds the stage under the pointer and, inside it, the closest card. Outside every stage: nothing. */
const detectCollision: CollisionDetection = (args) => {
  if (!args.pointerCoordinates) return closestCorners(args);

  const column = pointerWithin(args).find(({ id }) => isDealStage(id));
  if (!column) return [];

  const columnRect = args.droppableRects.get(column.id);
  const cards = args.droppableContainers.filter(({ id }) => {
    const rect = args.droppableRects.get(id);
    return !isDealStage(id) && rect && columnRect && rect.left >= columnRect.left && rect.right <= columnRect.right;
  });
  const closestCard = closestCenter({ ...args, droppableContainers: cards });
  return closestCard.length > 0 ? closestCard : [column];
};

export function BoardColumns({ deals, mobileStage, onMoved, onEdit, onMove }: BoardColumnsProps) {
  const isDesktop = useIsDesktop();
  const reducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string | null>(null);
  // While dragging, the board with the card already in the stage under the pointer.
  const [draft, setDraft] = useState<Deal[] | null>(null);

  const shown = draft ?? deals;
  const active = shown.find(({ id }) => id === activeId);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function reset() {
    setActiveId(null);
    setDraft(null);
  }

  /** Where the card would land if it were dropped now. */
  function targetOf(id: string, overId: string): { stage: DealStage; index: number } | null {
    const current = locateDeal(shown, id);
    if (isDealStage(overId)) {
      if (current?.stage === overId) return current;
      return { stage: overId, index: dealsInStage(shown, overId).length };
    }
    return locateDeal(shown, overId);
  }

  function handleDragOver({ active: dragged, over }: DragOverEvent) {
    if (!over) return;
    const id = String(dragged.id);
    const current = locateDeal(shown, id);
    const target = targetOf(id, String(over.id));
    // Inside the same stage, the sortable list already shows the new order.
    if (!current || !target || current.stage === target.stage) return;

    const rect = dragged.rect.current.translated;
    const isBelow =
      !isDealStage(over.id) &&
      rect !== null &&
      rect.top + rect.height / 2 > over.rect.top + over.rect.height / 2;
    setDraft(moveDeal(shown, { id, stage: target.stage, index: target.index + (isBelow ? 1 : 0) }));
  }

  function handleDragEnd({ active: dragged, over }: DragEndEvent) {
    const id = String(dragged.id);
    const target = over && targetOf(id, String(over.id));
    const original = locateDeal(deals, id);
    if (target && original && (target.stage !== original.stage || target.index !== original.index)) {
      onMoved({ id, ...target });
    }
    reset();
  }

  const titleOf = (id: string | number) => shown.find((deal) => deal.id === id)?.title ?? "";

  function describeTarget(id: string | number, overId: string | number): string {
    const target = targetOf(String(id), String(overId));
    if (!target) return "";
    return `${stageLabel(target.stage)}, posición ${target.index + 1}`;
  }

  return (
    <DndContext
      id="board"
      sensors={sensors}
      collisionDetection={detectCollision}
      onDragStart={({ active: dragged }) => setActiveId(String(dragged.id))}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={reset}
      accessibility={{
        screenReaderInstructions: {
          draggable:
            "Pulsa espacio para tomar la tarjeta, muévela con las flechas y pulsa espacio para soltarla. Escape cancela.",
        },
        announcements: {
          onDragStart: ({ active: a }) => `Tomaste ${titleOf(a.id)}.`,
          onDragOver: ({ active: a, over }) =>
            over ? `${titleOf(a.id)}: ${describeTarget(a.id, over.id)}.` : "Fuera de las etapas.",
          onDragEnd: ({ active: a, over }) =>
            over
              ? `Soltaste ${titleOf(a.id)} en ${describeTarget(a.id, over.id)}.`
              : `${titleOf(a.id)} volvió a su lugar.`,
          onDragCancel: ({ active: a }) => `Cancelado. ${titleOf(a.id)} volvió a su lugar.`,
        },
      }}
    >
      {/* relative: keeps the hidden screen reader texts from widening the page. */}
      <div className="mt-10 md:relative md:mt-4 md:overflow-x-auto md:pt-9 md:pb-4">
        <div className="md:grid md:grid-cols-[repeat(6,minmax(10.75rem,1fr))] md:gap-2">
          {stages.map(({ id, label }) => (
            <StageColumn
              key={id}
              stage={id}
              label={label}
              deals={dealsInStage(shown, id)}
              visibleOnMobile={id === mobileStage}
              canDrag={isDesktop}
              onEdit={onEdit}
              onMove={onMove}
            />
          ))}
        </div>
      </div>
      <DragOverlay dropAnimation={reducedMotion ? null : { duration: 200, easing: "ease-out" }}>
        {active && <DealCardPreview deal={active} />}
      </DragOverlay>
    </DndContext>
  );
}
