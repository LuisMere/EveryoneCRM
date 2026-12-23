"use server";

import type { ActionResult } from "@/lib/action-result";
import { revalidateApp } from "@/lib/revalidate";
import { getSession, SESSION_EXPIRED, UNIQUE_VIOLATION } from "@/lib/supabase/session";
import { validateTagName } from "./tags";
import { isUuid } from "./validation";

const NOT_FOUND = "Esta etiqueta ya no existe. Actualiza la página para ver la lista al día.";

export async function renameTag(id: string, name: unknown): Promise<ActionResult<"name">> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };

  const result = validateTagName(name);
  if (!result.ok) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: { name: result.error } };
  }

  // Without select(), an update that matches no rows looks like a success.
  const { data, error } = await supabase
    .from("tags")
    .update({ name: result.name })
    .eq("id", id)
    .eq("owner_id", userId)
    .select("id");
  if (error?.code === UNIQUE_VIOLATION) {
    const message = "Ya tienes una etiqueta con ese nombre.";
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: { name: message } };
  }
  if (error) {
    console.error("renameTag failed", error.code);
    return { ok: false, error: "No se pudo guardar la etiqueta. Inténtalo de nuevo." };
  }
  if (data.length === 0) return { ok: false, error: NOT_FOUND };

  revalidateApp();
  return { ok: true };
}

export async function deleteTag(id: string): Promise<ActionResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };

  // Deleting a tag that is already gone is a success: the outcome is the same.
  const { error } = await supabase.from("tags").delete().eq("id", id).eq("owner_id", userId);
  if (error) {
    console.error("deleteTag failed", error.code);
    return { ok: false, error: "No se pudo eliminar la etiqueta. Inténtalo de nuevo." };
  }

  revalidateApp();
  return { ok: true };
}
