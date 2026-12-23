import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Contact } from "./types";

export async function listContacts(): Promise<Contact[]> {
  // Supabase reads the clock to check the session, so this must run at request time.
  await io();
  const supabase = await createClient();

  const { data: session, error: sessionError } = await supabase.auth.getClaims();
  if (sessionError) throw sessionError;
  if (!session) redirect("/");

  const { data, error } = await supabase
    .from("contacts")
    .select("id, name, company, email, phone, notes")
    .order("created_at", { ascending: false })
    .order("name");
  if (error) throw error;

  return data;
}
