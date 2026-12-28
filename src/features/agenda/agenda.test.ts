import { describe, expect, it } from "vitest";
import { addMonths, formatLongDay, weekday } from "../../lib/dates";
import { countItems, groupByDay, isCalendarDay, monthWeeks, periodTitle, shiftPeriod, weekOf } from "./calendar";
import { dayStops, describeDay, groupToday } from "./today";
import type { AgendaDeal, AgendaTask } from "./types";

const contact = { id: "c", name: "Ana", phone: null, email: null };

function task(id: string, dueDate: string, completedOn: string | null = null): AgendaTask {
  return { id, title: id, dueDate, completedOn, createdAt: "2026-12-01T10:00:00+00:00", contact };
}

function deal(id: string, expectedCloseOn: string): AgendaDeal {
  return { id, title: id, amount: null, stage: "new", expectedCloseOn, contact };
}

const ids = (items: { id: string }[]) => items.map(({ id }) => id);

describe("dates of the calendar", () => {
  it("starts the week on Monday", () => {
    expect(weekday("2026-12-21")).toBe(0);
    expect(weekday("2026-12-27")).toBe(6);
    expect(formatLongDay("2026-12-23")).toBe("miércoles 23 de diciembre");
  });

  it("gives the week of a date across years", () => {
    const week = ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"];
    expect(weekOf("2026-12-28")).toEqual(week);
    expect(weekOf("2027-01-03")).toEqual(week);
  });

  it("covers the whole month with full weeks", () => {
    const december = monthWeeks("2026-12-23");
    expect(december).toHaveLength(5);
    expect(december[0][0]).toBe("2026-11-30");
    expect(december[4][6]).toBe("2027-01-03");
    // Starts on Monday and has exactly four weeks.
    expect(monthWeeks("2027-02-10")).toHaveLength(4);
    expect(monthWeeks("2026-08-31")).toHaveLength(6);
  });

  it("moves between months of different length and across years", () => {
    expect(addMonths("2026-12-31", 2)).toBe("2027-02-28");
    expect(addMonths("2028-01-31", 1)).toBe("2028-02-29");
    expect(shiftPeriod("month", "2027-01-15", -1)).toBe("2026-12-15");
    expect(shiftPeriod("week", "2026-12-30", 1)).toBe("2027-01-06");
  });

  it("stops at the limits of the calendar", () => {
    expect(isCalendarDay("9999-12-31")).toBe(false);
    expect(shiftPeriod("month", "2199-12-01", 1)).toBe("2199-12-01");
    expect(shiftPeriod("week", "1901-01-02", -1)).toBe("1901-01-02");
  });

  it("names the period", () => {
    expect(periodTitle("month", "2026-12-23")).toBe("Diciembre 2026");
    expect(periodTitle("week", "2027-01-01")).toBe("28 dic 2026 al 3 ene 2027");
  });
});

describe("groupByDay", () => {
  it("puts pending tasks and closings on their day", () => {
    const itemsOn = groupByDay(
      [task("a", "2026-12-31"), task("b", "2027-01-01"), task("done", "2026-12-31", "2026-12-23")],
      [deal("d", "2026-12-31")],
    );
    expect(ids(itemsOn("2026-12-31").tasks)).toEqual(["a"]);
    expect(ids(itemsOn("2026-12-31").deals)).toEqual(["d"]);
    expect(countItems(itemsOn("2026-12-31"))).toBe("1 tarea, 1 cierre");
    expect(countItems(itemsOn("2026-12-30"))).toBe("nada");
  });
});

describe("groupToday", () => {
  it("separates overdue, due, done today and closings, oldest first", () => {
    const groups = groupToday(
      [
        task("tomorrow", "2027-01-01"),
        task("later", "2027-02-01"),
        task("yesterday", "2026-12-30"),
        task("last month", "2026-11-30"),
        task("today", "2026-12-31"),
        task("done today", "2026-12-20", "2026-12-31"),
        task("done yesterday", "2026-12-31", "2026-12-30"),
      ],
      [deal("closes today", "2026-12-31"), deal("closes later", "2027-01-01"), deal("late", "2026-12-01")],
      "2026-12-31",
    );
    expect(ids(groups.overdue)).toEqual(["last month", "yesterday"]);
    expect(ids(groups.due)).toEqual(["today"]);
    expect(ids(groups.done)).toEqual(["done today"]);
    expect(ids(groups.closings)).toEqual(["late", "closes today"]);
    expect(groups.next?.id).toBe("tomorrow");
  });
});

describe("dayStops", () => {
  const tasks = (count: number, name: string) =>
    Array.from({ length: count }, (_, index) => task(`${name}${index + 1}`, "2026-12-28"));
  const names = (done: number, pending: number) =>
    dayStops(tasks(done, "d"), tasks(pending, "p")).map((stop) => stop.task.id);

  it("puts the done tasks first", () => {
    expect(names(1, 2)).toEqual(["d1", "p1", "p2"]);
    expect(names(0, 0)).toEqual([]);
  });

  it("shows six around the next one on a long day", () => {
    expect(names(0, 9)).toEqual(["p1", "p2", "p3", "p4", "p5", "p6"]);
    expect(names(4, 5)).toEqual(["d3", "d4", "p1", "p2", "p3", "p4"]);
    expect(names(8, 1)).toEqual(["d4", "d5", "d6", "d7", "d8", "p1"]);
  });
});

describe("describeDay", () => {
  const day = (overdue: number, due: number, done = 0) => {
    const some = (count: number) => Array.from({ length: count }, () => task("t", "2026-12-28"));
    return describeDay({ overdue: some(overdue), due: some(due), done: some(done) });
  };

  it("says what is left", () => {
    expect(day(1, 2)).toBe("Te quedan 3 tareas, 1 atrasada");
    expect(day(2, 1)).toBe("Te quedan 3 tareas, 2 atrasadas");
    expect(day(0, 1)).toBe("Te queda 1 tarea para hoy");
    expect(day(1, 0)).toBe("Te queda 1 tarea atrasada");
    expect(day(2, 0)).toBe("Te quedan 2 tareas atrasadas");
  });

  it("tells a finished day from an empty one", () => {
    expect(day(0, 0, 2)).toBe("Terminaste todo por hoy");
    expect(day(0, 0)).toBe("No tienes tareas para hoy");
  });
});
