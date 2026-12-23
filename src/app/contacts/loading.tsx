export default function Loading() {
  return (
    <div role="status">
      <h1 className="text-3xl font-bold tracking-tight">Contactos</h1>
      <span className="sr-only">Cargando contactos…</span>
      <div aria-hidden="true" className="mt-6 animate-pulse">
        <div className="h-11 rounded-xl bg-line sm:max-w-sm" />
        <div className="mt-6 divide-y divide-line rounded-card bg-surface shadow-card">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="space-y-3 p-5">
              <div className="h-4 w-40 rounded bg-line" />
              <div className="h-4 w-56 rounded bg-line" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
