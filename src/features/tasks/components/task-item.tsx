import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { compactButton, IconButton } from "@/components/ui/icon-button";
import { formatDate } from "@/lib/dates";
import { useToday } from "@/lib/use-today";
import { dueLabel } from "../pending";
import type { Task } from "../types";

const labelColor = {
  Atrasada: "bg-pink-tint text-pink-tint-ink",
  Hoy: "bg-tint text-tint-ink",
  Mañana: "bg-well text-ink-muted",
};

type Props = {
  task: Task;
  onComplete: () => void;
  onEdit: () => void;
  /** Hides the date where the section already says it. */
  hideDate?: boolean;
  /** Extra content below, such as the contact. */
  children?: ReactNode;
};

export function TaskItem({ task, onComplete, onEdit, hideDate = false, children }: Props) {
  const today = useToday();
  const label = today && dueLabel(task.dueDate, today);

  return (
    <li className="@container rounded-card bg-surface p-1.5 shadow-card">
      {/* In a narrow column the text goes above the buttons. */}
      <div className="flex flex-wrap items-start justify-between gap-1 @3xs:flex-nowrap">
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
        <div className="order-first min-w-0 basis-full px-1.5 pt-1.5 @3xs:order-none @3xs:flex-1 @3xs:basis-0 @3xs:px-0 @3xs:py-2.5">
          <h3 className="text-sm leading-5 font-semibold wrap-anywhere @3xs:text-base @3xs:leading-6">{task.title}</h3>
          {!hideDate && (
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
              {label && (
                <span className={`rounded-full px-2.5 py-0.5 font-medium ${labelColor[label]}`}>
                  {label}
                </span>
              )}
              <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time>
            </p>
          )}
        </div>
        <IconButton
          icon="pencil"
          label={`Editar tarea: ${task.title}`}
          onClick={onEdit}
          className={compactButton}
        />
      </div>
      {children && <div className="px-1.5 @3xs:pr-0 @3xs:pl-12">{children}</div>}
    </li>
  );
}
