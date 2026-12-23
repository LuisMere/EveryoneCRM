import { ContactLine } from "../../contacts/components/contact-line";
import { TaskItem } from "../../tasks/components/task-item";
import type { DayItems } from "../calendar";
import type { AgendaTask } from "../types";
import { ClosingItem } from "./closing-item";

type Props = {
  items: DayItems;
  onComplete: (task: AgendaTask) => void;
  onEdit: (task: AgendaTask) => void;
};

/** Everything planned for one day, with its actions. */
export function DayItemList({ items: { tasks, deals }, onComplete, onEdit }: Props) {
  return (
    <ul className="space-y-2">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          hideDate
          onComplete={() => onComplete(task)}
          onEdit={() => onEdit(task)}
        >
          <ContactLine contact={task.contact} />
        </TaskItem>
      ))}
      {deals.map((deal) => (
        <ClosingItem key={deal.id} deal={deal} />
      ))}
    </ul>
  );
}
