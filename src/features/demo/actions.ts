"use server";

import { isAuthSessionMissingError, type SupabaseClient, type User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { addDays, isDate, utcDay } from "@/lib/dates";
import { revalidateApp } from "@/lib/revalidate";
import { createClient } from "@/lib/supabase/server";
import { buildDemoData } from "./seed-data";

async function getOrCreateUser(supabase: SupabaseClient): Promise<User | null> {
  const { data: current, error: currentError } = await supabase.auth.getUser();
  if (current.user) return current.user;
  // Only "no session" may create a user. On a network failure the session could still be valid.
  const hasNoSession =
    isAuthSessionMissingError(currentError) ||
    currentError?.code === "session_not_found" ||
    currentError?.code === "user_not_found";
  if (!hasNoSession) {
    console.error("startDemo: could not read session", currentError?.code);
    return null;
  }

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) console.error("startDemo: sign-in failed", error.code);
  return data.user;
}

/** The rest goes with the contacts: the database deletes it in cascade. */
async function clearDemoData(supabase: SupabaseClient, user: User): Promise<boolean> {
  for (const table of ["contacts", "tags"] as const) {
    const { error } = await supabase.from(table).delete().eq("owner_id", user.id);
    if (error) {
      console.error(`startDemo: could not clear ${table}`, error.code);
      return false;
    }
  }
  return true;
}

/** Safe to retry: ids are stable and rows that already exist are skipped. */
async function seedDemoData(
  supabase: SupabaseClient,
  user: User,
  today: string,
  isNewVisit: boolean,
): Promise<boolean> {
  // The data of a real account is never cleared or mixed with examples.
  if (!user.is_anonymous) return true;

  if (user.user_metadata.demo_seeded) {
    if (!isNewVisit) return true;
    if (!(await clearDemoData(supabase, user))) return false;
  }

  const demo = buildDemoData(user.id, today);
  // Contacts and tags go first because the other tables reference them.
  for (const table of ["contacts", "tags", "contact_tags", "deals", "activities", "tasks"] as const) {
    const rows: Record<string, unknown>[] = demo[table];
    const { error } = await supabase.from(table).upsert(rows, { ignoreDuplicates: true });
    if (error) {
      console.error(`startDemo: could not seed ${table}`, error.code);
      return false;
    }
  }

  // Remembers that seeding finished, so deleted examples do not come back during the visit.
  if (!user.user_metadata.demo_seeded) {
    const { error } = await supabase.auth.updateUser({ data: { demo_seeded: true } });
    if (error) console.error("startDemo: could not mark the demo as seeded", error.code);
  }
  return true;
}

/** The browser sends its day. No time zone is more than one day away from UTC. */
function checkedDay(value: unknown): string {
  const utc = utcDay(new Date());
  return isDate(value) && value >= addDays(utc, -1) && value <= addDays(utc, 1) ? value : utc;
}

/** A new visit starts again with the original examples. Otherwise, the changes stay. */
export async function startDemo(today: string, isNewVisit: boolean): Promise<{ error: string }> {
  const supabase = await createClient();

  const user = await getOrCreateUser(supabase);
  if (!user) return { error: "No se pudo iniciar la demo. Revisa tu conexión e inténtalo de nuevo." };

  if (!(await seedDemoData(supabase, user, checkedDay(today), isNewVisit === true))) {
    return { error: "No se pudieron preparar los datos de ejemplo. Inténtalo de nuevo." };
  }

  revalidateApp();
  redirect("/today");
}
