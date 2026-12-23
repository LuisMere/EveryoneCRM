import { Icon } from "@/components/ui/icon";
import { whatsAppUrl } from "@/lib/phone";

const icons = { phone: "phone", email: "mail", whatsapp: "whatsapp" } as const;

type Props = { kind: keyof typeof icons; value: string; onPanel?: boolean };

export function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+*#]/g, "")}`;
}

export function emailHref(email: string): string {
  return `mailto:${encodeURIComponent(email).replace("%40", "@")}`;
}

function linkFor(kind: Props["kind"], value: string): string | null {
  if (kind === "phone") return phoneHref(value);
  if (kind === "email") return emailHref(value);
  return whatsAppUrl(value);
}

/** Calls or writes to the contact with the app the device uses for it. */
export function ContactLink({ kind, value, onPanel = false }: Props) {
  const href = linkFor(kind, value);
  if (!href) return null;
  const isWhatsApp = kind === "whatsapp";

  return (
    <a
      href={href}
      {...(isWhatsApp && { target: "_blank", rel: "noopener noreferrer" })}
      className="group relative flex min-h-11 items-center gap-3 rounded-full"
    >
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-full transition-[filter] duration-150 group-hover:brightness-95 ${onPanel ? "bg-white/15" : "bg-tint text-tint-ink"}`}
      >
        <Icon name={icons[kind]} />
      </span>
      <span className="min-w-0 wrap-anywhere underline-offset-4 group-hover:underline">
        {isWhatsApp ? "Escribir por WhatsApp" : value}
      </span>
    </a>
  );
}
