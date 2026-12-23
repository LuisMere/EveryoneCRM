import { Icon } from "@/components/ui/icon";
import type { Tag } from "../tags";

type Props = { tags: Tag[]; small?: boolean; className?: string };

export function TagList({ tags, small = false, className = "" }: Props) {
  if (tags.length === 0) return null;
  return (
    <ul aria-label="Etiquetas" className={`flex flex-wrap ${small ? "gap-1" : "gap-1.5"} ${className}`}>
      {tags.map(({ id, name }) => (
        <li
          key={id}
          className={`flex items-center gap-1 rounded-lg border border-line wrap-anywhere ${small ? "px-1.5 text-xs leading-5" : "px-2 py-0.5 text-sm"}`}
        >
          <Icon name="tag" className={small ? "size-3" : "size-3.5"} />
          {name}
        </li>
      ))}
    </ul>
  );
}
