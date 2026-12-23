"use client";

import Link from "next/link";
import { startTransition, useEffect, useOptimistic, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { Icon } from "@/components/ui/icon";
import { Toast, type Notice } from "@/components/ui/toast";
import { localDay } from "@/lib/dates";
import { deleteActivity } from "../../activities/actions";
import { ActivityFormDialog } from "../../activities/components/activity-form-dialog";
import { activityLabel, type Activity } from "../../activities/types";
import { formatAmount } from "../../deals/amount";
import { StagePill } from "../../deals/components/stage-pill";
import { deleteTask, setTaskCompletion } from "../../tasks/actions";
import { TaskFormDialog } from "../../tasks/components/task-form-dialog";
import { TaskItem } from "../../tasks/components/task-item";
import { completeTask, pendingTasks } from "../../tasks/pending";
import type { Task } from "../../tasks/types";
import { buildHistory } from "../history";
import type { ContactDetail } from "../types";
import { ContactFormDialog } from "./contact-form-dialog";
import { ContactLink } from "./contact-link";
import { ContactSection, EmptySection } from "./contact-section";
import { DeleteContactDialog } from "./delete-contact-dialog";
import { HistoryItem } from "./history-item";

type OpenDialog =
  | { type: "edit-contact" | "delete-contact" }
  | { type: "activity"; activity?: Activity }
  | { type: "delete-activity"; activity: Activity }
  | { type: "task"; task?: Task }
  | { type: "delete-task"; task: Task }
  | null;

const panelButtonClass =
  "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-white/15 px-4 font-semibold transition-colors duration-150 hover:bg-white/25";

export function ContactDetailView({ contact }: { contact: ContactDetail }) {
  const { id, name, company, phone, email, notes, deals, activities } = contact;
  // Shows a change at once. If saving fails, React goes back to `contact.tasks`.
  const [tasks, showCompletion] = useOptimistic(contact.tasks, completeTask);
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const tasksRef = useRef<HTMLHeadingElement>(null);
  const historyRef = useRef<HTMLHeadingElement>(null);

  const pending = pendingTasks(tasks);
  const history = buildHistory(activities, tasks);

  // After a failed change the item is drawn again, so the focused element may be gone.
  useEffect(() => {
    if (notice?.kind === "error" && document.activeElement === document.body) {
      titleRef.current?.focus();
    }
  }, [notice]);

  function open(next: OpenDialog) {
    setNotice(null);
    setDialog(next);
  }

  /** `focus` is for when the button that opened the dialog is gone. */
  function finish(text: string, focus?: RefObject<HTMLHeadingElement | null>) {
    // The page cannot receive focus until the dialog has closed.
    flushSync(() => {
      setDialog(null);
      setNotice({ kind: "success", text });
    });
    focus?.current?.focus();
  }

  function setCompletion(task: Task, completedOn: string | null) {
    const change = { id: task.id, completedOn };
    setNotice(null);
    startTransition(async () => {
      showCompletion(change);
      let error: string | null = null;
      try {
        const result = await setTaskCompletion(change);
        if (!result.ok) error = result.error;
      } catch {
        error = "No se pudo cambiar la tarea. Revisa tu conexión; volvió a su lugar.";
      }
      startTransition(() => {
        setNotice(
          error
            ? { kind: "error", text: error }
            : {
                kind: "success",
                text: completedOn ? "Tarea hecha. Está en el historial." : "La tarea volvió a pendientes.",
              },
        );
      });
    });
    // The item moves to the other section, so its button disappears.
    (completedOn ? tasksRef : historyRef).current?.focus();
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
      <div className="mt-1 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1
            ref={titleRef}
            tabIndex={-1}
            className="text-4xl font-bold tracking-tight wrap-anywhere focus-visible:outline-none"
          >
            {name}
          </h1>
          {company && <p className="mt-1 text-lg text-ink-muted wrap-anywhere">{company}</p>}
        </div>
        <Button className="w-full sm:w-auto" onClick={() => open({ type: "activity" })}>
          <Icon name="plus" />
          Registrar actividad
        </Button>
      </div>

      <Toast notice={notice} onClose={() => setNotice(null)} />

      <div className="mt-5 grid gap-x-4 gap-y-11 lg:grid-cols-[17rem_1fr_1fr] lg:grid-rows-[auto_1fr]">
        <section
          aria-label="Datos del contacto"
          className="on-panel bg-panel rounded-panel p-5 text-white shadow-card lg:mt-6"
        >
          {phone && <ContactLink kind="phone" value={phone} onPanel />}
          {email && <ContactLink kind="email" value={email} onPanel />}
          {notes && (
            <p className="mt-3 rounded-[18px] bg-white/10 px-4 py-3 wrap-anywhere whitespace-pre-line first:mt-0">
              {notes}
            </p>
          )}
          {!phone && !email && !notes && <p>Aún no guardaste su teléfono, correo ni notas.</p>}
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={() => open({ type: "edit-contact" })} className={panelButtonClass}>
              Editar
            </button>
            <button type="button" onClick={() => open({ type: "delete-contact" })} className={panelButtonClass}>
              Eliminar
            </button>
          </div>
        </section>

        <ContactSection
          icon="task"
          title="Tareas pendientes"
          headingRef={tasksRef}
          className="lg:row-span-2 lg:mt-6"
        >
          {pending.length === 0 ? (
            <EmptySection>Nada pendiente. Anota lo próximo que harás con este contacto.</EmptySection>
          ) : (
            <ul className="space-y-2">
              {pending.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onComplete={() => setCompletion(task, localDay(new Date()))}
                  onEdit={() => open({ type: "task", task })}
                />
              ))}
            </ul>
          )}
          <Button variant="secondary" className="mt-3 w-full" onClick={() => open({ type: "task" })}>
            <Icon name="plus" />
            Nueva tarea
          </Button>
        </ContactSection>

        <ContactSection
          icon="history"
          title="Historial"
          headingRef={historyRef}
          className="lg:row-span-2 lg:mt-6"
        >
          {history.length === 0 ? (
            <EmptySection>
              <p>Aún no hay nada. Registra tu última llamada, correo o reunión.</p>
              <Button variant="secondary" className="mt-4" onClick={() => open({ type: "activity" })}>
                Registrar actividad
              </Button>
            </EmptySection>
          ) : (
            <ul className="space-y-2">
              {history.map((entry) => (
                <HistoryItem
                  key={entry.kind === "task" ? entry.task.id : entry.activity.id}
                  entry={entry}
                  onEdit={(activity) => open({ type: "activity", activity })}
                  onReopen={(task) => setCompletion(task, null)}
                />
              ))}
            </ul>
          )}
        </ContactSection>

        <ContactSection icon="board" title="Oportunidades" className="self-start">
          {deals.length === 0 ? (
            <EmptySection>Sin oportunidades con este contacto.</EmptySection>
          ) : (
            <ul className="space-y-2">
              {deals.map((deal) => (
                <li key={deal.id} className="rounded-card bg-surface p-3.5 shadow-card">
                  <h3 className="font-semibold wrap-anywhere">{deal.title}</h3>
                  <p className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    {deal.amount !== null && (
                      <span className="text-lg font-bold tracking-tight tabular-nums">
                        {formatAmount(deal.amount)}
                      </span>
                    )}
                    <StagePill stage={deal.stage} />
                  </p>
                </li>
              ))}
            </ul>
          )}
        </ContactSection>
      </div>

      {dialog?.type === "edit-contact" && (
        <ContactFormDialog
          contact={contact}
          onClose={() => setDialog(null)}
          onSaved={() => finish("Cambios guardados.")}
        />
      )}
      {dialog?.type === "delete-contact" && (
        <DeleteContactDialog contact={contact} leavePage onClose={() => setDialog(null)} />
      )}
      {dialog?.type === "activity" && (
        <ActivityFormDialog
          contactId={id}
          activity={dialog.activity}
          onClose={() => setDialog(null)}
          onDelete={() =>
            dialog.activity && setDialog({ type: "delete-activity", activity: dialog.activity })
          }
          onSaved={() =>
            dialog.activity
              ? finish("Cambios guardados.")
              : finish("Actividad guardada.", history.length === 0 ? historyRef : undefined)
          }
        />
      )}
      {dialog?.type === "delete-activity" && (
        <ConfirmDeleteDialog
          title="Eliminar actividad"
          confirmLabel="Eliminar actividad"
          onConfirm={() => deleteActivity(dialog.activity.id)}
          onClose={() => setDialog(null)}
          onDeleted={() => finish("Actividad eliminada.", historyRef)}
        >
          Vas a eliminar del historial:{" "}
          <strong>
            {activityLabel(dialog.activity.type)}, {dialog.activity.description}
          </strong>
          .
        </ConfirmDeleteDialog>
      )}
      {dialog?.type === "task" && (
        <TaskFormDialog
          contactId={id}
          task={dialog.task}
          onClose={() => setDialog(null)}
          onDelete={() => dialog.task && setDialog({ type: "delete-task", task: dialog.task })}
          onSaved={() => finish(dialog.task ? "Cambios guardados." : "Tarea guardada.")}
        />
      )}
      {dialog?.type === "delete-task" && (
        <ConfirmDeleteDialog
          title="Eliminar tarea"
          confirmLabel="Eliminar tarea"
          onConfirm={() => deleteTask(dialog.task.id)}
          onClose={() => setDialog(null)}
          onDeleted={() => finish("Tarea eliminada.", tasksRef)}
        >
          Vas a eliminar la tarea <strong>{dialog.task.title}</strong>.
        </ConfirmDeleteDialog>
      )}
    </>
  );
}
