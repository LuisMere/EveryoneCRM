import { BoardView } from "@/features/deals/components/board-view";
import { getBoard } from "@/features/deals/queries";

export default async function BoardPage() {
  return <BoardView {...await getBoard()} />;
}
