import type { ComponentProps } from "react";
import { Icon, type IconName } from "./icon";

type IconButtonProps = Omit<ComponentProps<"button">, "children"> & {
  icon: IconName;
  /** Read by screen readers and shown on hover. */
  label: string;
};

/** Also for links that look like these buttons. */
export const iconButtonClass =
  "grid size-11 shrink-0 place-items-center rounded-full border border-line transition-colors duration-150 hover:bg-canvas";

/** Smaller inside cards when there is a mouse. Fingers keep the full size. */
export const compactButton = "pointer-fine:size-9";

export function IconButton({ icon, label, className = "", ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`${iconButtonClass} ${className}`}
      {...props}
    >
      <Icon name={icon} className="size-[1.15rem]" />
    </button>
  );
}
