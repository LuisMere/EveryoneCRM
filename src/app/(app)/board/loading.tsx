import { stages } from "@/features/deals/stages";

export default function Loading() {
  return (
    <div role="status">
      <h1 className="text-4xl font-bold tracking-tight">Tablero</h1>
      <span className="sr-only">Cargando oportunidades…</span>
      <div aria-hidden="true" className="mt-6 animate-pulse overflow-hidden">
        <div className="h-52 rounded-panel bg-panel opacity-60" />
        <div className="mt-6 flex gap-2">
          {stages.map(({ id }) => (
            <div key={id} className="h-80 w-full shrink-0 rounded-[22px] bg-well md:w-auto md:flex-1" />
          ))}
        </div>
      </div>
    </div>
  );
}
