import { describe, expect, it } from "vitest";
import { describeReasons, findDuplicates, findMatches, pairKey } from "./duplicates";

function contact(id: string, name: string, phone: string | null = null, email: string | null = null) {
  return { id, name, phone, email, company: null };
}

const contacts = [
  contact("a", "María Peña", "809-555-0101", "maria@example.com"),
  contact("b", " maria  pena "),
  contact("c", "Otra persona", "+1 (809) 555 0101", "MARIA@example.com"),
  contact("d", "Jorge Ruiz", "555-0101"),
];
const none = new Set<string>();

describe("findDuplicates", () => {
  it("ignores format, case, accents and extra spaces, and reports each pair once", () => {
    const pairs = findDuplicates(contacts, none);
    expect(pairs.map(({ first, second, reasons }) => [first.id, second.id, reasons])).toEqual([
      ["a", "b", ["name"]],
      ["a", "c", ["phone", "email"]],
    ]);
  });

  it("leaves out the pairs marked as different people", () => {
    const pairs = findDuplicates(contacts, new Set([pairKey("c", "a")]));
    expect(pairs.map(({ second }) => second.id)).toEqual(["b"]);
  });

  it("does not compare empty details", () => {
    expect(findDuplicates([contact("a", "Ana", "", ""), contact("b", "Eva", "", "")], none)).toEqual([]);
  });
});

describe("findMatches", () => {
  it("finds the contacts that look like a new one", () => {
    const matches = findMatches({ name: "Jorge Ruiz", phone: "8095550101", email: null }, contacts, none);
    expect(matches.map(({ id, reasons }) => [id, reasons])).toEqual([
      ["a", ["phone"]],
      ["c", ["phone"]],
      ["d", ["name"]],
    ]);
  });

  it("only warns about new matches when editing", () => {
    const same = { name: "María Peña", phone: "809 555 0101", email: "maria@example.com" };
    expect(findMatches(same, contacts, none, "a")).toEqual([]);

    const renamed = { ...same, name: "Jorge Ruiz" };
    expect(findMatches(renamed, contacts, none, "a").map(({ id }) => id)).toEqual(["d"]);
    expect(findMatches(renamed, contacts, new Set([pairKey("a", "d")]), "a")).toEqual([]);
  });
});

it("describes the reasons", () => {
  expect(describeReasons(["name"])).toBe("mismo nombre");
  expect(describeReasons(["phone", "email", "name"])).toBe("mismo teléfono, mismo correo y mismo nombre");
});
