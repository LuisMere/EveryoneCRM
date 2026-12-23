import { describe, expect, it } from "vitest";
import { validateDealInput } from "./validation";

const contactId = "3f2b8c1e-0d4a-4b6e-9a51-7c2d1e0f9b83";
const valid = { title: " Horno ", contactId, amount: "1,200.50", stage: "new" };

describe("validateDealInput", () => {
  it("trims the title, parses the amount and drops unknown fields", () => {
    expect(validateDealInput({ ...valid, owner_id: "someone-else" })).toEqual({
      ok: true,
      data: { title: "Horno", contactId, amount: 1200.5, stage: "new" },
    });
  });

  it("stores an empty amount as null", () => {
    const result = validateDealInput({ ...valid, amount: "" });
    expect(result.ok && result.data.amount).toBeNull();
  });

  it.each([
    ["title", "  "],
    ["contactId", ""],
    ["contactId", "not-a-uuid"],
    ["amount", "-1"],
    ["stage", "archived"],
  ])("reports an invalid %s (%j)", (field, value) => {
    const result = validateDealInput({ ...valid, [field]: value });
    expect(result).toEqual({ ok: false, fieldErrors: { [field]: expect.any(String) } });
  });

  it.each([null, undefined, "text"])("rejects a payload that is not an object (%j)", (input) => {
    expect(validateDealInput(input).ok).toBe(false);
  });
});
