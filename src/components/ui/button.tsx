import type { ComponentProps } from "react";
import { Spinner } from "./spinner";

const variants = {
  primary: "bg-action text-white hover:bg-action-hover",
  secondary: "border border-field-line bg-surface text-ink hover:bg-canvas",
  /** On an indigo panel. */
  panel: "bg-white text-[#3730a3] hover:bg-[#e0e7ff]",
  danger: "bg-urgent-fill text-white hover:brightness-90",
};

export function buttonClass(variant: keyof typeof variants = "primary"): string {
  return `inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-2.5 font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-70 ${variants[variant]}`;
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  pending?: boolean;
};

export function Button({
  variant = "primary",
  pending = false,
  disabled,
  type = "button",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={`${buttonClass(variant)} ${className}`}
      {...props}
    >
      {pending && <Spinner />}
      {children}
    </button>
  );
}
