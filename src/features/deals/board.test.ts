import { describe, expect, it } from "vitest";
import { dealsInStage, locateDeal, moveDeal } from "./board";
import type { DealStage } from "./stages";
import type { Deal } from "./types";

function deal(id: string, stage: DealStage): Deal {
  return { id, stage, title: id, amount: null, expectedCloseOn: null, contact: { id: "c", name: "Ana", company: null, email: null } };
}

const deals = [deal("a", "new"), deal("b", "new"), deal("c", "new"), deal("d", "won")];
const column = (items: Deal[], stage: DealStage) => dealsInStage(items, stage).map(({ id }) => id);

describe("moveDeal", () => {
  it("reorders inside a stage, down and up", () => {
    expect(column(moveDeal(deals, { id: "a", stage: "new", index: 1 }), "new")).toEqual(["b", "a", "c"]);
    expect(column(moveDeal(deals, { id: "c", stage: "new", index: 0 }), "new")).toEqual(["c", "a", "b"]);
  });

  it("moves to another stage at the given place", () => {
    const moved = moveDeal(deals, { id: "b", stage: "won", index: 0 });
    expect(column(moved, "new")).toEqual(["a", "c"]);
    expect(column(moved, "won")).toEqual(["b", "d"]);
  });

  it("moves to an empty stage and limits indexes that are out of range", () => {
    expect(column(moveDeal(deals, { id: "a", stage: "lost", index: 9 }), "lost")).toEqual(["a"]);
    expect(column(moveDeal(deals, { id: "d", stage: "new", index: -3 }), "new")).toEqual(["d", "a", "b", "c"]);
  });

  it("does not change the original list, or anything for an unknown id", () => {
    moveDeal(deals, { id: "a", stage: "won", index: 0 });
    expect(deals[0].stage).toBe("new");
    expect(moveDeal(deals, { id: "x", stage: "won", index: 0 })).toBe(deals);
  });
});

describe("locateDeal", () => {
  it("returns the stage and the place inside it", () => {
    expect(locateDeal(deals, "c")).toEqual({ stage: "new", index: 2 });
    expect(locateDeal(deals, "x")).toBeNull();
  });
});
