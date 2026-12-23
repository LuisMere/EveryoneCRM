"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { EmptySection, Section } from "@/components/ui/section";
import { formatDate, formatLongDay } from "@/lib/dates";
import { useToday } from "@/lib/use-today";
import { ContactLine } from "../../contacts/components/contact-line";
import { TaskItem } from "../../tasks/components/task-item";
import type { Agenda } from "../queries";
import { groupToday } from "../today";
import type { AgendaTask } from "../types";
import { ClosingItem } from "./closing-item";
import { NeedsContact } from "./needs-contact";
import { TodaySkeleton } from "./today-skeleton";
import { TodaySummary } from "./today-summary";
import { useAgenda } from "./use-agenda";

export function TodayView(agenda: Agenda) {
  const today = useToday();
  const { tasks, headingRef, createTask, editTask, completeTask, overlays } = useAgenda(agenda);
  const overdueRef = useRef<HTMLHeadingElement>(null);
  const dueRef = useRef<HTMLHeadingElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  if (!today) return <TodaySkeleton />;

  const { overdue, due, done, closings, next } = groupToday(tasks, agenda.deals, today);
  const hasContacts = agenda.contacts.length > 0;

  const taskItem = (task: AgendaTask, isDueToday: boolean) => (
    <TaskItem
      key={task.id}
      task={task}
      hideDate={isDueToday}
      onComplete={() => completeTask(task, true, (isDueToday ? dueRef : overdueRef).current)}
      onEdit={() => editTask(task)}
    >
      <ContactLine contact={task.contact} />
    </TaskItem>
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-4xl font-bold tracking-tight focus-visible:outline-none"
          >
            Hoy
          </h1>
          <p className="mt-1 text-lg text-ink-muted first-letter:uppercase">{formatLongDay(today)}</p>
        </div>
        {hasContacts && (
          <Button className="w-full sm:w-auto" onClick={() => createTask()}>
            <Icon name="plus" />
            Nueva tarea
          </Button>
        )}
      </div>

      {overlays}

      {!hasContacts ? (
        <div className="mt-6">
          <NeedsContact />
        </div>
      ) : (
        <>
          <div className="mt-5">
            <TodaySummary pending={[...overdue, ...due]} doneCount={done.length} />
          </div>

          <div className="mt-11 grid items-start gap-x-4 gap-y-11 lg:grid-cols-2">
            <div className="space-y-11">
              {overdue.length > 0 && (
                <Section icon="history" title="Atrasadas" headingRef={overdueRef}>
                  <ul className="space-y-2">{overdue.map((task) => taskItem(task, false))}</ul>
                </Section>
              )}
              <Section icon="today" title="Para hoy" headingRef={dueRef}>
                {due.length === 0 ? (
                  <EmptySection>
                    <p>{overdue.length > 0 ? "Nada más para hoy." : "No tienes nada pendiente para hoy."}</p>
                    {next && (
                      <p className="mt-2 wrap-anywhere">
                        Lo próximo: <strong className="text-ink">{next.title}</strong>, con{" "}
                        {next.contact.name}, el {formatDate(next.dueDate)}.
                      </p>
                    )}
                  </EmptySection>
                ) : (
                  <ul className="space-y-2">{due.map((task) => taskItem(task, true))}</ul>
                )}
              </Section>
            </div>

            {(closings.length > 0 || done.length > 0) && (
              <div className="space-y-11">
                {closings.length > 0 && (
                  <Section icon="flag" title="Cierres">
                    <ul className="space-y-2">
                      {closings.map((deal) => (
                        <ClosingItem key={deal.id} deal={deal} />
                      ))}
                    </ul>
                  </Section>
                )}
                {done.length > 0 && (
                  <Section icon="check" title="Hechas hoy" headingRef={doneRef}>
                    <ul className="space-y-2">
                      {done.map((task) => (
                        <li key={task.id} className="rounded-card bg-surface p-3.5 shadow-card">
                          <h3 className="font-semibold wrap-anywhere">{task.title}</h3>
                          <p className="text-ink-muted wrap-anywhere">{task.contact.name}</p>
                          <button
                            type="button"
                            onClick={() => completeTask(task, false, doneRef.current)}
                            aria-label={`Devolver a pendientes: ${task.title}`}
                            className="mt-2 min-h-11 rounded-full bg-tint px-4 text-sm font-semibold text-tint-ink transition-[filter] duration-150 hover:brightness-95"
                          >
                            Devolver a pendientes
                          </button>
                        </li>
                      ))}
                    </ul>
                  </Section>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
