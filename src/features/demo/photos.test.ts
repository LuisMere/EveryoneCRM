import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { demoPhoto } from "./photos";
import { demoContacts } from "./seed-data";

describe("demoPhoto", () => {
  it("has a different, existing photo for every demo contact", () => {
    const photos = demoContacts.map(({ email }) => demoPhoto(email));
    expect(new Set(photos).size).toBe(demoContacts.length);
    for (const photo of photos) expect(existsSync(`public${photo}`)).toBe(true);
  });

  it("gives no photo to anyone else", () => {
    expect(demoPhoto(null)).toBeNull();
    expect(demoPhoto("valeria@gmail.com")).toBeNull();
    expect(demoPhoto("otra@example.com")).toBeNull();
    expect(demoPhoto("constructor@example.com")).toBeNull();
  });
});
