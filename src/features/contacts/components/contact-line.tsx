import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { compactButton, iconButtonClass } from "@/components/ui/icon-button";
import { Avatar, type Person } from "./avatar";
import { phoneHref } from "./contact-link";
import { WhatsAppLink } from "./whatsapp-link";

type Props = { contact: Person & { id: string; phone: string | null } };

/** Who a task or a deal is with, and the quick ways to reach them. */
export function ContactLine({ contact }: Props) {
  const { id, name, phone } = contact;
  return (
    <div className="flex flex-wrap items-center gap-1">
      <Link
        href={`/contacts/${id}`}
        className="flex min-h-11 min-w-24 flex-1 items-center gap-2 text-sm font-medium text-link underline-offset-4 wrap-anywhere hover:underline pointer-fine:min-h-9"
      >
        <Avatar person={contact} className="size-8 text-xs" />
        {name}
      </Link>
      {phone && (
        <div className="flex gap-1">
          <a
            href={phoneHref(phone)}
            aria-label={`Llamar a ${name}`}
            title={`Llamar: ${phone}`}
            className={`${iconButtonClass} ${compactButton}`}
          >
            <Icon name="phone" className="size-[1.15rem]" />
          </a>
          <WhatsAppLink name={name} phone={phone} className={compactButton} />
        </div>
      )}
    </div>
  );
}
