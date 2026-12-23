import { requireSession } from "@/lib/supabase/session";
import { stages, type DealStage } from "../deals/stages";
import type { Contact, ContactDetail, SavedContact } from "./types";
import { isUuid } from "./validation";

type ContactRow = SavedContact & { deals: { stage: DealStage }[] };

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

/** Null when it does not exist or belongs to someone else: RLS makes both look the same. */
export async function getContact(id: string): Promise<ContactDetail | null> {
  const supabase = await requireSession();
  if (!isUuid(id)) return null;

  const { data, error } = await supabase
    .from("contacts")
    .select(
      `id, name, company, email, phone, notes,
      deals(id, title, amount, stage),
      activities(id, type, description, occurredOn:occurred_on, createdAt:created_at),
      tasks(id, title, dueDate:due_date, completedOn:completed_on, createdAt:created_at)`,
    )
    .eq("id", id)
    .order("created_at", { referencedTable: "deals", ascending: false })
    .overrideTypes<ContactDetail[], { merge: false }>();
  if (error) throw error;

  return data[0] ?? null;
}
