import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "./server";

/** For pages: sends visitors without a session to the start page. */
export async function requireSession() {
  // Supabase reads the clock to check the session, so this must run at request time.
  await io();
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();
  if (error) throw error;
  if (!data) redirect("/");
  return supabase;
}

/** For Server Actions: `userId` is undefined without a valid session. */
export async function getSession() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return { supabase, userId: data?.claims.sub };
}

export const SESSION_EXPIRED = "Tu sesión terminó. Vuelve al inicio para entrar de nuevo.";

/** Postgres code: the row points to something that is gone or belongs to someone else. */
export const FOREIGN_KEY_VIOLATION = "23503";

/** Postgres code: another row already has that value. */
export const UNIQUE_VIOLATION = "23505";
