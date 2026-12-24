import type { Metadata } from "next";
import { CalendarView } from "@/features/agenda/components/calendar-view";
import { getAgenda } from "@/features/agenda/queries";

export const metadata: Metadata = { title: "Calendario" };

export default async function CalendarPage() {
  return <CalendarView {...await getAgenda()} />;
}
