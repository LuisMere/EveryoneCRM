import { Icon } from "@/components/ui/icon";
import { iconButtonClass } from "@/components/ui/icon-button";
import { whatsAppUrl } from "@/lib/phone";

type Props = { name: string; phone: string; className?: string };

/** Opens the chat with the contact. Nothing when the phone is not complete. */
export function WhatsAppLink({ name, phone, className = "" }: Props) {
  const url = whatsAppUrl(phone);
  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Escribir a ${name} por WhatsApp`}
      title="Escribir por WhatsApp"
      className={`${iconButtonClass} ${className}`}
    >
      <Icon name="whatsapp" className="size-[1.3rem]" />
    </a>
  );
}
