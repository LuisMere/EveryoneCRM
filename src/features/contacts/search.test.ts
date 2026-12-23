import { describe, expect, it } from "vitest";
import { filterContacts } from "./search";
import type { Contact } from "./types";

function contact(id: string, name: string, company: string | null): Contact {
  return { id, name, company, email: "oculto@example.com", phone: null, notes: null, stages: [] };
}

const contacts = [
  contact("1", "María Peña", "Café Andino"),
  contact("2", "Jorge Ruiz", null),
  contact("3", "Lucía Vera", "Ruiz e Hijos"),
];
const ids = (query: string) => filterContacts(contacts, query).map(({ id }) => id);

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
});
