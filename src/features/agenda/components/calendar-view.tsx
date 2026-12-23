"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { EmptySection } from "@/components/ui/section";
import { formatLongDay } from "@/lib/dates";
import { useToday } from "@/lib/use-today";
import {
  groupByDay,
  isCalendarDay,
  monthWeeks,
  periodTitle,
  shiftPeriod,
  weekOf,
  type CalendarView as View,
} from "../calendar";
import type { Agenda } from "../queries";
import type { AgendaTask } from "../types";
import { CalendarSkeleton } from "./calendar-skeleton";
import { DayItemList } from "./day-items";
import { MonthGrid } from "./month-grid";
import { useAgenda } from "./use-agenda";
import { WeekList } from "./week-list";

const views: { id: View; label: string }[] = [
  { id: "month", label: "Mes" },
  { id: "week", label: "Semana" },
];

/** The address keeps the view and the day, so they survive a reload. */
function readPeriod(params: { get: (name: string) => string | null }, today: string) {
  const day = params.get("day");
  const view: View = params.get("view") === "week" ? "week" : "month";
  return { view, day: isCalendarDay(day) ? day : today };
}

export function CalendarView(agenda: Agenda) {
  const params = useSearchParams();
  const today = useToday();
  const { tasks, headingRef, createTask, editTask, completeTask, overlays } = useAgenda(agenda);
  const periodRef = useRef<HTMLHeadingElement>(null);
  const dayRef = useRef<HTMLHeadingElement>(null);

  if (!today) return <CalendarSkeleton />;

  const { view, day } = readPeriod(params, today);
  const itemsOn = groupByDay(tasks, agenda.deals);
  const hasContacts = agenda.contacts.length > 0;
  const days =
    view === "week" ? weekOf(day) : monthWeeks(day).flat().filter((date) => date.slice(0, 7) === day.slice(0, 7));
  const isEmpty = days.every((date) => itemsOn(date).tasks.length + itemsOn(date).deals.length === 0);
  const dayItems = itemsOn(day);

  function show(next: { view: View; day: string }) {
    const query = new URLSearchParams();
    if (next.view === "week") query.set("view", "week");
    if (next.day !== today) query.set("day", next.day);
    window.history.replaceState(null, "", query.size > 0 ? `?${query}` : window.location.pathname);
  }

  function move(step: 1 | -1) {
    // Reads the address itself: two quick clicks can arrive before the page is drawn again.
    const current = readPeriod(new URLSearchParams(window.location.search), today!);
    show({ ...current, day: shiftPeriod(current.view, current.day, step) });
  }

  const complete = (task: AgendaTask) =>
    completeTask(task, true, view === "month" ? dayRef.current : periodRef.current);

  const periodName = view === "month" ? "mes" : "semana";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-4xl font-bold tracking-tight focus-visible:outline-none"
        >
          Calendario
        </h1>
        {hasContacts ? (
          <Button
            className="w-full sm:w-auto"
            onClick={() => createTask(view === "month" ? day : undefined)}
          >
            <Icon name="plus" />
            Nueva tarea
          </Button>
        ) : (
          <Link href="/contacts" className={`${buttonClass()} w-full sm:w-auto`}>
            Agrega primero un contacto
          </Link>
        )}
      </div>

      {overlays}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <h2
          id="calendar-period"
          ref={periodRef}
          tabIndex={-1}
          aria-live="polite"
          className="text-xl font-bold tracking-tight focus-visible:outline-none sm:text-2xl"
        >
          {periodTitle(view, day)}
        </h2>
        <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto">
          <div className="flex items-center gap-1">
            <IconButton icon="back" label={`${view === "month" ? "Mes" : "Semana"} anterior`} onClick={() => move(-1)} />
            <button
              type="button"
              onClick={() => show({ view, day: today })}
              className="min-h-11 rounded-full border border-line px-4 font-semibold transition-colors duration-150 hover:bg-surface"
            >
              Hoy
            </button>
            <IconButton icon="forward" label={`${view === "month" ? "Mes" : "Semana"} siguiente`} onClick={() => move(1)} />
          </div>
          <div role="group" aria-label="Vista" className="flex gap-1 rounded-full bg-well p-1">
            {views.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === view}
                onClick={() => show({ view: id, day })}
                className="min-h-11 rounded-full px-4 font-medium transition-colors duration-150 aria-pressed:bg-action aria-pressed:font-semibold aria-pressed:text-white"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isEmpty && (
        <p className="mt-3 text-ink-muted">
          No hay tareas ni cierres {view === "month" ? "este" : "esta"} {periodName}.
        </p>
      )}

      {view === "week" ? (
        <div className="mt-4">
          <WeekList
            day={day}
            today={today}
            itemsOn={itemsOn}
            onComplete={complete}
            onEdit={editTask}
            onCreate={hasContacts ? createTask : undefined}
          />
        </div>
      ) : (
        <div className="mt-4 grid items-start gap-4 xl:grid-cols-[1fr_19rem]">
          <MonthGrid
            day={day}
            today={today}
            labelledBy="calendar-period"
            itemsOn={itemsOn}
            onSelect={(next) => show({ view, day: next })}
          />
          <section aria-labelledby="calendar-day" className="rounded-[22px] bg-well p-2">
            <h2
              id="calendar-day"
              ref={dayRef}
              tabIndex={-1}
              className="px-2 pt-2 pb-3 text-lg font-semibold first-letter:uppercase focus-visible:outline-none"
            >
              {formatLongDay(day)}
            </h2>
            {dayItems.tasks.length + dayItems.deals.length === 0 ? (
              <EmptySection>Nada para este día.</EmptySection>
            ) : (
              <DayItemList items={dayItems} onComplete={complete} onEdit={editTask} />
            )}
            {hasContacts && (
              <Button variant="secondary" className="mt-3 w-full" onClick={() => createTask(day)}>
                <Icon name="plus" />
                Tarea para este día
              </Button>
            )}
          </section>
        </div>
      )}
    </>
  );
}
