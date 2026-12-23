"use client";

import { MotionConfig, motion } from "motion/react";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

type DialogProps = {
  title: string;
  /** While true, Escape does not close the dialog. */
  locked?: boolean;
  onClose: () => void;
  children: ReactNode;
};

/** Render it only while open. The native dialog keeps focus inside and returns it on close. */
export function Dialog({ title, locked = false, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    // Closing before the node is removed is what gives focus back to the trigger.
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!locked) onClose();
      }}
      onClose={() => {
        // Browsers can force a close. Ignore the event if the dialog has been reopened.
        if (!ref.current?.open) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg bg-transparent text-ink backdrop:bg-[#1e1b4b]/50 backdrop:backdrop-blur-sm"
    >
      <MotionConfig reducedMotion="user">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="rounded-panel border border-white/30 bg-surface/90 p-5 shadow-2xl sm:p-7"
        >
          <h2 id={titleId} className="text-2xl font-bold tracking-tight">
            {title}
          </h2>
          {children}
        </motion.div>
      </MotionConfig>
    </dialog>
  );
}
