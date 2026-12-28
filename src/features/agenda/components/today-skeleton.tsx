import { TodayPanel } from "./today-header";

export function TodaySkeleton() {
  return (
    <div role="status">
      <TodayPanel leaf={<div className="h-full rounded-[18px] bg-white/20" />}>
        <h1 className="flex-1 text-4xl font-bold tracking-tight sm:text-5xl">Hoy</h1>
        <div className="h-24 basis-full rounded-[20px] bg-white/10" />
      </TodayPanel>
      <span className="sr-only">Cargando tus tareas…</span>
      <div aria-hidden="true" className="mt-11 grid animate-pulse gap-x-4 gap-y-11 lg:grid-cols-2">
        <div className="h-72 rounded-[22px] bg-well" />
        <div className="h-72 rounded-[22px] bg-well" />
      </div>
    </div>
  );
}
