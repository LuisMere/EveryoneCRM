import { describe, expect, it } from "vitest";
import { formatAmount, parseAmount, sumAmounts } from "./amount";

describe("parseAmount", () => {
  it.each([
    ["", null],
    ["   ", null],
    ["0", 0],
    ["1200", 1200],
    ["1200.5", 1200.5],
    ["1,200.50", 1200.5],
    ["$ 1,234,567", 1234567],
  ])("accepts %j", (text, amount) => {
    expect(parseAmount(text)).toEqual({ ok: true, amount });
  });

  it.each(["-5", "abc", "1.234", "1,5", "12,00", "1e5", "1200.", "9999999999"])("rejects %j", (text) => {
    expect(parseAmount(text)).toEqual({ ok: false, error: expect.any(String) });
  });
});

describe("formatAmount", () => {
  it("always shows dollars with two decimals", () => {
    expect(formatAmount(1200)).toBe("$1,200.00");
    expect(formatAmount(0)).toBe("$0.00");
  });
});

describe("sumAmounts", () => {
  it("is exact and ignores missing amounts", () => {
    expect(sumAmounts([{ amount: 0.1 }, { amount: 0.2 }, { amount: null }])).toBe(0.3);
    expect(sumAmounts([])).toBe(0);
  });
});
