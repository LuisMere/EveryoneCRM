import { describe, expect, it } from "vitest";
import { fullPhone, phoneKey, whatsAppUrl } from "./phone";

describe("fullPhone", () => {
  it.each([
    ["809-555-0101", "18095550101"],
    ["(829) 555 0101", "18295550101"],
    ["+1 849 555 0101", "18495550101"],
    ["1-809-555-0101", "18095550101"],
    ["+593 99 123 4567", "593991234567"],
    ["00593 99 123 4567", "593991234567"],
    ["(+34) 612 345 678", "34612345678"],
    ["809-555-0101 ext. 12", "18095550101"],
    ["809-555-0101 / 829-555-0102", "18095550101"],
  ])("completes %j", (phone, digits) => {
    expect(fullPhone(phone)).toBe(digits);
  });

  it.each(["555-0101", "", "sin teléfono", "+1 809 555", "12345", "+1234567890123456", "+34 612"])(
    "is null for %j",
    (phone) => {
      expect(fullPhone(phone)).toBeNull();
    },
  );
});

it("builds the WhatsApp address only for complete phones", () => {
  expect(whatsAppUrl("809-555-0101")).toBe("https://wa.me/18095550101");
  expect(whatsAppUrl("555-0101")).toBeNull();
});

it("compares phones without their format", () => {
  expect(phoneKey("(809) 555-0101")).toBe(phoneKey("+18095550101"));
  expect(phoneKey("555-0101")).toBe(phoneKey("555 0101"));
  expect(phoneKey("555-0101")).not.toBe(phoneKey("809-555-0101"));
  expect(phoneKey("por confirmar")).toBeNull();
});
