"use client";

import { useSortable } from "@dnd-kit/sortable";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { Avatar } from "../../contacts/components/avatar";
import { formatAmount } from "../amount";
import type { DealStage } from "../stages";
import type { Deal } from "../types";
import { CloseDate } from "./close-date";

export function moveButtonId(dealId: string): string {
  return `move-${dealId}`;
}

const stubButton =
  "min-h-11 rounded-full transition-colors duration-150 hover:bg-surface focus-visible:-outline-offset-2 pointer-fine:min-h-8";

function stubClass(stage: DealStage): string {
  if (stage === "won") return "bg-pink-tint text-pink-tint-ink";
  if (stage === "lost") return "bg-line text-ink";
  return "bg-tint text-tint-ink";
}

/** A ticket: who and what above the perforation, and the amount on the stub. */
function Ticket({ deal, handle, actions }: { deal: Deal; handle?: ReactNode; actions?: ReactNode }) {
  const { title, contact, amount, stage, expectedCloseOn } = deal;
  return (
    <>
      <div className="ticket-top relative rounded-t-card bg-surface px-2.5 pt-2.5 pb-2">
        <div className="flex items-start gap-2">
          <Avatar person={contact} className="size-10 text-sm" />
          <div className="min-w-0 flex-1">
            <h3 className="text-sm leading-snug font-semibold wrap-anywhere">{title}</h3>
            <p className="text-xs wrap-anywhere">
              <Link
                href={`/contacts/${contact.id}`}
                // Otherwise the browser drags the link instead of the card.
                draggable={false}
                className="-my-0.5 inline-block py-1 underline-offset-4 hover:underline"
              >
                {contact.name}
              </Link>
            </p>
          </div>
        </div>
        {contact.company && <p className="mt-1 text-xs text-ink-muted wrap-anywhere">{contact.company}</p>}
        {expectedCloseOn && <CloseDate stage={stage} date={expectedCloseOn} small />}
        {handle}
      </div>
      <div
        className={`ticket-stub flex min-h-9 items-center justify-between gap-1 rounded-b-card py-0.5 pr-1.5 pl-3 ${stubClass(stage)}`}
      >
        {amount === null ? (
          <p className="text-xs">Sin monto</p>
        ) : (
          <p className="font-bold tracking-tight tabular-nums">{formatAmount(amount)}</p>
        )}
        {actions}
      </div>
    </>
  );
}

/** The copy that follows the pointer while dragging. */
export function DealCardPreview({ deal }: { deal: Deal }) {
  return (
    // dnd-kit measures the outer element. If it were tilted, the arrow keys would pick a wrong place.
    <div className="cursor-grabbing">
      <div className="rotate-2 drop-shadow-2xl">
        <Ticket deal={deal} />
      </div>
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
      className={`group @container drop-shadow-md transition-[filter] duration-150 hover:drop-shadow-lg md:cursor-grab ${isDragging ? "opacity-40" : ""}`}
    >
      <Ticket
        deal={deal}
        handle={
          canDrag && (
            <button
              type="button"
              ref={setActivatorNodeRef}
              {...attributes}
              aria-label={`Arrastrar ${deal.title}`}
              className="absolute top-1.5 right-1.5 hidden size-7 cursor-grab place-items-center rounded-lg bg-canvas text-ink-muted opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:-outline-offset-2 md:grid"
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
                {[4, 8, 12].flatMap((y) =>
                  [5.5, 10.5].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" />),
                )}
              </svg>
            </button>
          )
        }
        actions={
          <div className="flex shrink-0 items-center">
            {/* A narrow column only has room for the icon. */}
            <button
              type="button"
              id={moveButtonId(deal.id)}
              onClick={onMove}
              aria-label={`Mover a… otra etapa: ${deal.title}`}
              title="Mover a…"
              className={`${stubButton} grid min-w-11 place-items-center px-2 text-sm font-semibold whitespace-nowrap pointer-fine:min-w-8`}
            >
              <span className="hidden @2xs:inline">Mover a…</span>
              <Icon name="move" className="size-4.5 @2xs:hidden" />
            </button>
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Editar ${deal.title}`}
              title="Editar"
              className={`${stubButton} grid min-w-11 place-items-center pointer-fine:min-w-8`}
            >
              <Icon name="pencil" className="size-4" />
            </button>
          </div>
        }
      />
    </li>
  );
}
