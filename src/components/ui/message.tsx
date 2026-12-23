import type { ReactNode } from "react";

/** Centered message for empty, no-results and error states. */
export function Message({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-card bg-surface px-6 py-14 text-center shadow-card">
      <h2 className="text-xl font-semibold text-balance">{title}</h2>
      <p className="mt-2 mb-6 max-w-md text-ink-muted">{text}</p>
      {children}
    </div>
  );
}
