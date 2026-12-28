"use client";

import { useEffect, useEffectEvent } from "react";
import { Icon } from "./icon";

export type Notice = { kind: "success" | "error"; text: string } | null;

/** Floating message. Confirmations leave on their own; errors stay until closed. */
export function Toast({ notice, onClose }: { notice: Notice; onClose: () => void }) {
  const close = useEffectEvent(onClose);

  useEffect(() => {
    if (notice?.kind !== "success") return;
    const timer = setTimeout(() => close(), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-24 z-30 flex justify-center md:bottom-8">
      <div
        className={
          notice
            ? "animate-rise pointer-events-auto flex max-w-lg items-center gap-2 rounded-3xl border border-frame-line bg-surface/90 py-1.5 pr-1.5 pl-5 font-medium shadow-2xl backdrop-blur-xl"
            : undefined
        }
      >
        {/* Both live regions stay in the page so screen readers notice the change. */}
        <p role="status">{notice?.kind === "success" && notice.text}</p>
        <p role="alert" className="text-urgent">
          {notice?.kind === "error" && notice.text}
        </p>
        {notice && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar aviso"
            className="grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-150 hover:bg-canvas"
          >
            <Icon name="close" className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}
