export function TodaySkeleton() {
  return (
    <div role="status">
      <h1 className="text-4xl font-bold tracking-tight">Hoy</h1>
      <span className="sr-only">Cargando tus tareas…</span>
      <div aria-hidden="true" className="mt-12 animate-pulse">
        <div className="bg-panel h-32 rounded-panel opacity-60" />
        <div className="mt-11 grid gap-x-4 gap-y-11 lg:grid-cols-2">
          <div className="h-72 rounded-[22px] bg-well" />
          <div className="h-72 rounded-[22px] bg-well" />
        </div>
      </div>
    </div>
  );
}
