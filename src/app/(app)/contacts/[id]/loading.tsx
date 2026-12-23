export default function Loading() {
  return (
    <div role="status">
      <span className="sr-only">Cargando contacto…</span>
      <div aria-hidden="true" className="animate-pulse">
        <div className="mt-12 h-10 w-64 max-w-full rounded-full bg-well" />
        <div className="mt-11 grid gap-x-4 gap-y-11 lg:grid-cols-[17rem_1fr_1fr]">
          <div className="bg-panel h-52 rounded-panel opacity-60" />
          <div className="h-72 rounded-[22px] bg-well" />
          <div className="h-72 rounded-[22px] bg-well" />
        </div>
      </div>
    </div>
  );
}
