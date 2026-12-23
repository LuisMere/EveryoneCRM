"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Message } from "@/components/ui/message";
import { Toast, type Notice } from "@/components/ui/toast";
import { filterContacts } from "../search";
import type { Contact } from "../types";
import { ContactFormDialog } from "./contact-form-dialog";
import { ContactCard } from "./contact-card";
import { DeleteContactDialog } from "./delete-contact-dialog";

type OpenDialog = { type: "create" } | { type: "edit" | "delete"; contact: Contact } | null;

type ContactsViewProps = {
  contacts: Contact[];
  /** The user comes from the page of a contact they have just deleted. */
  justDeleted?: boolean;
};

export function ContactsView({ contacts, justDeleted = false }: ContactsViewProps) {
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!justDeleted) return;
    // Waits until the page is ready so screen readers announce the message.
    const timer = setTimeout(() => {
      window.history.replaceState(null, "", "/contacts");
      setNotice({ kind: "success", text: "Contacto eliminado." });
      headingRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, [justDeleted]);

  const visible = filterContacts(contacts, query);
  const total = contacts.length === 1 ? "1 contacto" : `${contacts.length} contactos`;

  function open(next: OpenDialog) {
    setNotice(null);
    setDialog(next);
  }

  function finish(message: string, triggerIsGone: boolean) {
    // The page cannot receive focus until the dialog has closed.
    flushSync(() => {
      setDialog(null);
      setNotice({ kind: "success", text: message });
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
            className="text-4xl font-bold tracking-tight focus-visible:outline-none"
          >
            Contactos
          </h1>
          {contacts.length > 0 && <p className="mt-1 text-ink-muted">{total}</p>}
        </div>
        {contacts.length > 0 && (
          <Button className="w-full sm:w-auto" onClick={() => open({ type: "create" })}>
            <Icon name="plus" />
            Nuevo contacto
          </Button>
        )}
      </div>

      <Toast notice={notice} onClose={() => setNotice(null)} />

      {contacts.length === 0 ? (
        <div className="mt-6">
          <Message
            icon="contacts"
            title="Aún no tienes contactos"
            text="Agrega a tu primer cliente. Solo necesitas su nombre; lo demás puedes completarlo después."
          >
            <Button onClick={() => open({ type: "create" })}>Nuevo contacto</Button>
          </Message>
        </div>
      ) : (
        <>
          <div className="relative mt-6 sm:max-w-sm">
            <Icon name="search" className="absolute top-3.5 left-4.5 size-5 text-ink-muted" />
            <input
            ref={searchRef}
            type="search"
            name="contact-search"
            aria-label="Buscar por nombre o empresa"
            placeholder="Buscar por nombre o empresa"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-h-12 w-full rounded-full border border-field-line bg-surface pr-4 pl-12 text-base placeholder:text-ink-muted"
            />
          </div>
          <p role="status" className="sr-only">
            {query.trim() && `Resultados: ${visible.length}`}
          </p>

          <div className="mt-6">
            {visible.length === 0 ? (
              <Message
                icon="search"
                title="Ningún contacto coincide"
                text="Revisa cómo lo escribiste o busca por el nombre de la empresa."
              >
                <Button variant="secondary" onClick={clearSearch}>
                  Limpiar búsqueda
                </Button>
              </Message>
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {visible.map((contact) => (
                  <ContactCard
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
