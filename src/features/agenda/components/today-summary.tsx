import type { AgendaTask } from "../types";

type Props = { pending: AgendaTask[]; doneCount: number };

/** How much is left and where to start. */
export function TodaySummary({ pending, doneCount }: Props) {
  const total = pending.length + doneCount;
  const first = pending[0];

  return (
    <section
      aria-label="Resumen de hoy"
      className="bg-panel flex items-center gap-3 rounded-panel p-3.5 text-white shadow-card sm:gap-6 sm:p-4 md:p-5"
    >
      <div className="shrink-0 self-stretch rounded-[20px] bg-white/10 px-4 py-3 sm:min-w-44 sm:px-5 sm:py-4">
        <p className="font-medium">Por hacer</p>
        <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums">{pending.length}</p>
      </div>
      <div className="min-w-0 flex-1 px-1">
        {first ? (
          <>
            <p>Empieza por</p>
            <p className="text-lg leading-snug font-bold wrap-anywhere sm:text-2xl">{first.title}</p>
            <p className="wrap-anywhere">{first.contact.name}</p>
          </>
        ) : (
          <p className="text-xl leading-snug font-bold sm:text-2xl">Todo al día</p>
        )}
        {total > 0 && (
          <div className="mt-3 flex items-center gap-3">
            <span aria-hidden="true" className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/20">
              <span
                className="block h-full rounded-full bg-[#f9a8d4] transition-[width] duration-300 ease-out"
                style={{ width: `${(doneCount / total) * 100}%` }}
              />
            </span>
            <span className="text-sm font-medium tabular-nums">
              {doneCount} de {total} hechas
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
