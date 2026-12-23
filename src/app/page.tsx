import { AppFrame } from "@/components/ui/app-frame";
import { Icon } from "@/components/ui/icon";
import { SiteHeader } from "@/components/ui/site-header";
import { PipelineSummary } from "@/features/deals/components/pipeline-summary";
import { StagePill } from "@/features/deals/components/stage-pill";
import { formatAmount } from "@/features/deals/amount";
import { demoContacts } from "@/features/demo/seed-data";
import { StartDemoButton } from "@/features/demo/start-demo-button";

const demoDeals = demoContacts.map(({ deal }) => deal);

export default function Home() {
  return (
    <AppFrame>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-12 px-5 pt-6 pb-12 md:px-8">
        <div className="grid items-end gap-8 lg:grid-cols-[1.35fr_1fr]">
          <h1 className="text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-6xl">
            Mira en qué va cada venta y muévela hasta cerrarla
          </h1>
          <div>
            <p className="mb-6 text-lg text-ink-muted">
              Guarda a tus clientes, sigue sus compras en un tablero y encuentra a cualquiera con
              escribir unas letras.
            </p>
            <StartDemoButton />
            <p className="mt-3 text-ink-muted">Entras sin registrarte, con datos de ejemplo.</p>
          </div>
        </div>

        <figure>
          <PipelineSummary deals={demoDeals} />
          <ul className="mt-11 grid gap-x-4 gap-y-11 sm:grid-cols-3">
            {demoContacts.slice(0, 3).map(({ key, name, company, deal }) => (
              <li
                key={key}
                className="relative rounded-card bg-surface px-5 pt-10 pb-5 text-center shadow-card"
              >
                <span className="bg-panel absolute -top-7 left-1/2 grid size-14 -translate-x-1/2 place-items-center rounded-[18px] text-white shadow-card">
                  <Icon name={deal.stage} className="size-6" />
                </span>
                <p className="text-lg font-semibold">{deal.title}</p>
                <p className="text-ink-muted">
                  {name}, {company}
                </p>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-lg font-bold tabular-nums">{formatAmount(deal.amount)}</span>
                  <StagePill stage={deal.stage} />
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
