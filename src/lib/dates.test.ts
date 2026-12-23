import { describe, expect, it } from "vitest";
import { addDays, formatDate, isDate, latestDay, localDay } from "./dates";

describe("isDate", () => {
  it("accepts real days only", () => {
    expect(isDate("2026-12-23")).toBe(true);
    expect(isDate("2028-02-29")).toBe(true);
    for (const value of ["2026-02-30", "2026-13-01", "0002-01-01", "23/12/2026", "", null, 5]) {
      expect(isDate(value)).toBe(false);
    }
  });
});

describe("days", () => {
  it("uses the time zone of the device", () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });

  it("gives the day that starts first on Earth", () => {
    expect(latestDay(new Date("2026-12-23T09:59:00Z"))).toBe("2026-12-23");
    expect(latestDay(new Date("2026-12-23T10:00:00Z"))).toBe("2026-12-24");
  });

  it("adds days across months and years", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("writes the date in Spanish", () => {
    expect(formatDate("2026-12-05")).toBe("5 dic 2026");
  });
});
