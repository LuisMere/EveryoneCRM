import Link from "next/link";
import { IconButton } from "@/components/ui/icon-button";
import { StagePill } from "../../deals/components/stage-pill";
import type { Contact } from "../types";
import { ContactLink } from "./contact-link";

type Props = { contact: Contact; onEdit: () => void; onDelete: () => void };

export function ContactCard({ contact, onEdit, onDelete }: Props) {
  const { id, name, company, phone, email, notes, stages } = contact;

  return (
    <li className="relative flex flex-col rounded-card bg-surface p-5 shadow-card transition-shadow duration-150 hover:shadow-lg">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg leading-snug font-semibold wrap-anywhere">
            {/* The link covers the whole card; the other controls sit above it. */}
            <Link
              href={`/contacts/${id}`}
              className="underline-offset-4 after:absolute after:inset-0 after:rounded-card hover:underline"
            >
              {name}
            </Link>
          </h2>
          {company && <p className="text-ink-muted wrap-anywhere">{company}</p>}
        </div>
        <IconButton icon="pencil" label={`Editar a ${name}`} onClick={onEdit} className="relative" />
        <IconButton
          icon="trash"
          label={`Eliminar a ${name}`}
          onClick={onDelete}
          className="relative text-urgent"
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
            {phone && <ContactLink kind="phone" value={phone} />}
            {email && <ContactLink kind="email" value={email} />}
          </div>
        </div>
      )}
    </li>
  );
}
