import type { SupabaseClient } from "@supabase/supabase-js";
import { pairKey } from "./duplicates";

/** Pairs the user marked as different people. */
export async function readDistinctPairs(supabase: SupabaseClient): Promise<Set<string>> {
  const { data, error } = await supabase.from("distinct_contacts").select("contact_a, contact_b");
  if (error) throw error;
  return new Set(data.map(({ contact_a, contact_b }) => pairKey(contact_a, contact_b)));
}
