import { addDays, addMonths, formatDate, formatMonth, isDate, weekday } from "../../lib/dates";
import { pendingTasks } from "../tasks/pending";
import type { AgendaDeal, AgendaTask } from "./types";

export type CalendarView = "month" | "week";

/** Days the calendar can show. The limits keep an address written by hand from breaking it. */
export function isCalendarDay(value: unknown): value is string {
  return isDate(value) && value >= "1901-01-01" && value <= "2199-12-31";
}

/** The seven days of the week of a date, Monday first. */
export function weekOf(date: string): string[] {
  const monday = addDays(date, -weekday(date));
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

/** Every week with a day of the month, so it starts and ends with days of other months. */
export function monthWeeks(date: string): string[][] {
  const month = date.slice(0, 7);
  const weeks: string[][] = [];
  let week = weekOf(`${month}-01`);
  while (week[0].slice(0, 7) <= month) {
    weeks.push(week);
    week = weekOf(addDays(week[6], 1));
  }
  return weeks;
}

/** The same day in the next or previous period. Stays put at the limits of the calendar. */
export function shiftPeriod(view: CalendarView, date: string, step: 1 | -1): string {
  const next = view === "month" ? addMonths(date, step) : addDays(date, 7 * step);
  return isCalendarDay(next) ? next : date;
}

export function periodTitle(view: CalendarView, date: string): string {
  if (view === "month") return formatMonth(date);
  const week = weekOf(date);
  return `${formatDate(week[0])} al ${formatDate(week[6])}`;
}

export type DayItems = { tasks: AgendaTask[]; deals: AgendaDeal[] };

const noItems: DayItems = { tasks: [], deals: [] };

/** Pending tasks by due date and open deals by expected close date. */
export function groupByDay(tasks: AgendaTask[], deals: AgendaDeal[]): (day: string) => DayItems {
  const days = new Map<string, DayItems>();
  const at = (day: string) => {
    const items = days.get(day) ?? { tasks: [], deals: [] };
    days.set(day, items);
    return items;
  };
  for (const task of pendingTasks(tasks)) at(task.dueDate).tasks.push(task);
  for (const deal of deals) at(deal.expectedCloseOn).deals.push(deal);
  return (day) => days.get(day) ?? noItems;
}

/** For example "2 tareas, 1 cierre". */
export function countItems({ tasks, deals }: DayItems): string {
  const parts: string[] = [];
  if (tasks.length > 0) parts.push(tasks.length === 1 ? "1 tarea" : `${tasks.length} tareas`);
  if (deals.length > 0) parts.push(deals.length === 1 ? "1 cierre" : `${deals.length} cierres`);
  return parts.join(", ") || "nada";
}
