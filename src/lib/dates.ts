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
