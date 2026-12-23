"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession, SESSION_EXPIRED } from "@/lib/supabase/session";
import type { ActionResult, ContactInput } from "./types";
import { isUuid, validateContactInput } from "./validation";

const NOT_FOUND = "Este contacto ya no existe. Actualiza la página para ver la lista al día.";

// Contacts also appear on the board cards.
function revalidateContacts() {
  revalidatePath("/contacts");
  revalidatePath("/(app)/contacts/[id]", "page");
  revalidatePath("/board");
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

  revalidateContacts();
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

  revalidateContacts();
  return { ok: true };
}

/** `leavePage` goes to the list, because the page of the contact no longer exists. */
export async function deleteContact(id: string, leavePage = false): Promise<ActionResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };

  // Deleting a contact that is already gone is a success: the outcome is the same.
  const { error } = await supabase.from("contacts").delete().eq("id", id).eq("owner_id", userId);
  if (error) {
    console.error("deleteContact failed", error.code);
    return { ok: false, error: "No se pudo eliminar el contacto. Inténtalo de nuevo." };
  }

  revalidateContacts();
  if (leavePage) redirect("/contacts?deleted", "replace");
  return { ok: true };
}
