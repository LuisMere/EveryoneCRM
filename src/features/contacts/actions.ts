"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult, ContactInput } from "./types";
import { isUuid, validateContactInput } from "./validation";

const SESSION_EXPIRED = "Tu sesión terminó. Vuelve al inicio para entrar de nuevo.";
const NOT_FOUND = "Este contacto ya no existe. Actualiza la página para ver la lista al día.";

async function getSession() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return { supabase, userId: data?.claims.sub };
}

export async function createContact(input: ContactInput): Promise<ActionResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };

  const result = validateContactInput(input);
  if (!result.ok) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: result.fieldErrors };
  }

  const { error } = await supabase.from("contacts").insert({ ...result.data, owner_id: userId });
  if (error) {
    console.error("createContact failed", error.code);
    return { ok: false, error: "No se pudo guardar el contacto. Inténtalo de nuevo." };
  }

  revalidatePath("/contacts");
  return { ok: true };
}

export async function updateContact(id: string, input: ContactInput): Promise<ActionResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };

  const result = validateContactInput(input);
  if (!result.ok) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: result.fieldErrors };
  }

  // Without select(), an update that matches no rows looks like a success.
  const { data, error } = await supabase
    .from("contacts")
    .update(result.data)
    .eq("id", id)
    .eq("owner_id", userId)
    .select("id");
  if (error) {
    console.error("updateContact failed", error.code);
    return { ok: false, error: "No se pudieron guardar los cambios. Inténtalo de nuevo." };
  }
  if (data.length === 0) return { ok: false, error: NOT_FOUND };

  revalidatePath("/contacts");
  return { ok: true };
}

export async function deleteContact(id: string): Promise<ActionResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };

  // Deleting a contact that is already gone is a success: the outcome is the same.
  const { error } = await supabase.from("contacts").delete().eq("id", id).eq("owner_id", userId);
  if (error) {
    console.error("deleteContact failed", error.code);
    return { ok: false, error: "No se pudo eliminar el contacto. Inténtalo de nuevo." };
  }

  revalidatePath("/contacts");
  return { ok: true };
}
