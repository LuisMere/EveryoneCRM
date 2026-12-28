import type { CSSProperties } from "react";
import { stagger } from "./stagger";

const kinds = {
  circle: "rounded-full bg-current",
  ring: "rounded-full border-[length:var(--stroke)] border-current",
  square: "rounded-[28%] bg-current",
  frame: "rounded-[28%] border-[length:var(--stroke)] border-current",
  bar: "rounded-full bg-current",
};

const colors = {
  indigo: "text-shape-indigo",
  soft: "text-shape-soft",
  pink: "text-shape-pink",
  pale: "text-shape-pale",
};

type Shape = {
  kind: keyof typeof kinds;
  color: keyof typeof colors;
  edge: "left" | "right" | "top" | "bottom";
  /** Place along the edge. */
  at: `${number}%`;
  /** Pixels that stick out from behind the island. More than its size: it floats free. */
  out: number;
  size: number;
  turn?: number;
};

const shapes: Shape[] = [
  { edge: "left", at: "7%", kind: "ring", color: "indigo", size: 92, out: 21 },
  { edge: "left", at: "24%", kind: "circle", color: "pink", size: 11, out: 20 },
  { edge: "left", at: "33%", kind: "square", color: "soft", size: 84, out: 24, turn: 22 },
  { edge: "left", at: "52%", kind: "bar", color: "indigo", size: 46, out: 20 },
  { edge: "left", at: "55%", kind: "bar", color: "pink", size: 28, out: 9 },
  { edge: "left", at: "68%", kind: "circle", color: "pale", size: 120, out: 17 },
  { edge: "left", at: "88%", kind: "frame", color: "pink", size: 74, out: 22, turn: 34 },

  { edge: "right", at: "10%", kind: "square", color: "pink", size: 78, out: 20, turn: 40 },
  { edge: "right", at: "26%", kind: "circle", color: "soft", size: 132, out: 22 },
  { edge: "right", at: "46%", kind: "square", color: "indigo", size: 12, out: 20, turn: 20 },
  { edge: "right", at: "53%", kind: "ring", color: "pale", size: 88, out: 20 },
  { edge: "right", at: "70%", kind: "bar", color: "pink", size: 40, out: 19 },
  { edge: "right", at: "73%", kind: "bar", color: "indigo", size: 26, out: 8 },
  { edge: "right", at: "83%", kind: "circle", color: "indigo", size: 104, out: 19 },

  { edge: "top", at: "16%", kind: "square", color: "pale", size: 64, out: 17, turn: 28 },
  { edge: "top", at: "37%", kind: "circle", color: "indigo", size: 110, out: 16 },
  { edge: "top", at: "47%", kind: "circle", color: "pink", size: 10, out: 19 },
  { edge: "top", at: "66%", kind: "frame", color: "soft", size: 80, out: 21, turn: 45 },
  { edge: "top", at: "86%", kind: "ring", color: "indigo", size: 70, out: 17 },

  { edge: "bottom", at: "12%", kind: "circle", color: "soft", size: 116, out: 19 },
  { edge: "bottom", at: "34%", kind: "square", color: "pink", size: 70, out: 18, turn: 45 },
  { edge: "bottom", at: "58%", kind: "ring", color: "pale", size: 96, out: 20 },
  { edge: "bottom", at: "78%", kind: "square", color: "indigo", size: 76, out: 19, turn: 18 },
];

function place({ edge, at, out, size, turn, kind }: Shape): CSSProperties {
  const isSide = edge === "left" || edge === "right";
  return {
    [edge]: `calc(var(--island-gap) - ${out}px)`,
    [isSide ? "top" : "left"]: at,
    width: kind === "bar" ? 7 : size,
    height: size,
    rotate: turn && `${turn}deg`,
    "--stroke": `${Math.round(size / 8)}px`,
  } as CSSProperties;
}

/** Decoration behind the app. It stays still while the app scrolls over it. */
export function BackdropShapes() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 hidden overflow-hidden md:block forced-colors:hidden print:hidden"
    >
      {shapes.map((shape, index) => (
        <span
          key={`${shape.edge}-${shape.at}`}
          className={`animate-pop absolute ${kinds[shape.kind]} ${colors[shape.color]}`}
          style={{ ...stagger(index % 7), ...place(shape) }}
        />
      ))}
    </div>
  );
}
