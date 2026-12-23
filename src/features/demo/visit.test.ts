import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { endVisit, isNewVisit, startVisit } from "./visit";

function openTabs(...held: string[]) {
  vi.stubGlobal("navigator", { locks: { query: async () => ({ held: held.map((name) => ({ name })) }) } });
}

beforeEach(() => {
  const items = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
    removeItem: (key: string) => items.delete(key),
  });
  openTabs();
});

afterEach(() => vi.unstubAllGlobals());

describe("isNewVisit", () => {
  it("is new until the visit starts, and again after it ends", async () => {
    expect(await isNewVisit()).toBe(true);
    startVisit();
    expect(await isNewVisit()).toBe(false);
    endVisit();
    expect(await isNewVisit()).toBe(true);
  });

  it("is not new while another tab has the demo open", async () => {
    openTabs("something-else");
    expect(await isNewVisit()).toBe(true);
    openTabs("something-else", "demo-visit");
    expect(await isNewVisit()).toBe(false);
  });

  it("works in browsers without locks", async () => {
    vi.stubGlobal("navigator", {});
    expect(await isNewVisit()).toBe(true);
  });
});
