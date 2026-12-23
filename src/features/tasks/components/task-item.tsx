import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { formatDate } from "@/lib/dates";
import { useToday } from "@/lib/use-today";
import { dueLabel } from "../pending";
import type { Task } from "../types";

const labelColor = {
  Atrasada: "bg-pink-tint text-pink-tint-ink",
  Hoy: "bg-tint text-tint-ink",
  Mañana: "bg-well text-ink-muted",
};

type Props = { task: Task; onComplete: () => void; onEdit: () => void };

export function TaskItem({ task, onComplete, onEdit }: Props) {
  const today = useToday();
  const label = today && dueLabel(task.dueDate, today);

  return (
    <li className="flex items-start gap-1 rounded-card bg-surface p-2 shadow-card">
      <button
        type="button"
        onClick={onComplete}
        aria-label={`Marcar como hecha: ${task.title}`}
        title="Marcar como hecha"
        className="group grid size-11 shrink-0 place-items-center rounded-full"
      >
        <span className="grid size-6 place-items-center rounded-full border-2 border-field-line text-transparent transition-colors duration-150 group-hover:border-brand group-hover:text-link">
          <Icon name="check" className="size-4" />
        </span>
      </button>
      <div className="min-w-0 flex-1 py-2.5">
        <h3 className="leading-6 font-semibold wrap-anywhere">{task.title}</h3>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          {label && (
            <span className={`rounded-full px-2.5 py-0.5 font-medium ${labelColor[label]}`}>
              {label}
            </span>
          )}
          <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time>
        </p>
      </div>
      <IconButton icon="pencil" label={`Editar tarea: ${task.title}`} onClick={onEdit} />
    </li>
  );
}
