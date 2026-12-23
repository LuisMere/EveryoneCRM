export function CalendarSkeleton() {
  return (
    <div role="status">
      <h1 className="text-4xl font-bold tracking-tight">Calendario</h1>
      <span className="sr-only">Cargando tu calendario…</span>
      <div aria-hidden="true" className="mt-6 animate-pulse">
        <div className="h-12 rounded-full bg-well sm:max-w-md" />
        <div className="mt-5 h-96 rounded-[22px] bg-well xl:h-[36rem]" />
      </div>
    </div>
  );
}
