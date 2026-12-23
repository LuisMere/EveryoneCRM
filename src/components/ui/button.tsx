import type { ComponentProps } from "react";
import { Spinner } from "./spinner";

const variants = {
  primary: "bg-action text-white hover:bg-action-hover",
  secondary: "border border-field-line bg-surface text-ink hover:bg-canvas",
  danger: "bg-urgent-fill text-white hover:brightness-90",
};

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
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-70 ${variants[variant]} ${className}`}
      {...props}
    >
      {pending && <Spinner />}
      {children}
    </button>
  );
}
