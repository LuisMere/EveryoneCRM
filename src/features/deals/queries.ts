import { requireSession } from "@/lib/supabase/session";
import type { Deal, DealContact } from "./types";

export async function getBoard(): Promise<{ deals: Deal[]; contacts: DealContact[] }> {
  const supabase = await requireSession();

  const [deals, contacts] = await Promise.all([
    supabase
      .from("deals")
      .select("id, title, amount, stage, contact:contacts(id, name, company)")
      // Same order as the move_deal SQL function.
      .order("position")
      .order("created_at", { ascending: false })
      .order("id")
      .overrideTypes<Deal[], { merge: false }>(),
    supabase.from("contacts").select("id, name, company").order("name"),
  ]);
  if (deals.error) throw deals.error;
  if (contacts.error) throw contacts.error;

  return { deals: deals.data, contacts: contacts.data };
}
