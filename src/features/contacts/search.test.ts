import { describe, expect, it } from "vitest";
import type { DealStage } from "../deals/stages";
import { filterContacts, noFilters } from "./search";
import type { Contact } from "./types";

function contact(
  id: string,
  name: string,
  company: string | null,
  tagIds: string[] = [],
  stages: DealStage[] = [],
): Contact {
  const tags = tagIds.map((tagId) => ({ id: tagId, name: tagId }));
  return { id, name, company, email: "oculto@example.com", phone: null, notes: null, tags, stages };
}

const contacts = [
  contact("1", "María Peña", "Café Andino", ["norte", "vip"], ["new", "won"]),
  contact("2", "Jorge Ruiz", null, ["norte"], ["new"]),
  contact("3", "Lucía Vera", "Ruiz e Hijos", ["vip"]),
];
const ids = (query: string) => filterContacts(contacts, { ...noFilters, query }).map(({ id }) => id);

describe("filterContacts", () => {
  it("returns every contact when the query is blank", () => {
    expect(ids("")).toEqual(["1", "2", "3"]);
    expect(ids("   ")).toEqual(["1", "2", "3"]);
  });

  it("matches name or company", () => {
    expect(ids("ruiz")).toEqual(["2", "3"]);
  });

  it("ignores case and accents in both directions", () => {
    expect(ids("MARIA")).toEqual(["1"]);
    expect(ids("cafe")).toEqual(["1"]);
    expect(ids("rúiz")).toEqual(["2", "3"]);
  });

  it("does not search other fields and can return nothing", () => {
    expect(ids("oculto")).toEqual([]);
  });

  it("asks for every tag and combines tags, stage and text", () => {
    const filtered = (filters: object) =>
      filterContacts(contacts, { ...noFilters, ...filters }).map(({ id }) => id);
    expect(filtered({ tagIds: ["norte"] })).toEqual(["1", "2"]);
    expect(filtered({ tagIds: ["norte", "vip"] })).toEqual(["1"]);
    expect(filtered({ stage: "new" })).toEqual(["1", "2"]);
    expect(filtered({ stage: "new", tagIds: ["norte"], query: "ruiz" })).toEqual(["2"]);
    expect(filtered({ stage: "lost" })).toEqual([]);
  });
});
