"use client";

import { formatDate } from "@/lib/dates";
import { useToday } from "@/lib/use-today";
import { isCloseOverdue, isOpen } from "../closing";
import type { DealStage } from "../stages";

type Props = { stage: DealStage; date: string; small?: boolean };

/** The expected close date of a deal, with a warning when it has passed. */
export function CloseDate({ stage, date, small = false }: Props) {
  const today = useToday();
  const overdue = today !== null && isCloseOverdue(stage, date, today);

  return (
    <p className={`flex flex-wrap items-center gap-y-1 text-ink-muted ${small ? "mt-0.5 gap-x-1 text-xs" : "mt-1.5 gap-x-2 text-sm"}`}>
      {overdue ? (
        <span className={`rounded-full bg-pink-tint py-0.5 font-medium whitespace-nowrap text-pink-tint-ink ${small ? "px-1.5" : "px-2.5"}`}>
          Cierre vencido
        </span>
      ) : isOpen(stage) ? (
        "Cierre:"
      ) : (
        // It is not the day the sale was really closed.
        "Cierre estimado:"
      )}
      <time dateTime={date}>{formatDate(date)}</time>
    </p>
  );
}
