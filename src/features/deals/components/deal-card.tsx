"use client";

import { useSortable } from "@dnd-kit/sortable";
import Link from "next/link";
import type { ReactNode } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { formatAmount } from "../amount";
import type { Deal } from "../types";

export function moveButtonId(dealId: string): string {
  return `move-${dealId}`;
}

function CardBody({ deal, handle }: { deal: Deal; handle?: ReactNode }) {
  return (
    <>
      <div className="flex items-start gap-1">
        <h3 className="min-w-0 flex-1 font-semibold wrap-anywhere">{deal.title}</h3>
        {handle}
      </div>
      <p className="mt-0.5 text-sm wrap-anywhere">
        <Link
          href={`/contacts/${deal.contact.id}`}
          // Otherwise the browser drags the link instead of the card.
          draggable={false}
          className="inline-block py-0.5 underline-offset-4 hover:underline"
        >
          {deal.contact.name}
        </Link>
      </p>
      {deal.contact.company && (
        <p className="text-sm text-ink-muted wrap-anywhere">{deal.contact.company}</p>
      )}
      {deal.amount !== null && (
        <p className="mt-2 text-lg font-bold tracking-tight tabular-nums">{formatAmount(deal.amount)}</p>
      )}
    </>
  );
}

/** The copy that follows the pointer while dragging. */
export function DealCardPreview({ deal }: { deal: Deal }) {
  return (
    <div className="cursor-grabbing rounded-card border-2 border-brand bg-surface p-3.5 shadow-2xl">
      <CardBody deal={deal} />
    </div>
  );
}

type DealCardProps = { deal: Deal; canDrag: boolean; onEdit: () => void; onMove: () => void };

export function DealCard({ deal, canDrag, onEdit, onMove }: DealCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: deal.id,
    disabled: !canDrag,
    attributes: { roleDescription: "tarjeta que se puede mover" },
  });

  return (
    <li
      ref={setNodeRef}
      // The mouse can drag from anywhere on the card; the keyboard only from the handle.
      {...listeners}
      style={{
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
        transition,
      }}
      className={`rounded-card bg-surface p-3 shadow-card transition-shadow duration-150 hover:shadow-lg md:cursor-grab ${isDragging ? "opacity-40" : ""}`}
    >
      <CardBody
        deal={deal}
        handle={
          canDrag && (
            <button
              type="button"
              ref={setActivatorNodeRef}
              {...attributes}
              aria-label={`Arrastrar ${deal.title}`}
              className="-mt-1.5 -mr-2 hidden size-9 shrink-0 cursor-grab place-items-center rounded-lg text-ink-muted hover:bg-canvas md:grid"
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
                {[4, 8, 12].flatMap((y) =>
                  [5.5, 10.5].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" />),
                )}
              </svg>
            </button>
          )
        }
      />
      <div className="mt-3 flex items-center justify-between gap-0.5">
        <button
          type="button"
          id={moveButtonId(deal.id)}
          onClick={onMove}
          aria-label={`Mover a… otra etapa: ${deal.title}`}
          className="min-h-11 rounded-full bg-tint px-2.5 text-sm font-semibold whitespace-nowrap text-tint-ink transition-[filter] duration-150 hover:brightness-95"
        >
          Mover a…
        </button>
        <IconButton icon="pencil" label={`Editar ${deal.title}`} onClick={onEdit} />
      </div>
    </li>
  );
}
