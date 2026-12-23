export default function Loading() {
  return (
    <div role="status">
      <h1 className="text-4xl font-bold tracking-tight">Contactos</h1>
      <span className="sr-only">Cargando contactos…</span>
      <div aria-hidden="true" className="mt-6 animate-pulse">
        <div className="h-12 rounded-full bg-well sm:max-w-sm" />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((card) => (
            <div key={card} className="h-40 rounded-card bg-surface shadow-card" />
          ))}
        </div>
      </div>
    </div>
  );
}
