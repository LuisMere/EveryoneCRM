import type { ReactNode } from "react";
import { Icon, type IconName } from "./icon";

type MessageProps = { icon: IconName; title: string; text: string; children?: ReactNode };

/** Centered message for empty, no-results and error states. */
export function Message({ icon, title, text, children }: MessageProps) {
  return (
    <div className="relative mt-8 flex flex-col items-center rounded-card bg-surface px-6 pt-14 pb-12 text-center shadow-card">
      <span className="bg-panel absolute -top-7 grid size-14 place-items-center rounded-[18px] text-white shadow-card">
        <Icon name={icon} className="size-6" />
      </span>
      <h2 className="text-2xl font-bold tracking-tight text-balance">{title}</h2>
      <p className="mt-2 mb-6 max-w-md text-ink-muted">{text}</p>
      {children}
    </div>
  );
}
