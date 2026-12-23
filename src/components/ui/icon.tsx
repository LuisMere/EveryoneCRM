const paths = {
  board: "M5 5h3v14H5zM10.5 5h3v9h-3zM16 5h3v11h-3z",
  contacts:
    "M9 11.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M15.5 5.2a3 3 0 0 1 0 5.6M17 14.3c1.9.6 3.1 2.2 3.5 4.7",
  plus: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6 6 18",
  search: "M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM20 20l-4.7-4.7",
  pencil: "m4 20 1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1Z",
  trash: "M5 7h14M10 4h4M7 7l1 12.5h8L17 7",
  phone:
    "M6.5 4h3L11 8 9 9.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4Z",
  mail: "M6 6h12a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 18 18H6a2.5 2.5 0 0 1-2.5-2.5v-7A2.5 2.5 0 0 1 6 6ZM4.5 7.5l7.5 6 7.5-6",
  back: "m14 6-6 6 6 6",
  forward: "m10 6 6 6-6 6",
  today:
    "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4",
  calendar:
    "M8 3.5v3M16 3.5v3M4.5 10h15M7 5h10a2.5 2.5 0 0 1 2.5 2.5V17a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 17V7.5A2.5 2.5 0 0 1 7 5Z",
  flag: "M6 20.5V4M6 5h12l-3 3.75L18 12.5H6",
  tag: "M4.5 5.5a1 1 0 0 1 1-1H11l8.5 8.5-6.5 6.5L4.5 11ZM8.5 8.5h.01",
  whatsapp:
    "m4 20 1.2-3.9A8 8 0 1 1 8 18.8ZM9.3 8.3c-.5 3.2 3 6.7 6.3 6.4l.4-1.7-2-1-.9.9a5 5 0 0 1-2-2l.9-.9-1-2Z",
  merge: "M6 4.5c0 5.5 6 4.5 6 10v5M18 4.5c0 5.5-6 4.5-6 10M9 16.5l3 3 3-3",
  move: "M4 12h11M11 8l4 4-4 4M19.5 5.5v13",
  check: "m5 12.5 4.5 4.5L19 7.5",
  task: "M8 4.5h8a3.5 3.5 0 0 1 3.5 3.5v8a3.5 3.5 0 0 1-3.5 3.5H8A3.5 3.5 0 0 1 4.5 16V8A3.5 3.5 0 0 1 8 4.5ZM8.5 12.5l2.5 2.5 4.5-5.5",
  history: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 7.5V12l3 2",
  note: "M6 4.5h12v10L13 19.5H6zM13 19.5v-5h5M9 9h6",
  new: "m12 3.5 2.1 5.9 5.9 2.1-5.9 2.1-2.1 5.9-2.1-5.9L4 11.5l5.9-2.1L12 3.5Z",
  contacted: "M4 5h16v11h-8.5L7.5 19.5V16H4zM8 10.5h8",
  proposal: "M7 3.5h7l4 4v13H7zM14 3.5v4h4M10 12h5M10 16h5",
  negotiation: "M4 8.5h14l-3.5-3.5M20 15.5H6l3.5 3.5",
  won: "M8 4h8v5a4 4 0 0 1-8 0zM8 5.5H4.5c0 3 1.2 4.8 3.8 5M16 5.5h3.5c0 3-1.2 4.8-3.8 5M12 13v4M8.5 20h7M12 17v3",
  lost: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM9 9l6 6M15 9l-6 6",
} as const;

export type IconName = keyof typeof paths;

/** Decorative: the control or text beside it must carry the name. */
export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
