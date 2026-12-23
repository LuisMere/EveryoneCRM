import { Icon, type IconName } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { StagePill } from "../../deals/components/stage-pill";
import type { Contact } from "../types";

function ContactLink({ href, icon, text }: { href: string; icon: IconName; text: string }) {
  return (
    <a href={href} className="group flex min-h-11 items-center gap-3 rounded-full">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-tint text-tint-ink transition-[filter] duration-150 group-hover:brightness-95">
        <Icon name={icon} />
      </span>
      <span className="min-w-0 wrap-anywhere underline-offset-4 group-hover:underline">{text}</span>
    </a>
  );
}

type Props = { contact: Contact; onEdit: () => void; onDelete: () => void };

export function ContactCard({ contact, onEdit, onDelete }: Props) {
  const { name, company, phone, email, notes, stages } = contact;

  return (
    <li className="flex flex-col rounded-card bg-surface p-5 shadow-card">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg leading-snug font-semibold wrap-anywhere">{name}</h2>
          {company && <p className="text-ink-muted wrap-anywhere">{company}</p>}
        </div>
        <IconButton icon="pencil" label={`Editar a ${name}`} onClick={onEdit} />
        <IconButton
          icon="trash"
          label={`Eliminar a ${name}`}
          onClick={onDelete}
          className="text-urgent"
        />
      </div>

      {stages.length > 0 && (
        <ul aria-label="Etapas de sus oportunidades" className="mt-3 flex flex-wrap gap-1.5">
          {stages.map((stage) => (
            <li key={stage} className="flex">
              <StagePill stage={stage} />
            </li>
          ))}
        </ul>
      )}
      {notes && <p className="mt-3 line-clamp-3 text-sm wrap-anywhere">{notes}</p>}

      {(phone || email) && (
        <div className="mt-auto pt-4">
          <div className="border-t border-line pt-3">
            {phone && (
              <ContactLink href={`tel:${phone.replace(/[^\d+*#]/g, "")}`} icon="phone" text={phone} />
            )}
            {email && (
              <ContactLink
                href={`mailto:${encodeURIComponent(email).replace("%40", "@")}`}
                icon="mail"
                text={email}
              />
            )}
          </div>
        </div>
      )}
    </li>
  );
}
