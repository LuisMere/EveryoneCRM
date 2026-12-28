import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { stagger } from "@/components/ui/stagger";
import { formatAmount, sumAmounts } from "../amount";
import { stages, type DealStage } from "../stages";

type SummaryDeal = { stage: DealStage; amount: number | null };

const openStages = stages.filter(({ id }) => id !== "won" && id !== "lost");

function countLabel(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** One bar per open stage. Every bar carries its value, so nothing depends on hovering. */
function StageBars({ deals }: { deals: SummaryDeal[] }) {
  const totals = openStages.map(({ id, label }) => ({
    id,
    label,
    total: sumAmounts(deals.filter(({ stage }) => stage === id)),
  }));
  const highest = Math.max(...totals.map(({ total }) => total));

  return (
    <ul aria-label="Monto por etapa" className="hidden flex-1 gap-2 md:flex lg:gap-4">
      {totals.map(({ id, label, total }, index) => (
        <li key={id} className="flex min-w-0 flex-1 flex-col items-center">
          <span className="text-sm font-semibold tabular-nums">{formatAmount(total)}</span>
          <span
            aria-hidden="true"
            className="mt-2 flex h-20 w-full max-w-14 items-end rounded-t-xl bg-white/10"
          >
            <span
              className="animate-bar relative w-full rounded-t-md bg-white/85 transition-[height] duration-300 ease-out"
              style={{ ...stagger(index), height: highest > 0 ? `${(total / highest) * 100}%` : 0 }}
            >
              {total > 0 && (
                <span className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-[#ec4899] ring-2 ring-white" />
              )}
            </span>
          </span>
          <span className="w-full border-t border-white/40 pt-2 text-center text-sm">{label}</span>
        </li>
      ))}
    </ul>
  );
}

type PipelineSummaryProps = {
  deals: SummaryDeal[];
  /** Extra controls inside the indigo panel. */
  children?: ReactNode;
};

export function PipelineSummary({ deals, children }: PipelineSummaryProps) {
  const open = deals.filter(({ stage }) => stage !== "won" && stage !== "lost");
  const won = deals.filter(({ stage }) => stage === "won");

  return (
    <section aria-label="Resumen de ventas" className="grid gap-4 md:grid-cols-[1fr_13rem]">
      <div className="on-panel bg-panel rounded-panel p-4 text-white shadow-card md:flex md:items-stretch md:gap-6 md:p-5">
        <div className="flex flex-col justify-center rounded-[20px] bg-white/10 px-5 py-4 md:min-w-52">
          <p className="font-medium">En juego</p>
          <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">
            {formatAmount(sumAmounts(open))}
          </p>
          <p className="mt-1 text-sm">
            {countLabel(open.length, "oportunidad abierta", "oportunidades abiertas")}
          </p>
        </div>
        <StageBars deals={open} />
        {children}
      </div>

      <div className="bg-pink-panel hidden flex-col justify-between rounded-panel p-5 text-pink-ink shadow-card md:flex">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl border border-white/60 bg-white/40">
            <Icon name="won" className="size-6" />
          </span>
          <p className="font-semibold">Ganado</p>
        </div>
        <div className="mt-4">
          <p className="text-2xl font-bold tracking-tight tabular-nums">{formatAmount(sumAmounts(won))}</p>
          <p className="mt-1 text-sm font-medium">
            {countLabel(won.length, "venta cerrada", "ventas cerradas")}
          </p>
        </div>
      </div>
    </section>
  );
}
