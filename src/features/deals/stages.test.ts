import { describe, expect, it } from "vitest";
import { leadStage } from "./stages";

describe("leadStage", () => {
  it("prefers the furthest open stage over a closed one", () => {
    expect(leadStage(["new", "proposal", "won", "lost"])).toBe("proposal");
  });

  it("says how it ended when nothing is open", () => {
    expect(leadStage(["lost", "won"])).toBe("won");
    expect(leadStage(["lost"])).toBe("lost");
    expect(leadStage([])).toBeNull();
  });
});
