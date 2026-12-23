"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { revalidateApp } from "@/lib/revalidate";
import { FOREIGN_KEY_VIOLATION, getSession, SESSION_EXPIRED } from "@/lib/supabase/session";
import { findMatches, type DuplicateMatch } from "./duplicates";
import { readDistinctPairs } from "./distinct-pairs";
import type { ActionResult, ContactInput } from "./types";
import { isUuid, validateContactInput } from "./validation";

const NOT_FOUND = "Este contacto ya no existe. Actualiza la página para ver la lista al día.";
const SAVE_FAILED = "No se pudo guardar el contacto. Inténtalo de nuevo.";

/** RLS limits the search to the user's own contacts. */
async function readMatches(
  supabase: SupabaseClient,
  id: string | null,
  input: ContactInput,
): Promise<DuplicateMatch[]> {
  const [contacts, distinct] = await Promise.all([
    supabase.from("contacts").select("id, name, company, email, phone").order("created_at"),
    readDistinctPairs(supabase),
  ]);
  if (contacts.error) throw contacts.error;
  return findMatches(input, contacts.data, distinct, id);
}

/**
 * Creates the contact when `id` is null. If it looks like another one, it is not saved
 * until the user confirms with `allowDuplicate`.
 */
export async function saveContact(
  id: string | null,
  input: unknown,
  allowDuplicate = false,
): Promise<ActionResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (id !== null && !isUuid(id)) return { ok: false, error: NOT_FOUND };

  const result = validateContactInput(input);
  if (!result.ok) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: result.fieldErrors };
  }
  const { name, company, email, phone, notes, tags } = result.data;

  if (allowDuplicate !== true) {
    try {
      const duplicates = await readMatches(supabase, id, result.data);
      if (duplicates.length > 0) return { ok: false, error: "", duplicates };
    } catch (error) {
      console.error("saveContact: could not look for duplicates", (error as { code?: string }).code);
      return { ok: false, error: SAVE_FAILED };
    }
  }

  const { data: savedId, error } = await supabase.rpc("save_contact", {
    p_id: id,
    p_name: name,
    p_company: company,
    p_email: email,
    p_phone: phone,
    p_notes: notes,
    p_tags: tags,
  });
  if (error) {
    console.error("saveContact failed", error.code);
    return { ok: false, error: SAVE_FAILED };
  }
  if (!savedId) return { ok: false, error: NOT_FOUND };

  revalidateApp();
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

  revalidateApp();
  if (leavePage) redirect("/contacts?deleted", "replace");
  return { ok: true };
}

const PAIR_NOT_FOUND = "Uno de los dos contactos ya no existe. Actualiza la página para ver la lista al día.";

/** Stops suggesting a pair that is not the same person. */
export async function markAsDistinct(first: string, second: string): Promise<ActionResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(first) || !isUuid(second) || first === second) return { ok: false, error: PAIR_NOT_FOUND };

  // The database keeps the smaller id first, so a pair cannot be stored twice.
  const [contactA, contactB] = [first.toLowerCase(), second.toLowerCase()].sort();
  const { error } = await supabase
    .from("distinct_contacts")
    .upsert(
      { owner_id: userId, contact_a: contactA, contact_b: contactB },
      { ignoreDuplicates: true },
    );
  if (error?.code === FOREIGN_KEY_VIOLATION) return { ok: false, error: PAIR_NOT_FOUND };
  if (error) {
    console.error("markAsDistinct failed", error.code);
    return { ok: false, error: "No se pudo guardar. Inténtalo de nuevo." };
  }

  revalidateApp();
  return { ok: true };
}

/** `keepId` gets `input` and everything `removeId` had. The database does all of it or nothing. */
export async function mergeContacts(
  keepId: string,
  removeId: string,
  input: unknown,
): Promise<ActionResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(keepId) || !isUuid(removeId)) return { ok: false, error: PAIR_NOT_FOUND };

  const failure = "No se pudieron unir. Los dos contactos siguen como estaban. Inténtalo de nuevo.";
  const result = validateContactInput(input);
  if (!result.ok) return { ok: false, error: failure };
  const { name, company, email, phone, notes } = result.data;

  const { data: merged, error } = await supabase.rpc("merge_contacts", {
    p_keep: keepId,
    p_remove: removeId,
    p_name: name,
    p_company: company,
    p_email: email,
    p_phone: phone,
    p_notes: notes,
  });
  if (error) {
    console.error("mergeContacts failed", error.code);
    return { ok: false, error: failure };
  }
  if (!merged) return { ok: false, error: PAIR_NOT_FOUND };

  revalidateApp();
  return { ok: true };
}
