export default function Loading() {
  return (
    <div role="status">
      <h1 className="mt-12 text-4xl font-bold tracking-tight">Contactos repetidos</h1>
      <span className="sr-only">Buscando contactos repetidos…</span>
      <div aria-hidden="true" className="mt-6 grid animate-pulse gap-4 xl:grid-cols-2">
        <div className="h-64 rounded-panel bg-surface shadow-card" />
        <div className="h-64 rounded-panel bg-surface shadow-card" />
      </div>
    </div>
  );
}
