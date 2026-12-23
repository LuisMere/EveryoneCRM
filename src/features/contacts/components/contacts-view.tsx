"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { Message } from "@/components/ui/message";
import { filterContacts } from "../search";
import type { Contact } from "../types";
import { ContactFormDialog } from "./contact-form-dialog";
import { ContactRow } from "./contact-row";
import { DeleteContactDialog } from "./delete-contact-dialog";

type OpenDialog = { type: "create" } | { type: "edit" | "delete"; contact: Contact } | null;

export function ContactsView({ contacts }: { contacts: Contact[] }) {
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [status, setStatus] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const visible = filterContacts(contacts, query);
  const total = contacts.length === 1 ? "1 contacto" : `${contacts.length} contactos`;

  function open(next: OpenDialog) {
    setStatus("");
    setDialog(next);
  }

  function finish(message: string, triggerIsGone: boolean) {
    // The page cannot receive focus until the dialog has closed.
    flushSync(() => {
      setDialog(null);
      setStatus(message);
    });
    if (triggerIsGone) headingRef.current?.focus();
  }

  function clearSearch() {
    setQuery("");
    searchRef.current?.focus();
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-3xl font-bold tracking-tight focus-visible:outline-none"
          >
            Contactos
          </h1>
          {contacts.length > 0 && <p className="mt-1 text-ink-muted">{total}</p>}
        </div>
        {contacts.length > 0 && (
          <Button className="w-full sm:w-auto" onClick={() => open({ type: "create" })}>
            Nuevo contacto
          </Button>
        )}
      </div>

      <p role="status" className="mt-4 font-medium text-link empty:hidden">
        {status}
      </p>

      {contacts.length === 0 ? (
        <div className="mt-6">
          <Message
            title="Aún no tienes contactos"
            text="Agrega a tu primer cliente. Solo necesitas su nombre; lo demás puedes completarlo después."
          >
            <Button onClick={() => open({ type: "create" })}>Nuevo contacto</Button>
          </Message>
        </div>
      ) : (
        <>
          <input
            ref={searchRef}
            type="search"
            name="contact-search"
            aria-label="Buscar por nombre o empresa"
            placeholder="Buscar por nombre o empresa"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="mt-6 min-h-11 w-full rounded-xl border border-field-line bg-surface px-3.5 text-base placeholder:text-ink-muted sm:max-w-sm"
          />
          <p role="status" className="sr-only">
            {query.trim() && `Resultados: ${visible.length}`}
          </p>

          <div className="mt-6">
            {visible.length === 0 ? (
              <Message
                title="Ningún contacto coincide"
                text="Revisa cómo lo escribiste o busca por el nombre de la empresa."
              >
                <Button variant="secondary" onClick={clearSearch}>
                  Limpiar búsqueda
                </Button>
              </Message>
            ) : (
              <ul className="divide-y divide-line rounded-card bg-surface shadow-card">
                {visible.map((contact) => (
                  <ContactRow
                    key={contact.id}
                    contact={contact}
                    onEdit={() => open({ type: "edit", contact })}
                    onDelete={() => open({ type: "delete", contact })}
                  />
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      {(dialog?.type === "create" || dialog?.type === "edit") && (
        <ContactFormDialog
          contact={dialog.type === "edit" ? dialog.contact : undefined}
          onClose={() => setDialog(null)}
          onSaved={() =>
            finish(
              dialog.type === "edit" ? "Cambios guardados." : "Contacto guardado.",
              contacts.length === 0,
            )
          }
        />
      )}
      {dialog?.type === "delete" && (
        <DeleteContactDialog
          contact={dialog.contact}
          onClose={() => setDialog(null)}
          onDeleted={() => finish("Contacto eliminado.", true)}
        />
      )}
    </>
  );
}
