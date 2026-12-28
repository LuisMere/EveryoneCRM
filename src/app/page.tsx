import { AppFrame } from "@/components/ui/app-frame";
import { SiteHeader } from "@/components/ui/site-header";
import { stagger } from "@/components/ui/stagger";
import { Avatar } from "@/features/contacts/components/avatar";
import { PipelineSummary } from "@/features/deals/components/pipeline-summary";
import { formatAmount } from "@/features/deals/amount";
import { stageLabel } from "@/features/deals/stages";
import { demoContacts } from "@/features/demo/seed-data";
import { StartDemoButton } from "@/features/demo/start-demo-button";

const demoDeals = demoContacts.flatMap(({ deals }) => deals);

export default function Home() {
  return (
    <AppFrame>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-12 px-5 pt-6 pb-12 md:px-8">
        <div className="grid items-end gap-8 lg:grid-cols-[1.35fr_1fr]">
          <h1 className="animate-rise text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-6xl">
            Mira en qué va cada venta y muévela hasta cerrarla
          </h1>
          <div className="animate-rise" style={stagger(1)}>
            <p className="mb-6 text-lg text-ink-muted">
              Guarda a tus clientes, sigue sus compras en un tablero y encuentra a cualquiera con
              escribir unas letras.
            </p>
            <StartDemoButton />
            <p className="mt-3 text-ink-muted">Entras sin registrarte, con datos de ejemplo. Al cerrarla, tus cambios se borran.</p>
          </div>
        </div>

        <figure className="animate-rise" style={stagger(2)}>
          <PipelineSummary deals={demoDeals} />
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {demoContacts.slice(0, 4).map(({ key, name, company, email, deals: [deal] }, index) => (
              <li key={key} style={stagger(index + 4)} className="animate-rise flex flex-col drop-shadow-md">
                <div className="ticket-top flex flex-1 items-start gap-3 rounded-t-card bg-surface p-3.5">
                  <Avatar person={{ name, email }} className="size-13 text-lg" />
                  <div className="min-w-0">
                    <p className="font-semibold">{deal.title}</p>
                    <p className="text-sm text-ink-muted">
                      {name}, {company}
                    </p>
                  </div>
                </div>
                <div className="ticket-stub flex items-center justify-between gap-2 rounded-b-card bg-tint px-3.5 py-2.5 text-tint-ink">
                  <span className="font-bold tabular-nums">{formatAmount(deal.amount)}</span>
                  <span className="text-sm font-medium">{stageLabel(deal.stage)}</span>
                </div>
              </li>
            ))}
          </ul>
          <figcaption className="sr-only">Vista de la app con datos de ejemplo</figcaption>
        </figure>
      </main>
    </AppFrame>
  );
}
