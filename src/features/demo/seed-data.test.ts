import { describe, expect, it } from "vitest";
import { isUuid } from "../contacts/validation";
import { buildDemoData } from "./seed-data";

const owner = "3f2b8c1e-0d4a-4b6e-9a51-7c2d1e0f9b83";
const today = new Date("2026-12-31T12:00:00Z");
const data = buildDemoData(owner, today);
const allRows = [...data.contacts, ...data.deals, ...data.activities, ...data.tasks];

describe("buildDemoData", () => {
  it("creates data for every table, owned by the user", () => {
    for (const rows of Object.values(data)) expect(rows.length).toBeGreaterThan(0);
    expect(allRows.every((row) => row.owner_id === owner)).toBe(true);
  });

  it("uses unique, valid ids and links every record to a demo contact", () => {
    const ids = allRows.map(({ id }) => id);
    expect(ids.every(isUuid)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);

    const contactIds = new Set(data.contacts.map(({ id }) => id));
    for (const row of [...data.deals, ...data.activities, ...data.tasks]) {
      expect(contactIds.has(row.contact_id)).toBe(true);
    }
  });

  it("repeats the same ids for one user and different ids for another", () => {
    expect(buildDemoData(owner, today)).toEqual(data);
    const other = buildDemoData("9a7d5b1c-2e3f-4a6b-8c9d-0e1f2a3b4c5d", today);
    expect(other.contacts[0].id).not.toBe(data.contacts[0].id);
  });

  it("computes due dates across a year boundary", () => {
    const dates = data.tasks.map(({ due_date }) => due_date);
    expect(dates).toContain("2026-12-31");
    expect(dates).toContain("2027-01-01");
  });

  it("only uses reserved email addresses", () => {
    expect(data.contacts.every(({ email }) => email.endsWith("@example.com"))).toBe(true);
  });
});
