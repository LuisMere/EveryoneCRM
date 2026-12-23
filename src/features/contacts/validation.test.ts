import { describe, expect, it } from "vitest";
import { isUuid, validateContactInput } from "./validation";

describe("validateContactInput", () => {
  it.each(["", "   ", undefined, 42])("rejects a missing name (%j)", (name) => {
    const result = validateContactInput({ name, company: "Acme" });
    expect(result).toEqual({ ok: false, fieldErrors: { name: expect.any(String) } });
  });

  it.each([null, undefined, "text"])("rejects a payload that is not an object (%j)", (input) => {
    expect(validateContactInput(input).ok).toBe(false);
  });

  it("trims fields and stores empty optional fields as null", () => {
    expect(
      validateContactInput({ name: "  Ana  ", company: " Acme ", email: " ", phone: "", notes: undefined }),
    ).toEqual({
      ok: true,
      data: { name: "Ana", company: "Acme", email: null, phone: null, notes: null },
    });
  });

  it("drops unknown fields such as owner_id", () => {
    const result = validateContactInput({ name: "Ana", owner_id: "someone-else" });
    expect(result.ok && "owner_id" in result.data).toBe(false);
  });
});

describe("isUuid", () => {
  it("accepts only full UUIDs", () => {
    expect(isUuid("3f2b8c1e-0d4a-4b6e-9a51-7c2d1e0f9b83")).toBe(true);
    expect(isUuid("3f2b8c1e")).toBe(false);
    expect(isUuid({ id: 1 })).toBe(false);
  });
});
