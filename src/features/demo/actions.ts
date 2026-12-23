"use server";

import { isAuthSessionMissingError, type SupabaseClient, type User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { addDays, isDate, utcDay } from "@/lib/dates";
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

/** Safe to retry: ids are stable and rows that already exist are skipped. */
async function seedDemoData(supabase: SupabaseClient, user: User, today: string): Promise<boolean> {
  if (user.user_metadata.demo_seeded) return true;

  const demo = buildDemoData(user.id, today);
  const demoIds = new Set(demo.contacts.map(({ id }) => id));

  const { data: existing, error: readError } = await supabase.from("contacts").select("id");
  if (readError) {
    console.error("startDemo: could not read contacts", readError.code);
    return false;
  }
  // The user already has contacts of their own: do not mix in fictional ones.
  if (existing.some(({ id }) => !demoIds.has(id))) return true;

  // Contacts and tags go first because the other tables reference them.
  for (const table of ["contacts", "tags", "contact_tags", "deals", "activities", "tasks"] as const) {
    const rows: Record<string, unknown>[] = demo[table];
    const { error } = await supabase.from(table).upsert(rows, { ignoreDuplicates: true });
    if (error) {
      console.error(`startDemo: could not seed ${table}`, error.code);
      return false;
    }
  }

  // Remembers that seeding finished, so deleted demo contacts do not come back.
  const { error } = await supabase.auth.updateUser({ data: { demo_seeded: true } });
  if (error) console.error("startDemo: could not mark the demo as seeded", error.code);
  return true;
}

/** The browser sends its day. No time zone is more than one day away from UTC. */
function checkedDay(value: unknown): string {
  const utc = utcDay(new Date());
  return isDate(value) && value >= addDays(utc, -1) && value <= addDays(utc, 1) ? value : utc;
}

export async function startDemo(today: string): Promise<{ error: string }> {
  const supabase = await createClient();

  const user = await getOrCreateUser(supabase);
  if (!user) return { error: "No se pudo iniciar la demo. Revisa tu conexión e inténtalo de nuevo." };

  if (!(await seedDemoData(supabase, user, checkedDay(today)))) {
    return { error: "No se pudieron preparar los datos de ejemplo. Inténtalo de nuevo." };
  }

  redirect("/today");
}
