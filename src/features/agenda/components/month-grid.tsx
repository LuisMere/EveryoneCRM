"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { addDays, formatLongDay, weekday, weekdayNames } from "@/lib/dates";
import { countItems, isCalendarDay, monthWeeks, shiftPeriod, type DayItems } from "../calendar";

/** How many items fit in a day on large screens. */
const ITEMS_SHOWN = 3;

type Props = {
  day: string;
  today: string;
  labelledBy: string;
  itemsOn: (day: string) => DayItems;
  onSelect: (day: string) => void;
};

/** The day that a key moves to, as in other calendars. */
function dayForKey(key: string, day: string): string | null {
  switch (key) {
    case "ArrowLeft":
      return addDays(day, -1);
    case "ArrowRight":
      return addDays(day, 1);
    case "ArrowUp":
      return addDays(day, -7);
    case "ArrowDown":
      return addDays(day, 7);
    case "Home":
      return addDays(day, -weekday(day));
    case "End":
      return addDays(day, 6 - weekday(day));
    case "PageUp":
      return shiftPeriod("month", day, -1);
    case "PageDown":
      return shiftPeriod("month", day, 1);
    default:
      return null;
  }
}

function DayContent({ items: { tasks, deals } }: { items: DayItems }) {
  const all = [
    ...tasks.map(({ id, title }) => ({ id, title, isTask: true })),
    ...deals.map(({ id, title }) => ({ id, title, isTask: false })),
  ];
  const shown = all.length > ITEMS_SHOWN ? all.slice(0, ITEMS_SHOWN - 1) : all;

  return (
    <>
      {/* Small screens: only how many of each. The list below has the details. */}
      <span
        aria-hidden="true"
        className="mt-0.5 flex flex-col items-center gap-0.5 text-xs font-semibold tabular-nums md:hidden"
      >
        {tasks.length > 0 && (
          <span className="flex items-center gap-0.5 rounded-full bg-tint px-1.5 text-tint-ink">
            <Icon name="check" className="size-3" />
            {tasks.length}
          </span>
        )}
        {deals.length > 0 && (
          <span className="flex items-center gap-0.5 rounded-full bg-pink-tint px-1.5 text-pink-tint-ink">
            <Icon name="flag" className="size-3" />
            {deals.length}
          </span>
        )}
      </span>
      <span
        aria-hidden="true"
        className="mt-1 hidden w-full flex-col gap-1 text-left text-xs font-medium md:flex"
      >
        {shown.map(({ id, title, isTask }) => (
          <span
            key={id}
            className={`flex items-center gap-1 rounded-md px-1.5 py-1 ${isTask ? "bg-tint text-tint-ink" : "bg-pink-tint text-pink-tint-ink"}`}
          >
            <Icon name={isTask ? "check" : "flag"} className="size-3" />
            <span className="truncate">{title}</span>
          </span>
        ))}
        {all.length > shown.length && (
          <span className="px-1.5 text-ink-muted">{all.length - shown.length} más</span>
        )}
      </span>
    </>
  );
}

export function MonthGrid({ day, today, labelledBy, itemsOn, onSelect }: Props) {
  const gridRef = useRef<HTMLTableElement>(null);
  const moveFocus = useRef(false);

  // The new day may be in another month, so its button exists only after drawing it.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>("[tabindex='0']")?.focus();
  }, [day]);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const next = dayForKey(event.key, day);
    if (!next) return;
    event.preventDefault();
    if (next === day || !isCalendarDay(next)) return;
    moveFocus.current = true;
    onSelect(next);
  }

  return (
    <table
      ref={gridRef}
      role="grid"
      aria-labelledby={labelledBy}
      onKeyDown={handleKeyDown}
      className="w-full table-fixed border-separate border-spacing-1 rounded-[22px] bg-well p-1"
    >
      <thead>
        <tr>
          {weekdayNames.map((name) => (
            <th key={name} scope="col" abbr={name} className="py-1.5 text-sm font-medium text-ink-muted">
              {name.slice(0, 3)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {monthWeeks(day).map((week) => (
          <tr key={week[0]}>
            {week.map((date) => {
              const items = itemsOn(date);
              const selected = date === day;
              const inMonth = date.slice(0, 7) === day.slice(0, 7);
              return (
                <td key={date} role="gridcell" aria-selected={selected} className="h-px p-0">
                  <button
                    type="button"
                    tabIndex={selected ? 0 : -1}
                    aria-current={date === today ? "date" : undefined}
                    onClick={() => onSelect(date)}
                    className={`relative flex h-full min-h-16 w-full flex-col items-center rounded-xl p-1 transition-shadow duration-150 hover:shadow-card md:min-h-28 md:items-start md:p-1.5 ${inMonth ? "bg-surface" : "bg-transparent text-ink-muted"} ${selected ? "ring-2 ring-brand" : ""}`}
                  >
                    <span className="sr-only">
                      {formatLongDay(date)}
                      {date === today && ", hoy"}: {countItems(items)}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`grid h-7 min-w-7 place-items-center rounded-full text-sm font-semibold tabular-nums ${date === today ? "bg-action text-white" : ""}`}
                    >
                      {Number(date.slice(8))}
                    </span>
                    <DayContent items={items} />
                  </button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
