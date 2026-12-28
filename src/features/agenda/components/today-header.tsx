import Link from "next/link";
import type { ReactNode, Ref } from "react";
import { Icon } from "@/components/ui/icon";
import { stagger } from "@/components/ui/stagger";
import { dayParts, formatLongDay } from "@/lib/dates";
import { Avatar } from "../../contacts/components/avatar";
import { dayStops, describeDay, type DayStop, type TodayGroups } from "../today";

/** The shape of the header, shared with its loading state. */
export function TodayPanel({ leaf, children }: { leaf?: ReactNode; children: ReactNode }) {
  return (
    <div className="on-panel bg-panel rounded-panel p-4 text-white shadow-card md:p-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
        <div className="h-28 w-24 shrink-0 -rotate-3">{leaf}</div>
        {children}
      </div>
    </div>
  );
}

function CalendarLeaf({ date }: { date: string }) {
  const { weekday, day, month } = dayParts(date);
  return (
    // A new day drops a new leaf.
    <div
      key={date}
      aria-hidden="true"
      className="animate-leaf flex h-full flex-col overflow-hidden rounded-[18px] bg-white text-center text-[#1e1b4b] shadow-xl"
    >
      <p className="bg-pink-panel py-1 text-sm font-semibold text-pink-ink first-letter:uppercase">{weekday}</p>
      <p className="flex-1 pt-1.5 text-5xl leading-none font-bold tracking-tighter tabular-nums">{day}</p>
      <p className="pb-2 text-xs font-medium">{month}</p>
    </div>
  );
}

/** One stop per task, with the face of its contact. The line fills up as they get done. */
function DayRoute({ stops }: { stops: DayStop[] }) {
  return (
    <ol aria-hidden="true" className="flex items-center">
      {stops.map(({ task, done }, index) => {
        const isNext = !done && (index === 0 || stops[index - 1].done);
        return (
          <li key={task.id} className={`flex items-center ${index > 0 ? "min-w-0 flex-1" : ""}`}>
            {index > 0 && (
              <span className="animate-draw h-1 min-w-2 flex-1 origin-left bg-white/25" style={stagger(index)}>
                <span
                  className={`block h-full origin-left bg-[#f9a8d4] transition-transform duration-300 ease-out ${stops[index - 1].done ? "" : "scale-x-0"}`}
                />
              </span>
            )}
            <span className="animate-pop relative shrink-0" style={stagger(index)}>
              <Avatar
                person={task.contact}
                className={`size-10 text-sm ring-3 transition-shadow duration-300 sm:size-12 ${done ? "ring-[#f9a8d4]" : isNext ? "ring-white" : "ring-white/25"}`}
              />
              {done && (
                <span className="animate-pop absolute -right-1.5 -bottom-1.5 grid size-5.5 place-items-center rounded-full bg-[#f9a8d4] text-pink-ink">
                  <Icon name="check" className="size-4" />
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

type Props = {
  today: string;
  groups: Pick<TodayGroups, "overdue" | "due" | "done">;
  headingRef: Ref<HTMLHeadingElement>;
  /** Without contacts there is nothing to count yet. */
  hasContacts: boolean;
  /** The main action of the page. */
  action: ReactNode;
};

/** The day at a glance: the date, what is left, where to start and how far it has gone. */
export function TodayHeader({ today, groups, headingRef, hasContacts, action }: Props) {
  const { overdue, due, done } = groups;
  const pending = [...overdue, ...due];
  const total = pending.length + done.length;
  const first = pending[0];

  return (
    <TodayPanel leaf={<CalendarLeaf date={today} />}>
      <div className="min-w-0 flex-1">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-4xl font-bold tracking-tight focus-visible:outline-none sm:text-5xl"
        >
          Hoy
        </h1>
        <p className="sr-only">{formatLongDay(today)}</p>
        {hasContacts && <p className="mt-1 text-lg leading-snug text-balance">{describeDay(groups)}</p>}
      </div>
      {action}

      {total > 0 && (
        <section
          aria-label="Resumen de hoy"
          className="flex basis-full flex-col gap-5 rounded-[20px] bg-white/10 p-4 lg:flex-row lg:items-center lg:gap-10 lg:px-5"
        >
          {/* When a task gets done, the next one takes its place. */}
          <div key={first?.id ?? "done"} className="animate-rise flex min-w-0 flex-1 items-center gap-4">
            {first ? (
              <>
                <Avatar eager person={first.contact} className="size-14 text-lg sm:size-16" />
                <div className="min-w-0">
                  <p className="text-sm">{done.length > 0 ? "Sigue con" : "Empieza por"}</p>
                  <p className="text-lg leading-snug font-bold text-balance wrap-anywhere sm:text-2xl">{first.title}</p>
                  <Link
                    href={`/contacts/${first.contact.id}`}
                    className="-my-1 inline-block py-1 underline-offset-4 wrap-anywhere hover:underline"
                  >
                    {first.contact.name}
                  </Link>
                </div>
              </>
            ) : (
              <>
                <span className="bg-pink-panel grid size-14 shrink-0 place-items-center rounded-full text-pink-ink sm:size-16">
                  <Icon name="check" className="size-8" />
                </span>
                <p className="text-xl font-bold sm:text-2xl">Todo al día</p>
              </>
            )}
          </div>
          <div className="lg:w-2/5 lg:max-w-md">
            <DayRoute stops={dayStops(done, pending)} />
            <p className="mt-3 text-sm font-medium tabular-nums">
              {done.length} de {total} {total === 1 ? "hecha" : "hechas"}
            </p>
          </div>
        </section>
      )}
    </TodayPanel>
  );
}
