import type { CSSProperties } from "react";

/** Place in a group of entrances. Long groups stop waiting, so nobody has to wait for the last ones. */
export function stagger(index: number): CSSProperties {
  return { "--i": Math.min(index, 8) } as CSSProperties;
}
