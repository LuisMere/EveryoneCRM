import { describe, expect, it } from "vitest";
import { findDuplicates } from "../contacts/duplicates";
import { isUuid } from "../contacts/validation";
import { stages } from "../deals/stages";
import { buildDemoData } from "./seed-data";

const owner = "3f2b8c1e-0d4a-4b6e-9a51-7c2d1e0f9b83";
const today = "2026-12-31";
const data = buildDemoData(owner, today);
const allRows = [...data.contacts, ...data.tags, ...data.deals, ...data.activities, ...data.tasks];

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
    const tagIds = new Set(data.tags.map(({ id }) => id));
    for (const row of data.contact_tags) {
      expect(row.owner_id).toBe(owner);
      expect(contactIds.has(row.contact_id) && tagIds.has(row.tag_id)).toBe(true);
    }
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

  it("fills every stage of the board, without two deals in the same place", () => {
    const places = data.deals.map(({ stage, position }) => `${stage}:${position}`);
    expect(new Set(places).size).toBe(data.deals.length);
    for (const { id } of stages) expect(places).toContain(`${id}:0`);
  });

  it("has no contacts that look repeated", () => {
    expect(findDuplicates(data.contacts, new Set())).toEqual([]);
  });

  it("only uses reserved email addresses and phones", () => {
    expect(data.contacts.every(({ phone }) => /^809-555-01\d\d$/.test(phone))).toBe(true);
    expect(data.contacts.every(({ email }) => email.endsWith("@example.com"))).toBe(true);
  });
});
