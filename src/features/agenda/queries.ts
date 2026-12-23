import { addDays, utcDay } from "@/lib/dates";
import { requireSession } from "@/lib/supabase/session";
import type { DealContact } from "../deals/types";
import type { AgendaDeal, AgendaTask } from "./types";

export type Agenda = { tasks: AgendaTask[]; deals: AgendaDeal[]; contacts: DealContact[] };

/**
 * Pending tasks, tasks done lately and open deals with a close date.
 * The browser picks the days, because the server does not know which one is today for the user.
 */
export async function getAgenda(): Promise<Agenda> {
  const supabase = await requireSession();
  // No time zone is more than one day away from UTC.
  const yesterday = addDays(utcDay(new Date()), -1);

  const [tasks, deals, contacts] = await Promise.all([
    supabase
      .from("tasks")
      .select(
        `id, title, dueDate:due_date, completedOn:completed_on, createdAt:created_at,
        contact:contacts(id, name, phone, email)`,
      )
      .or(`completed_on.is.null,completed_on.gte.${yesterday}`)
      .order("due_date")
      .order("created_at")
      .overrideTypes<AgendaTask[], { merge: false }>(),
    supabase
      .from("deals")
      .select(
        "id, title, amount, stage, expectedCloseOn:expected_close_on, contact:contacts(id, name, phone, email)",
      )
      .not("expected_close_on", "is", null)
      .not("stage", "in", "(won,lost)")
      .order("expected_close_on")
      .order("created_at")
      .overrideTypes<AgendaDeal[], { merge: false }>(),
    supabase.from("contacts").select("id, name, company, email").order("name"),
  ]);
  const error = tasks.error ?? deals.error ?? contacts.error;
  if (error) throw error;

  return { tasks: tasks.data!, deals: deals.data!, contacts: contacts.data! };
}
