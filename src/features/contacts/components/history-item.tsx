import { Icon, type IconName } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { formatDate } from "@/lib/dates";
import { activityLabel, type Activity, type ActivityType } from "../../activities/types";
import type { Task } from "../../tasks/types";
import type { HistoryEntry } from "../history";

const icons: Record<ActivityType, IconName> = {
  call: "phone",
  email: "mail",
  meeting: "contacts",
  note: "note",
};

type Props = {
  entry: HistoryEntry;
  onEdit: (activity: Activity) => void;
  onReopen: (task: Task) => void;
};

export function HistoryItem({ entry, onEdit, onReopen }: Props) {
  const isTask = entry.kind === "task";
  const label = isTask ? "Tarea hecha" : activityLabel(entry.activity.type);
  const text = isTask ? entry.task.title : entry.activity.description;

  return (
    <li className="flex items-start gap-3 rounded-card bg-surface p-3 shadow-card">
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-full ${isTask ? "bg-pink-tint text-pink-tint-ink" : "bg-tint text-tint-ink"}`}
      >
        <Icon name={isTask ? "check" : icons[entry.activity.type]} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-semibold">{label}</span>
          <time dateTime={entry.date} className="text-sm text-ink-muted">
            {formatDate(entry.date)}
          </time>
        </p>
        <p className="mt-0.5 wrap-anywhere whitespace-pre-line">{text}</p>
        {isTask && (
          <button
            type="button"
            onClick={() => onReopen(entry.task)}
            aria-label={`Devolver a pendientes: ${text}`}
            className="mt-2 min-h-11 rounded-full bg-tint px-4 text-sm font-semibold text-tint-ink transition-[filter] duration-150 hover:brightness-95"
          >
            Devolver a pendientes
          </button>
        )}
      </div>
      {!isTask && (
        <IconButton
          icon="pencil"
          label={`Editar ${label.toLowerCase()} del ${formatDate(entry.date)}`}
          onClick={() => onEdit(entry.activity)}
        />
      )}
    </li>
  );
}
