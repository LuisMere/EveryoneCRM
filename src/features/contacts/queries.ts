import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSession } from "@/lib/supabase/session";
import { stages, type DealStage } from "../deals/stages";
import { readDistinctPairs } from "./distinct-pairs";
import { findDuplicates, type DuplicatePair } from "./duplicates";
import type { Tag } from "./tags";
import type { Contact, ContactDetail, ContactDetails, DuplicateContact } from "./types";
import { isUuid } from "./validation";

const DETAILS = "id, name, company, email, phone, notes, contact_tags(tag:tags(id, name))";

type DetailsRow = ContactDetails & { id: string; contact_tags: { tag: Tag }[] };

function byName(a: Tag, b: Tag): number {
  return a.name.localeCompare(b.name, "es");
}

/** Replaces the rows of the link table with the tags themselves. */
function withTags<Row extends DetailsRow>({ contact_tags, ...contact }: Row) {
  return { ...contact, tags: contact_tags.map(({ tag }) => tag).sort(byName) };
}

async function readTags(supabase: SupabaseClient): Promise<Tag[]> {
  const { data, error } = await supabase.from("tags").select("id, name");
  if (error) throw error;
  return data.sort(byName);
}

type ContactRow = DetailsRow & { deals: { stage: DealStage }[] };

export async function getContactList(): Promise<{
  contacts: Contact[];
  tags: Tag[];
  duplicateCount: number;
}> {
  const supabase = await requireSession();

  const [{ data, error }, tags, distinct] = await Promise.all([
    supabase
      .from("contacts")
      .select(`${DETAILS}, deals(stage)`)
      .order("created_at", { ascending: false })
      .order("name")
      .overrideTypes<ContactRow[], { merge: false }>(),
    readTags(supabase),
    readDistinctPairs(supabase),
  ]);
  if (error) throw error;

  const contacts = data.map((row) => {
    const { deals, ...contact } = withTags(row);
    return {
      ...contact,
      stages: stages.map(({ id }) => id).filter((id) => deals.some(({ stage }) => stage === id)),
    };
  });
  return { contacts, tags, duplicateCount: findDuplicates(contacts, distinct).length };
}

type ContactDetailRow = DetailsRow & Omit<ContactDetail, keyof ContactDetails | "id" | "tags">;

/** Null when it does not exist or belongs to someone else: RLS makes both look the same. */
export async function getContact(id: string): Promise<{ contact: ContactDetail; tags: Tag[] } | null> {
  const supabase = await requireSession();
  if (!isUuid(id)) return null;

  const [{ data, error }, tags] = await Promise.all([
    supabase
      .from("contacts")
      .select(
        `${DETAILS},
        deals(id, title, amount, stage, expectedCloseOn:expected_close_on),
        activities(id, type, description, occurredOn:occurred_on, createdAt:created_at),
        tasks(id, title, dueDate:due_date, completedOn:completed_on, createdAt:created_at)`,
      )
      .eq("id", id)
      .order("created_at", { referencedTable: "deals", ascending: false })
      .overrideTypes<ContactDetailRow[], { merge: false }>(),
    readTags(supabase),
  ]);
  if (error) throw error;

  return data[0] ? { contact: withTags(data[0]), tags } : null;
}

const PAIRS_SHOWN = 50;

type Count = [{ count: number }];
type DuplicateRow = DetailsRow & { deals: Count; tasks: Count; activities: Count };

/** The first pairs with all their details, and how many there are in total. */
export async function getDuplicates(): Promise<{
  pairs: DuplicatePair<DuplicateContact>[];
  total: number;
}> {
  const supabase = await requireSession();

  const [contacts, distinct] = await Promise.all([
    // Oldest first: that is the contact that stays when two are joined.
    supabase.from("contacts").select("id, name, email, phone").order("created_at").order("id"),
    readDistinctPairs(supabase),
  ]);
  if (contacts.error) throw contacts.error;

  const found = findDuplicates(contacts.data, distinct);
  if (found.length === 0) return { pairs: [], total: 0 };

  const shown = found.slice(0, PAIRS_SHOWN);
  const ids = [...new Set(shown.flatMap(({ first, second }) => [first.id, second.id]))];
  const { data, error } = await supabase
    .from("contacts")
    .select(`${DETAILS}, deals(count), tasks(count), activities(count)`)
    .in("id", ids)
    .overrideTypes<DuplicateRow[], { merge: false }>();
  if (error) throw error;

  const details = new Map(
    data.map((row) => {
      const { deals, tasks, activities, ...contact } = withTags(row);
      const counts = { deals: deals[0].count, tasks: tasks[0].count, activities: activities[0].count };
      return [row.id, { ...contact, counts }];
    }),
  );
  // A contact can disappear between both reads.
  const pairs = shown.flatMap(({ first, second, reasons }) => {
    const [a, b] = [details.get(first.id), details.get(second.id)];
    return a && b ? [{ first: a, second: b, reasons }] : [];
  });
  return { pairs, total: found.length };
}
