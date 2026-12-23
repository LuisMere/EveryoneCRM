import type { Contact } from "../types";

const actionClass =
  "min-h-11 rounded-lg px-3 font-medium transition-colors duration-150 hover:bg-canvas";
const linkClass =
  "inline-flex min-h-11 items-center text-link underline underline-offset-4 wrap-anywhere sm:min-h-8";

type Props = { contact: Contact; onEdit: () => void; onDelete: () => void };

export function ContactRow({ contact, onEdit, onDelete }: Props) {
  const { name, company, phone, email, notes } = contact;

  return (
    <li className="grid gap-x-6 gap-y-2 p-5 sm:grid-cols-[1.2fr_1fr_auto] sm:items-center">
      <div className="min-w-0">
        <h2 className="text-lg font-semibold wrap-anywhere">{name}</h2>
        {company && <p className="text-ink-muted wrap-anywhere">{company}</p>}
        {notes && <p className="mt-1 line-clamp-2 text-sm wrap-anywhere">{notes}</p>}
      </div>

      <div className="flex min-w-0 flex-col items-start">
        {phone && (
          <a href={`tel:${phone.replace(/[^\d+*#]/g, "")}`} className={linkClass}>
            {phone}
          </a>
        )}
        {email && (
          <a href={`mailto:${encodeURIComponent(email).replace("%40", "@")}`} className={linkClass}>
            {email}
          </a>
        )}
      </div>

      <div className="-ml-3 flex sm:ml-0">
        <button type="button" onClick={onEdit} aria-label={`Editar a ${name}`} className={actionClass}>
          Editar
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Eliminar a ${name}`}
          className={`${actionClass} text-urgent`}
        >
          Eliminar
        </button>
      </div>
    </li>
  );
}
