import { stages } from "@/features/deals/stages";

export default function Loading() {
  return (
    <div role="status">
      <h1 className="text-3xl font-bold tracking-tight">Tablero</h1>
      <span className="sr-only">Cargando oportunidades…</span>
      <div aria-hidden="true" className="mt-12 flex animate-pulse gap-4 overflow-hidden">
        {stages.map(({ id }) => (
          <div key={id} className="w-full shrink-0 space-y-3 md:w-60 md:shrink">
            <div className="h-6 w-28 rounded bg-line" />
            <div className="h-32 rounded-card bg-surface shadow-card" />
            <div className="h-32 rounded-card bg-surface shadow-card" />
          </div>
        ))}
      </div>
    </div>
  );
}
