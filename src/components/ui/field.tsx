import type { ComponentProps } from "react";

const controlClass =
  "w-full rounded-xl border border-field-line bg-surface px-3.5 py-2.5 text-base text-ink aria-invalid:border-2 aria-invalid:border-urgent";

type FieldProps = { label: string; name: string; error?: string };

function describe(name: string, error?: string) {
  return {
    id: name,
    name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${name}-error` : undefined,
  };
}

function FieldError({ name, error }: { name: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${name}-error`} className="mt-1.5 text-sm font-medium text-urgent">
      {error}
    </p>
  );
}

function Label({ label, name, required }: { label: string; name: string; required?: boolean }) {
  return (
    <label htmlFor={name} className="mb-1.5 block font-medium">
      {label}
      {required && <span className="font-normal text-ink-muted"> (obligatorio)</span>}
    </label>
  );
}

export function TextField({ label, name, error, ...props }: FieldProps & ComponentProps<"input">) {
  return (
    <div>
      <Label label={label} name={name} required={props.required} />
      <input {...props} {...describe(name, error)} className={`min-h-11 ${controlClass}`} />
      <FieldError name={name} error={error} />
    </div>
  );
}

export function TextAreaField({
  label,
  name,
  error,
  ...props
}: FieldProps & ComponentProps<"textarea">) {
  return (
    <div>
      <Label label={label} name={name} required={props.required} />
      <textarea rows={3} {...props} {...describe(name, error)} className={controlClass} />
      <FieldError name={name} error={error} />
    </div>
  );
}

export function SelectField({ label, name, error, ...props }: FieldProps & ComponentProps<"select">) {
  return (
    <div>
      <Label label={label} name={name} required={props.required} />
      <select {...props} {...describe(name, error)} className={`min-h-11 ${controlClass}`} />
      <FieldError name={name} error={error} />
    </div>
  );
}
