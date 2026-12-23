"use server";

import { revalidatePath } from "next/cache";
import { isDate, latestDay } from "@/lib/dates";
import { FOREIGN_KEY_VIOLATION, getSession, SESSION_EXPIRED } from "@/lib/supabase/session";
import { isUuid } from "../contacts/validation";
import type { TaskCompletion, TaskResult } from "./types";
import { validateTaskInput } from "./validation";

const NOT_FOUND = "Esta tarea ya no existe. Actualiza la página para ver la lista al día.";
const CONTACT_NOT_FOUND = "Este contacto ya no existe.";
const SAVE_FAILED = "No se pudo guardar la tarea. Inténtalo de nuevo.";

/** `input` holds the raw form fields. */
export async function createTask(contactId: string, input: unknown): Promise<TaskResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(contactId)) return { ok: false, error: CONTACT_NOT_FOUND };

  const result = validateTaskInput(input);
  if (!result.ok) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: result.fieldErrors };
  }

  const { error } = await supabase.from("tasks").insert({
    owner_id: userId,
    contact_id: contactId,
    title: result.data.title,
    due_date: result.data.dueDate,
  });
  if (error?.code === FOREIGN_KEY_VIOLATION) return { ok: false, error: CONTACT_NOT_FOUND };
  if (error) {
    console.error("createTask failed", error.code);
    return { ok: false, error: SAVE_FAILED };
  }

  revalidatePath("/(app)/contacts/[id]", "page");
  return { ok: true };
}

/** Changes one task of the current user. */
async function updateRow(
  action: string,
  id: string,
  changes: Record<string, unknown>,
  failure: string,
): Promise<TaskResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };

  // Without select(), an update that matches no rows looks like a success.
  const { data, error } = await supabase
    .from("tasks")
    .update(changes)
    .eq("id", id)
    .eq("owner_id", userId)
    .select("id");
  if (error) {
    console.error(`${action} failed`, error.code);
    return { ok: false, error: failure };
  }
  if (data.length === 0) return { ok: false, error: NOT_FOUND };

  revalidatePath("/(app)/contacts/[id]", "page");
  return { ok: true };
}

export async function updateTask(id: string, input: unknown): Promise<TaskResult> {
  const result = validateTaskInput(input);
  if (!result.ok) {
    return { ok: false, error: "Revisa los campos marcados.", fieldErrors: result.fieldErrors };
  }
  const { title, dueDate } = result.data;
  return updateRow("updateTask", id, { title, due_date: dueDate }, SAVE_FAILED);
}

/** `completedOn` is the user's day, or null to make the task pending again. */
export async function setTaskCompletion({ id, completedOn }: TaskCompletion): Promise<TaskResult> {
  const failure = "No se pudo cambiar la tarea. Volvió a su lugar.";
  if (completedOn !== null && (!isDate(completedOn) || completedOn > latestDay(new Date()))) {
    return { ok: false, error: failure };
  }
  const changes = { done: completedOn !== null, completed_on: completedOn };
  return updateRow("setTaskCompletion", id, changes, failure);
}

export async function deleteTask(id: string): Promise<TaskResult> {
  const { supabase, userId } = await getSession();
  if (!userId) return { ok: false, error: SESSION_EXPIRED };
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };

  // Deleting a task that is already gone is a success: the outcome is the same.
  const { error } = await supabase.from("tasks").delete().eq("id", id).eq("owner_id", userId);
  if (error) {
    console.error("deleteTask failed", error.code);
    return { ok: false, error: "No se pudo eliminar la tarea. Inténtalo de nuevo." };
  }

  revalidatePath("/(app)/contacts/[id]", "page");
  return { ok: true };
}
