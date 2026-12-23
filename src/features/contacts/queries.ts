import { requireSession } from "@/lib/supabase/session";
import type { Contact } from "./types";

export async function listContacts(): Promise<Contact[]> {
  const supabase = await requireSession();

  const { data, error } = await supabase
    .from("contacts")
    .select("id, name, company, email, phone, notes")
    .order("created_at", { ascending: false })
    .order("name");
  if (error) throw error;

  return data;
}
