import type { Metadata } from "next";
import { BoardView } from "@/features/deals/components/board-view";
import { getBoard } from "@/features/deals/queries";

export const metadata: Metadata = { title: "Tablero | CRM ligero" };

export default async function BoardPage() {
  return <BoardView {...await getBoard()} />;
}
