import { IconButton } from "@/components/ui/icon-button";
import { formatLongDay, weekdayNames } from "@/lib/dates";
import { countItems, weekOf, type DayItems } from "../calendar";
import type { AgendaTask } from "../types";
import { DayItemList } from "./day-items";

type Props = {
  day: string;
  today: string;
  itemsOn: (day: string) => DayItems;
  onComplete: (task: AgendaTask) => void;
  onEdit: (task: AgendaTask) => void;
  /** Omit it when there are no contacts yet. */
  onCreate?: (day: string) => void;
};

/** Seven columns on very large screens. On the others, one day below another. */
export function WeekList({ day, today, itemsOn, onComplete, onEdit, onCreate }: Props) {
  return (
    <ol className="grid gap-2 xl:grid-cols-7">
      {weekOf(day).map((date, index) => {
        const items = itemsOn(date);
        const isToday = date === today;
        const isEmpty = items.tasks.length + items.deals.length === 0;
        return (
          <li
            key={date}
            aria-current={isToday ? "date" : undefined}
            className={`min-w-0 rounded-[22px] bg-well p-2 xl:min-h-80 ${isToday ? "ring-2 ring-brand" : ""}`}
          >
            <div className="flex items-center justify-between gap-1 pb-2 pl-1.5">
              <h2 className="font-semibold">
                <span aria-hidden="true" className="flex items-center gap-2 xl:gap-1.5">
                  <span
                    className={`grid h-8 min-w-8 place-items-center rounded-full tabular-nums ${isToday ? "bg-action text-white" : "bg-surface"}`}
                  >
                    {Number(date.slice(8))}
                  </span>
                  <span className="xl:hidden">{weekdayNames[index]}</span>
                  <span className="hidden xl:inline">{weekdayNames[index].slice(0, 3)}</span>
                </span>
                <span className="sr-only">
                  {formatLongDay(date)}
                  {isToday && ", hoy"}: {countItems(items)}
                </span>
              </h2>
              {onCreate && (
                <IconButton
                  icon="plus"
                  label={`Nueva tarea el ${formatLongDay(date)}`}
                  onClick={() => onCreate(date)}
                />
              )}
            </div>
            {isEmpty ? (
              <p aria-hidden="true" className="px-1.5 pb-2 text-sm text-ink-muted">
                Nada
              </p>
            ) : (
              <DayItemList items={items} onComplete={onComplete} onEdit={onEdit} />
            )}
          </li>
        );
      })}
    </ol>
  );
}
