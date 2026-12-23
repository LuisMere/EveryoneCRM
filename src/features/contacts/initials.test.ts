import { describe, expect, it } from "vitest";
import { initials } from "./initials";

describe("initials", () => {
  it("takes the first letter of the first two words", () => {
    expect(initials("Ana Pérez Gómez")).toBe("AP");
    expect(initials("  élida   ñañez ")).toBe("ÉÑ");
  });

  it("works with one word, symbols and an empty name", () => {
    expect(initials("Ana")).toBe("A");
    expect(initials("😀 Feliz")).toBe("😀F");
    expect(initials("")).toBe("");
  });
});
