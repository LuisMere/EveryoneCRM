import { requireSession } from "@/lib/supabase/session";
import { stages, type DealStage } from "../deals/stages";
import type { Contact, ContactInput } from "./types";

type ContactRow = ContactInput & { id: string; deals: { stage: DealStage }[] };

export async function listContacts(): Promise<Contact[]> {
  const supabase = await requireSession();

  const { data, error } = await supabase
    .from("contacts")
    .select("id, name, company, email, phone, notes, deals(stage)")
    .order("created_at", { ascending: false })
    .order("name")
    .overrideTypes<ContactRow[], { merge: false }>();
  if (error) throw error;

  return data.map(({ deals, ...contact }) => ({
    ...contact,
    stages: stages.map(({ id }) => id).filter((id) => deals.some(({ stage }) => stage === id)),
  }));
}
