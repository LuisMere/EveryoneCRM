import type { Metadata } from "next";
import { TodayView } from "@/features/agenda/components/today-view";
import { getAgenda } from "@/features/agenda/queries";

export const metadata: Metadata = { title: "Hoy" };

export default async function TodayPage() {
  return <TodayView {...await getAgenda()} />;
}
