import { describe, expect, it } from "vitest";
import { conflictingFields, mergeDetails } from "./merge";

const first = { name: "Ana", company: null, phone: "809-555-0101", email: "a@example.com", notes: "Uno" };
const second = { name: "Ana Díaz", company: "Acme", phone: "809-555-0101", email: null, notes: "Dos" };

describe("merging two contacts", () => {
  it("asks only about details that both have and differ", () => {
    expect(conflictingFields(first, second)).toEqual(["name"]);
  });

  it("fills in missing details and keeps both notes", () => {
    expect(mergeDetails(first, second, [])).toEqual({
      name: "Ana",
      company: "Acme",
      phone: "809-555-0101",
      email: "a@example.com",
      notes: "Uno\n\nDos",
    });
    expect(mergeDetails(first, second, ["name"]).name).toBe("Ana Díaz");
  });

  it("does not repeat equal notes or invent missing ones", () => {
    expect(mergeDetails(first, { ...second, notes: "Uno" }, []).notes).toBe("Uno");
    expect(mergeDetails({ ...first, notes: null }, { ...second, notes: null }, []).notes).toBeNull();
  });
});
