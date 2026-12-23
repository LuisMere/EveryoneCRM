"use client";

import Link from "next/link";
import { startTransition, useEffect, useOptimistic, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button, buttonClass } from "@/components/ui/button";
import { Message } from "@/components/ui/message";
import { moveDeal as saveMove } from "../actions";
import { moveDeal } from "../board";
import { stageLabel, type DealStage } from "../stages";
import type { Deal, DealContact, DealMove } from "../types";
import { BoardColumns } from "./board-columns";
import { moveButtonId } from "./deal-card";
import { DealFormDialog } from "./deal-form-dialog";
import { DeleteDealDialog } from "./delete-deal-dialog";
import { MoveDealDialog } from "./move-deal-dialog";
import { StagePicker } from "./stage-picker";

type OpenDialog = { type: "create" } | { type: "edit" | "move" | "delete"; deal: Deal } | null;
type Notice = { kind: "success" | "error"; text: string } | null;

export function BoardView({ deals, contacts }: { deals: Deal[]; contacts: DealContact[] }) {
  // Shows a move at once. If saving fails, React goes back to `deals`.
  const [shownDeals, showMove] = useOptimistic(deals, moveDeal);
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [mobileStage, setMobileStage] = useState<DealStage>("new");
  const headingRef = useRef<HTMLHeadingElement>(null);

  // A failed move draws the card again in its old stage, so the focused button is gone.
  useEffect(() => {
    if (notice?.kind === "error" && document.activeElement === document.body) {
      headingRef.current?.focus();
    }
  }, [notice]);

  function open(next: OpenDialog) {
    setNotice(null);
    setDialog(next);
  }

  function finish(text: string, triggerIsGone: boolean) {
    // The page cannot receive focus until the dialog has closed.
    flushSync(() => {
      setDialog(null);
      setNotice({ kind: "success", text });
    });
    if (triggerIsGone) headingRef.current?.focus();
  }

  function move(change: DealMove, title: string) {
    setNotice(null);
    startTransition(async () => {
      showMove(change);
      let error: string | null = null;
      try {
        const result = await saveMove(change);
        if (!result.ok) error = result.error;
      } catch {
        error = "No se pudo mover la oportunidad. Revisa tu conexión; volvió a su lugar.";
      }
      startTransition(() => {
        setNotice(
          error
            ? { kind: "error", text: error }
            : { kind: "success", text: `${title} está en ${stageLabel(change.stage)}.` },
        );
      });
    });
  }

  function moveFromDialog(deal: Deal, stage: DealStage) {
    flushSync(() => setDialog(null));
    move({ id: deal.id, stage, index: 0 }, deal.title);
    // The card is drawn again in its new stage, which is hidden on small screens.
    requestAnimationFrame(() => {
      const button = document.getElementById(moveButtonId(deal.id));
      (button?.checkVisibility() ? button : headingRef.current)?.focus();
    });
  }

  const canCreate = contacts.length > 0;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-3xl font-bold tracking-tight focus-visible:outline-none"
        >
          Tablero
        </h1>
        {deals.length > 0 && (
          <Button className="w-full sm:w-auto" onClick={() => open({ type: "create" })}>
            Nueva oportunidad
          </Button>
        )}
      </div>

      {/* Keeps its height so the board does not jump when a message appears. */}
      <div className="my-3 min-h-6 font-medium">
        <p role="status" className="text-link">
          {notice?.kind === "success" && notice.text}
        </p>
        <p role="alert" className="text-urgent">
          {notice?.kind === "error" && notice.text}
        </p>
      </div>

      {!canCreate && (
        <Message
          title="Primero agrega un contacto"
          text="Cada oportunidad es una venta posible con un cliente. Guarda a tu primer cliente y vuelve al tablero."
        >
          <Link href="/contacts" className={buttonClass()}>
            Ir a Contactos
          </Link>
        </Message>
      )}

      {canCreate && deals.length === 0 && (
        <Message
          title="Aún no tienes oportunidades"
          text="Agrega una venta que quieras cerrar y muévela de etapa a medida que avanza."
        >
          <Button onClick={() => open({ type: "create" })}>Nueva oportunidad</Button>
        </Message>
      )}

      {deals.length > 0 && (
        <>
          <StagePicker deals={shownDeals} value={mobileStage} onChange={setMobileStage} />
          <BoardColumns
            deals={shownDeals}
            mobileStage={mobileStage}
            onMoved={(change) =>
              move(change, shownDeals.find(({ id }) => id === change.id)?.title ?? "")
            }
            onEdit={(deal) => open({ type: "edit", deal })}
            onMove={(deal) => open({ type: "move", deal })}
          />
        </>
      )}

      {(dialog?.type === "create" || dialog?.type === "edit") && (
        <DealFormDialog
          deal={dialog.type === "edit" ? dialog.deal : undefined}
          contacts={contacts}
          onClose={() => setDialog(null)}
          onDelete={() => dialog.type === "edit" && setDialog({ type: "delete", deal: dialog.deal })}
          onSaved={(stage) => {
            const isEdit = dialog.type === "edit";
            setMobileStage(stage);
            finish(
              isEdit ? "Cambios guardados." : "Oportunidad guardada.",
              isEdit ? dialog.deal.stage !== stage : deals.length === 0,
            );
          }}
        />
      )}
      {dialog?.type === "move" && (
        <MoveDealDialog
          deal={dialog.deal}
          onClose={() => setDialog(null)}
          onChoose={(stage) => moveFromDialog(dialog.deal, stage)}
        />
      )}
      {dialog?.type === "delete" && (
        <DeleteDealDialog
          deal={dialog.deal}
          onClose={() => setDialog(null)}
          onDeleted={() => finish("Oportunidad eliminada.", true)}
        />
      )}
    </>
  );
}
