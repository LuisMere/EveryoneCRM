import { describe, expect, it } from "vitest";
import { isCloseOverdue } from "./closing";
import { validateDealInput } from "./validation";

const contactId = "3f2b8c1e-0d4a-4b6e-9a51-7c2d1e0f9b83";
const valid = { title: " Horno ", contactId, amount: "1,200.50", stage: "new" };

describe("validateDealInput", () => {
  it("trims the title, parses the amount and drops unknown fields", () => {
    expect(validateDealInput({ ...valid, owner_id: "someone-else" })).toEqual({
      ok: true,
      data: { title: "Horno", contactId, amount: 1200.5, stage: "new", expectedCloseOn: null },
    });
  });

  it("stores an empty amount as null", () => {
    const result = validateDealInput({ ...valid, amount: "" });
    expect(result.ok && result.data.amount).toBeNull();
  });

  it("accepts any real close date, also in the past", () => {
    for (const [value, saved] of [["2020-01-31", "2020-01-31"], ["", null]]) {
      const result = validateDealInput({ ...valid, expectedCloseOn: value });
      expect(result.ok && result.data.expectedCloseOn).toBe(saved);
    }
  });

  it.each([
    ["title", "  "],
    ["contactId", ""],
    ["contactId", "not-a-uuid"],
    ["amount", "-1"],
    ["stage", "archived"],
    ["expectedCloseOn", "2026-02-30"],
    ["expectedCloseOn", 5],
  ])("reports an invalid %s (%j)", (field, value) => {
    const result = validateDealInput({ ...valid, [field]: value });
    expect(result).toEqual({ ok: false, fieldErrors: { [field]: expect.any(String) } });
  });

  it.each([null, undefined, "text"])("rejects a payload that is not an object (%j)", (input) => {
    expect(validateDealInput(input).ok).toBe(false);
  });
});

describe("isCloseOverdue", () => {
  it("is only for open deals whose date has passed", () => {
    expect(isCloseOverdue("proposal", "2026-12-31", "2027-01-01")).toBe(true);
    expect(isCloseOverdue("proposal", "2027-01-01", "2027-01-01")).toBe(false);
    expect(isCloseOverdue("won", "2026-12-31", "2027-01-01")).toBe(false);
    expect(isCloseOverdue("lost", "2026-12-31", "2027-01-01")).toBe(false);
  });
});
