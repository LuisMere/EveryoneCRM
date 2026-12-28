"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Message } from "@/components/ui/message";
import { Toast, type Notice } from "@/components/ui/toast";
import { filterContacts, noFilters } from "../search";
import type { Tag } from "../tags";
import type { Contact } from "../types";
import { ContactFormDialog } from "./contact-form-dialog";
import { ContactCard } from "./contact-card";
import { ContactFilterBar } from "./contact-filters";
import { DeleteContactDialog } from "./delete-contact-dialog";
import { DeleteTagDialog, RenameTagDialog, TagManagerDialog, type TagWithCount } from "./tag-dialogs";

type OpenDialog =
  | { type: "create" | "tags" }
  | { type: "edit" | "delete"; contact: Contact }
  | { type: "rename-tag" | "delete-tag"; tag: TagWithCount }
  | null;

type ContactsViewProps = {
  contacts: Contact[];
  tags: Tag[];
  duplicateCount: number;
  /** The user comes from the page of a contact they have just deleted. */
  justDeleted?: boolean;
};

function countContacts(count: number): string {
  return count === 1 ? "1 contacto" : `${count} contactos`;
}

export function ContactsView({ contacts, tags, duplicateCount, justDeleted = false }: ContactsViewProps) {
  const [chosen, setFilters] = useState(noFilters);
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

  // A tag that no longer exists must not keep hiding contacts.
  const filters = { ...chosen, tagIds: chosen.tagIds.filter((id) => tags.some((tag) => tag.id === id)) };
  const isFiltering = filters.query.trim() !== "" || filters.tagIds.length > 0 || filters.stage !== null;
  const visible = filterContacts(contacts, filters);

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

  function clearFilters() {
    setFilters(noFilters);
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
          {contacts.length > 0 && <p className="mt-1 text-ink-muted">{countContacts(contacts.length)}</p>}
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
          {duplicateCount > 0 && (
            <Link
              href="/contacts/duplicates"
              className="mt-5 flex items-center gap-3 rounded-card bg-pink-tint px-4 py-3 text-pink-tint-ink transition-[filter] duration-150 hover:brightness-95"
            >
              <Icon name="merge" className="size-6" />
              <span className="flex-1 font-medium">
                {duplicateCount === 1
                  ? "Hay 1 pareja de contactos que parece repetida"
                  : `Hay ${duplicateCount} parejas de contactos que parecen repetidas`}
              </span>
              <span className="font-semibold underline underline-offset-4">Revisar</span>
            </Link>
          )}

          <ContactFilterBar
            filters={filters}
            tags={tags}
            searchRef={searchRef}
            onChange={setFilters}
            onManageTags={() => open({ type: "tags" })}
          />
          <div className="mt-3 flex flex-wrap items-center gap-x-3">
            <p role="status" className="text-ink-muted">
              {isFiltering && `${visible.length} de ${countContacts(contacts.length)}`}
            </p>
            {isFiltering && visible.length > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="min-h-11 font-semibold text-link underline-offset-4 hover:underline"
              >
                Quitar filtros
              </button>
            )}
          </div>

          <div className="mt-3">
            {visible.length === 0 ? (
              <div className="pt-6">
                <Message
                  icon="search"
                  title="Ningún contacto coincide"
                  text="Revisa cómo lo escribiste, busca por el nombre de la empresa o quita algún filtro."
                >
                  <Button variant="secondary" onClick={clearFilters}>
                    Quitar filtros
                  </Button>
                </Message>
              </div>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {visible.map((contact, index) => (
                  <ContactCard
                    key={contact.id}
                    contact={contact}
                    // While searching, the results must appear at once.
                    order={isFiltering ? undefined : index}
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
          tags={tags}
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
      {dialog?.type === "tags" && (
        <TagManagerDialog
          tags={tags.map((tag) => ({
            ...tag,
            count: contacts.filter((contact) => contact.tags.some(({ id }) => id === tag.id)).length,
          }))}
          onRename={(tag) => setDialog({ type: "rename-tag", tag })}
          onDelete={(tag) => setDialog({ type: "delete-tag", tag })}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === "rename-tag" && (
        <RenameTagDialog
          tag={dialog.tag}
          onClose={() => setDialog(null)}
          onDone={() => finish("Etiqueta cambiada.", true)}
        />
      )}
      {dialog?.type === "delete-tag" && (
        <DeleteTagDialog
          tag={dialog.tag}
          onClose={() => setDialog(null)}
          onDone={() => finish("Etiqueta eliminada.", true)}
        />
      )}
    </>
  );
}
