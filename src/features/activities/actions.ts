"use server";

import { revalidatePath } from "next/cache";
import { latestDay } from "@/lib/dates";
import { FOREIGN_KEY_VIOLATION, getSession, SESSION_EXPIRED } from "@/lib/supabase/session";
import { isUuid } from "../contacts/validation";
import type { ActivityInput, ActivityResult } from "./types";
import { validateActivityInput } from "./validation";

const NOT_FOUND = "Esta actividad ya no existe. Actualiza la página para ver el historial al día.";
const CONTACT_NOT_FOUND = "Este contacto ya no existe.";
const SAVE_FAILED = "No se pudo guardar la actividad. Inténtalo de nuevo.";

function toRow({ type, description, occurredOn }: ActivityInput) {
  return { type, description, occurred_on: occurredOn };
}

/** `input` holds the raw form fields. */
export async function createActivity(contactId: string, input: unknown): Promise<ActivityResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(contactId)) return { ok: false, error: CONTACT_NOT_FOUND };

  const result = validateActivityInput(input, latestDay(new Date()));
  if (!result.ok) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: result.fieldErrors };
  }

  const { error } = await supabase
    .from("activities")
    .insert({ ...toRow(result.data), owner_id: userId, contact_id: contactId });
  if (error?.code === FOREIGN_KEY_VIOLATION) return { ok: false, error: CONTACT_NOT_FOUND };
  if (error) {
    console.error("createActivity failed", error.code);
    return { ok: false, error: SAVE_FAILED };
  }

  revalidatePath("/(app)/contacts/[id]", "page");
  return { ok: true };
}

export async function updateActivity(id: string, input: unknown): Promise<ActivityResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };

  const result = validateActivityInput(input, latestDay(new Date()));
  if (!result.ok) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: result.fieldErrors };
  }

  // Without select(), an update that matches no rows looks like a success.
  const { data, error } = await supabase
    .from("activities")
    .update(toRow(result.data))
    .eq("id", id)
    .eq("owner_id", userId)
    .select("id");
  if (error) {
    console.error("updateActivity failed", error.code);
    return { ok: false, error: SAVE_FAILED };
  }
  if (data.length === 0) return { ok: false, error: NOT_FOUND };

  revalidatePath("/(app)/contacts/[id]", "page");
  return { ok: true };
}

export async function deleteActivity(id: string): Promise<ActivityResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };

  // Deleting an activity that is already gone is a success: the outcome is the same.
  const { error } = await supabase.from("activities").delete().eq("id", id).eq("owner_id", userId);
  if (error) {
    console.error("deleteActivity failed", error.code);
    return { ok: false, error: "No se pudo eliminar la actividad. Inténtalo de nuevo." };
  }

  revalidatePath("/(app)/contacts/[id]", "page");
  return { ok: true };
}
