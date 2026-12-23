import { SiteHeader } from "@/components/ui/site-header";
import { demoContacts } from "@/features/demo/seed-data";
import { StartDemoButton } from "@/features/demo/start-demo-button";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid w-full max-w-5xl flex-1 content-center items-center gap-12 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="text-4xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl">
            Todos tus clientes, a mano cuando los necesitas
          </h1>
          <p className="mt-5 mb-8 max-w-md text-lg text-ink-muted">
            Guarda a cada cliente con su teléfono y tus notas. Escribe unas letras y lo encuentras.
          </p>
          <StartDemoButton />
          <p className="mt-4 text-ink-muted">Entras sin registrarte, con clientes de ejemplo.</p>
        </div>

        <figure className="rounded-[28px] bg-action p-5 sm:p-8">
          <ul className="space-y-3">
            {demoContacts.slice(0, 3).map(({ key, name, company, notes }) => (
              <li key={key} className="rounded-card bg-surface px-5 py-4">
                <p className="font-semibold">{name}</p>
                <p className="text-ink-muted">{company}</p>
                {notes && <p className="mt-2 text-sm">{notes}</p>}
              </li>
            ))}
          </ul>
          <figcaption className="mt-5 text-sm text-white">Clientes de ejemplo de la demo</figcaption>
        </figure>
      </main>
    </>
  );
}
