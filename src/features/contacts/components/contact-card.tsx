import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { compactButton, IconButton, iconButtonClass } from "@/components/ui/icon-button";
import { stagger } from "@/components/ui/stagger";
import { StagePill } from "../../deals/components/stage-pill";
import { leadStage, stageFill } from "../../deals/stages";
import type { Contact } from "../types";
import { Avatar } from "./avatar";
import { emailHref, phoneHref } from "./contact-link";
import { TagList } from "./tag-list";
import { WhatsAppLink } from "./whatsapp-link";

type Props = {
  contact: Contact;
  /** Place in the entrance of the list. Without it, the card appears at once. */
  order?: number;
  onEdit: () => void;
  onDelete: () => void;
};

/** A business card: the side has the color of the contact's stage, as on the board. */
export function ContactCard({ contact, order, onEdit, onDelete }: Props) {
  const { id, name, company, phone, email, notes, stages, tags } = contact;
  const stage = leadStage(stages);

  return (
    <li
      style={order === undefined ? undefined : stagger(order)}
      className={`group relative flex overflow-hidden rounded-card bg-surface shadow-card transition-shadow duration-150 hover:shadow-lg ${order === undefined ? "" : "animate-rise"}`}
    >
      <div
        className={`flex w-19 shrink-0 flex-col items-center gap-2.5 pt-3.5 pb-3 ${stage ? stageFill[stage] : "bg-well text-ink-muted"}`}
      >
        <Avatar
          person={contact}
          className="size-13 text-lg ring-2 ring-white/80 transition-transform duration-200 group-hover:scale-108"
        />
        {stage && <Icon name={stage} className="size-5" />}
      </div>

      <div className="flex min-w-0 flex-1 flex-col px-3 py-2.5">
        <div className="flex items-start gap-1">
          <div className="min-w-0 flex-1">
            <h2 className="leading-snug font-semibold wrap-anywhere">
              {/* The link covers the whole card; the other controls sit above it. */}
              <Link
                href={`/contacts/${id}`}
                className="underline-offset-4 after:absolute after:inset-0 after:rounded-card hover:underline"
              >
                {name}
              </Link>
            </h2>
            {company && <p className="text-sm text-ink-muted wrap-anywhere">{company}</p>}
          </div>
          <div className="relative -mt-1 -mr-1 flex">
            <IconButton
              icon="pencil"
              label={`Editar a ${name}`}
              onClick={onEdit}
              className={`border-transparent ${compactButton}`}
            />
            <IconButton
              icon="trash"
              label={`Eliminar a ${name}`}
              onClick={onDelete}
              className={`border-transparent text-urgent ${compactButton}`}
            />
          </div>
        </div>

        {(stages.length > 0 || tags.length > 0) && (
          <div className="mt-2 flex flex-wrap gap-1">
            {stages.length > 0 && (
              <ul aria-label="Etapas de sus oportunidades" className="flex flex-wrap gap-1">
                {stages.map((item) => (
                  <li key={item} className="flex">
                    <StagePill stage={item} small />
                  </li>
                ))}
              </ul>
            )}
            <TagList tags={tags} small />
          </div>
        )}
        {notes && <p className="mt-1.5 line-clamp-1 text-sm text-ink-muted wrap-anywhere">{notes}</p>}

        {(phone || email) && (
          <div className="mt-auto flex flex-wrap items-center gap-1 pt-1.5">
            {phone && (
              <a
                href={phoneHref(phone)}
                className="relative mr-auto flex min-h-11 items-center gap-1.5 text-sm font-medium text-link underline-offset-4 wrap-anywhere hover:underline pointer-fine:min-h-9"
              >
                <Icon name="phone" className="size-4" />
                {phone}
              </a>
            )}
            {phone && <WhatsAppLink name={name} phone={phone} className={`relative ${compactButton}`} />}
            {email && (
              <a
                href={emailHref(email)}
                aria-label={`Escribir un correo a ${name}`}
                title={`Escribir a ${email}`}
                className={`relative ${iconButtonClass} ${compactButton}`}
              >
                <Icon name="mail" className="size-[1.15rem]" />
              </a>
            )}
          </div>
        )}
      </div>
    </li>
  );
}
