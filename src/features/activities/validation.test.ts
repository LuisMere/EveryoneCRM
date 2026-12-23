import { describe, expect, it } from "vitest";
import { validateActivityInput } from "./validation";

const today = "2026-12-23";
const valid = { type: "call", description: " Pidió precio ", occurredOn: "2026-12-22" };

describe("validateActivityInput", () => {
  it("trims the text and accepts today or earlier", () => {
    expect(validateActivityInput(valid, today)).toEqual({
      ok: true,
      data: { type: "call", description: "Pidió precio", occurredOn: "2026-12-22" },
    });
    expect(validateActivityInput({ ...valid, occurredOn: today }, today).ok).toBe(true);
  });

  it("rejects a future date and suggests a task", () => {
    const result = validateActivityInput({ ...valid, occurredOn: "2026-12-24" }, today);
    expect(result).toMatchObject({ ok: false, fieldErrors: { occurredOn: expect.stringContaining("tarea") } });
  });

  it("reports every invalid field", () => {
    const result = validateActivityInput({ type: "sms", description: "  ", occurredOn: "" }, today);
    expect(result.ok || Object.keys(result.fieldErrors)).toEqual(["type", "description", "occurredOn"]);
    expect(validateActivityInput(null, today).ok).toBe(false);
  });
});
