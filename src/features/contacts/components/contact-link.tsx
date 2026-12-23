import { Icon } from "@/components/ui/icon";

type Props = { kind: "phone" | "email"; value: string; onPanel?: boolean };

/** Calls or writes to the contact with the app the device uses for it. */
export function ContactLink({ kind, value, onPanel = false }: Props) {
  const href =
    kind === "phone"
      ? `tel:${value.replace(/[^\d+*#]/g, "")}`
      : `mailto:${encodeURIComponent(value).replace("%40", "@")}`;

  return (
    <a href={href} className="group relative flex min-h-11 items-center gap-3 rounded-full">
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-full transition-[filter] duration-150 group-hover:brightness-95 ${onPanel ? "bg-white/15" : "bg-tint text-tint-ink"}`}
      >
        <Icon name={kind === "phone" ? "phone" : "mail"} />
      </span>
      <span className="min-w-0 wrap-anywhere underline-offset-4 group-hover:underline">{value}</span>
    </a>
  );
}
