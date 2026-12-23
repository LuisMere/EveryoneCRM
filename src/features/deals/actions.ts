"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { FOREIGN_KEY_VIOLATION, getSession, SESSION_EXPIRED } from "@/lib/supabase/session";
import { isUuid } from "../contacts/validation";
import { isDealStage, type DealStage } from "./stages";
import type { DealFailure, DealMove, DealResult } from "./types";
import { validateDealInput } from "./validation";

const NOT_FOUND = "Esta oportunidad ya no existe. Actualiza la página para ver el tablero al día.";

// Contacts also show the stages of their deals.
function revalidateDeals() {
  revalidatePath("/board");
  revalidatePath("/contacts");
  revalidatePath("/(app)/contacts/[id]", "page");
}

function saveError(action: string, code: string): DealFailure {
  if (code === FOREIGN_KEY_VIOLATION) {
    const message = "Ese contacto ya no existe. Elige otro.";
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: { contactId: message } };
  }
  console.error(`${action} failed`, code);
  return { ok: false, error: "No se pudo guardar la oportunidad. Inténtalo de nuevo." };
}

/** A position before every deal in the stage. It can be negative; only the order matters. */
async function topPosition(supabase: SupabaseClient, userId: string, stage: DealStage) {
  const { data, error } = await supabase
    .from("deals")
    .select("position")
    .eq("owner_id", userId)
    .eq("stage", stage)
    .order("position")
    .limit(1);
  return { position: data?.length ? data[0].position - 1 : 0, error };
}

/** `input` holds the raw form fields. */
export async function createDeal(input: unknown): Promise<DealResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };

  const result = validateDealInput(input);
  if (!result.ok) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: result.fieldErrors };
  }
  const { title, contactId, amount, stage } = result.data;

  const top = await topPosition(supabase, userId, stage);
  if (top.error) return saveError("createDeal", top.error.code);

  const { error } = await supabase.from("deals").insert({
    owner_id: userId,
    contact_id: contactId,
    title,
    amount,
    stage,
    position: top.position,
  });
  if (error) return saveError("createDeal", error.code);

  revalidateDeals();
  return { ok: true };
}

export async function updateDeal(id: string, input: unknown): Promise<DealResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };

  const result = validateDealInput(input);
  if (!result.ok) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: result.fieldErrors };
  }
  const { title, contactId, amount, stage } = result.data;

  const current = await supabase.from("deals").select("stage").eq("id", id).eq("owner_id", userId);
  if (current.error) return saveError("updateDeal", current.error.code);
  if (current.data.length === 0) return { ok: false, error: NOT_FOUND };

  const changes: Record<string, unknown> = { title, contact_id: contactId, amount, stage };
  if (current.data[0].stage !== stage) {
    const top = await topPosition(supabase, userId, stage);
    if (top.error) return saveError("updateDeal", top.error.code);
    changes.position = top.position;
  }

  // Without select(), an update that matches no rows looks like a success.
  const { data, error } = await supabase
    .from("deals")
    .update(changes)
    .eq("id", id)
    .eq("owner_id", userId)
    .select("id");
  if (error) return saveError("updateDeal", error.code);
  if (data.length === 0) return { ok: false, error: NOT_FOUND };

  revalidateDeals();
  return { ok: true };
}

export async function moveDeal({ id, stage, index }: DealMove): Promise<DealResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };

  const failure: DealFailure = { ok: false, error: "No se pudo mover la oportunidad. Volvió a su lugar." };
  if (!isDealStage(stage) || !Number.isInteger(index)) return failure;

  const { data: found, error } = await supabase.rpc("move_deal", {
    p_deal_id: id,
    p_stage: stage,
    p_index: index,
  });
  if (error) {
    console.error("moveDeal failed", error.code);
    return failure;
  }
  if (!found) return { ok: false, error: NOT_FOUND };

  revalidateDeals();
  return { ok: true };
}

export async function deleteDeal(id: string): Promise<DealResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };

  // Deleting a deal that is already gone is a success: the outcome is the same.
  const { error } = await supabase.from("deals").delete().eq("id", id).eq("owner_id", userId);
  if (error) {
    console.error("deleteDeal failed", error.code);
    return { ok: false, error: "No se pudo eliminar la oportunidad. Inténtalo de nuevo." };
  }

  revalidateDeals();
  return { ok: true };
}
