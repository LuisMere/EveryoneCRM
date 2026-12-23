import { requireSession } from "@/lib/supabase/session";
import { VisitGuard } from "./visit-guard";

/** Only for the demo: the data of a real account is always kept. */
export async function DemoVisit() {
  const supabase = await requireSession();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.is_anonymous ? <VisitGuard /> : null;
}
