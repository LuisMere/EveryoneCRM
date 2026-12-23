"use client";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { stages, type DealStage } from "../stages";
import type { Deal } from "../types";

type Props = { deal: Deal; onClose: () => void; onChoose: (stage: DealStage) => void };

export function MoveDealDialog({ deal, onClose, onChoose }: Props) {
  return (
    <Dialog title="Mover oportunidad" onClose={onClose}>
      <p className="mt-2 text-ink-muted wrap-anywhere">{deal.title}</p>
      <ul className="mt-5 grid grid-cols-2 gap-3">
        {stages.map(({ id, label }) => (
          <li key={id}>
            <Button
              variant="secondary"
              className="w-full"
              disabled={id === deal.stage}
              onClick={() => onChoose(id)}
            >
              {id === deal.stage ? `${label} (actual)` : label}
            </Button>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex justify-end">
        <Button variant="secondary" className="w-full sm:w-auto" onClick={onClose}>
          Cancelar
        </Button>
      </div>
    </Dialog>
  );
}
