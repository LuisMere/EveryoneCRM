"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { flushSync } from "react-dom";
import { Button, buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Message } from "@/components/ui/message";
import { Toast, type Notice } from "@/components/ui/toast";
import { markAsDistinct } from "../actions";
import { describeReasons, pairKey, type DuplicatePair } from "../duplicates";
import type { DuplicateContact } from "../types";
import { Avatar } from "./avatar";
import { MergeDialog } from "./merge-dialog";
import { TagList } from "./tag-list";

type Pair = DuplicatePair<DuplicateContact>;

function ContactSummary({ contact }: { contact: DuplicateContact }) {
  const { id, name, company, phone, email, tags } = contact;
  return (
    <div className="min-w-0 rounded-card bg-canvas p-3.5">
      <Avatar person={contact} className="mb-2 size-11" />
      <h3 className="font-semibold wrap-anywhere">
        <Link href={`/contacts/${id}`} className="inline-block py-0.5 underline-offset-4 hover:underline">
          {name}
        </Link>
      </h3>
      {[company, phone, email].map(
        (text, index) =>
          text && (
            <p key={index} className="text-ink-muted wrap-anywhere">
              {text}
            </p>
          ),
      )}
      <TagList tags={tags} className="mt-2" />
    </div>
  );
}

export function DuplicatesView({ pairs, total }: { pairs: Pair[]; total: number }) {
  const [merging, setMerging] = useState<Pair | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);

  function dismiss({ first, second }: Pair) {
    setNotice(null);
    setSavingKey(pairKey(first.id, second.id));
    startTransition(async () => {
      let error: string | null = null;
      try {
        const result = await markAsDistinct(first.id, second.id);
        if (!result.ok) error = result.error;
      } catch {
        error = "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.";
      }
      setNotice(
        error
          ? { kind: "error", text: error }
          : { kind: "success", text: "Listo. No volveremos a sugerir esta pareja." },
      );
      if (!error) headingRef.current?.focus();
    });
  }

  return (
    <>
      <Link
        href="/contacts"
        className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-full pr-4 pl-2 font-medium text-link hover:underline"
      >
        <Icon name="back" />
        Contactos
      </Link>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="mt-1 text-4xl font-bold tracking-tight focus-visible:outline-none"
      >
        Contactos repetidos
      </h1>

      <Toast notice={notice} onClose={() => setNotice(null)} />

      {pairs.length === 0 ? (
        <div className="mt-6">
          <Message
            icon="check"
            title="No hay contactos repetidos"
            text="Cuando dos contactos compartan teléfono, correo o nombre, los verás aquí."
          >
            <Link href="/contacts" className={buttonClass()}>
              Ir a Contactos
            </Link>
          </Message>
        </div>
      ) : (
        <>
          <p className="mt-2 max-w-2xl text-lg text-ink-muted">
            Únelos si son la misma persona. Sus oportunidades, tareas e historial quedarán juntos.
          </p>
          <ul className="mt-6 grid items-start gap-4 xl:grid-cols-2">
            {pairs.map((pair) => {
              const { first, second, reasons } = pair;
              const key = pairKey(first.id, second.id);
              const isSaving = pending && savingKey === key;
              return (
                <li key={key} className="rounded-panel bg-surface p-4 shadow-card">
                  <h2 className="px-1 font-semibold first-letter:uppercase">{describeReasons(reasons)}</h2>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <ContactSummary contact={first} />
                    <ContactSummary contact={second} />
                  </div>
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row-reverse">
                    <Button
                      disabled={pending}
                      onClick={() => {
                        setNotice(null);
                        setMerging(pair);
                      }}
                    >
                      <Icon name="merge" />
                      Unir
                      <span className="sr-only">
                        {" "}
                        {first.name} y {second.name}
                      </span>
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={pending}
                      pending={isSaving}
                      onClick={() => dismiss(pair)}
                    >
                      Son personas distintas
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
          {total > pairs.length && (
            <p className="mt-5 text-ink-muted">
              Quedan {total - pairs.length} más. Aparecerán cuando resuelvas estas.
            </p>
          )}
        </>
      )}

      {merging && (
        <MergeDialog
          pair={merging}
          onClose={() => setMerging(null)}
          onMerged={(name) => {
            // The page cannot receive focus until the dialog has closed.
            flushSync(() => {
              setMerging(null);
              setNotice({ kind: "success", text: `${name} quedó en un solo contacto.` });
            });
            headingRef.current?.focus();
          }}
        />
      )}
    </>
  );
}
