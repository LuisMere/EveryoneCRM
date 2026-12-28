// Dates are days without a time, written as YYYY-MM-DD, so plain text comparison sorts them.

const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // An impossible day such as 2026-02-30 is invalid or rolls over to another date.
  return !Number.isNaN(date.getTime()) && toText(date) === value && value >= "1900-01-01";
}

function toText(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** The day in the time zone of the device. In the browser, that is the user's day. */
export function localDay(now: Date): string {
  const day = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${day(now.getMonth() + 1)}-${day(now.getDate())}`;
}

/** The latest day that is already "today" somewhere (UTC+14). The server does not know the user's. */
export function latestDay(now: Date): string {
  return toText(new Date(now.getTime() + 14 * 60 * 60 * 1000));
}

export function utcDay(now: Date): string {
  return toText(now);
}

export function addDays(date: string, days: number): string {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return toText(result);
}

export function formatDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return `${day} ${months[month - 1]} ${year}`;
}

const monthNames = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

/** Monday first. */
export const weekdayNames = [
  "lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo",
];

/** 0 is Monday and 6 is Sunday. */
export function weekday(date: string): number {
  return (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;
}

/** For example "miércoles 23 de diciembre". */
export function formatLongDay(date: string): string {
  const { weekday: name, day, month } = dayParts(date);
  return `${name} ${day} de ${month}`;
}

/** The parts of a calendar leaf, for example "lunes", 28 and "diciembre". */
export function dayParts(date: string): { weekday: string; day: number; month: string } {
  const [, month, day] = date.split("-").map(Number);
  return { weekday: weekdayNames[weekday(date)], day, month: monthNames[month - 1] };
}

/** For example "Diciembre 2026". */
export function formatMonth(date: string): string {
  const [year, month] = date.split("-").map(Number);
  const name = monthNames[month - 1];
  return `${name[0].toUpperCase()}${name.slice(1)} ${year}`;
}

/** The same day of another month, or its last day when that month is shorter. */
export function addMonths(date: string, months: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month + months, 0));
  lastDay.setUTCDate(Math.min(day, lastDay.getUTCDate()));
  return toText(lastDay);
}
