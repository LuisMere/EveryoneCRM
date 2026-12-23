import type { Ref } from "react";
import { Icon } from "@/components/ui/icon";
import { isDealStage, stages } from "../../deals/stages";
import type { ContactFilters } from "../search";
import type { Tag } from "../tags";

type Props = {
  filters: ContactFilters;
  tags: Tag[];
  searchRef: Ref<HTMLInputElement>;
  onChange: (filters: ContactFilters) => void;
  onManageTags: () => void;
};

export function ContactFilterBar({ filters, tags, searchRef, onChange, onManageTags }: Props) {
  const { query, tagIds, stage } = filters;

  return (
    <div className="mt-6 space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative sm:w-full sm:max-w-sm">
          <Icon name="search" className="absolute top-3.5 left-4.5 size-5 text-ink-muted" />
          <input
            ref={searchRef}
            type="search"
            name="contact-search"
            aria-label="Buscar por nombre o empresa"
            placeholder="Buscar por nombre o empresa"
            value={query}
            onChange={(event) => onChange({ ...filters, query: event.target.value })}
            className="min-h-12 w-full rounded-full border border-field-line bg-surface pr-4 pl-12 text-base placeholder:text-ink-muted"
          />
        </div>
        <select
          name="contact-stage"
          aria-label="Filtrar por etapa"
          value={stage ?? ""}
          onChange={({ target }) =>
            onChange({ ...filters, stage: isDealStage(target.value) ? target.value : null })
          }
          className="min-h-12 rounded-full border border-field-line bg-surface px-4 text-base"
        >
          <option value="">Todas las etapas</option>
          {stages.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {tags.length > 0 && (
        <div className="flex items-start gap-2">
          <div
            role="group"
            aria-label="Filtrar por etiqueta"
            className="flex max-h-28 min-w-0 flex-wrap gap-1.5 overflow-y-auto p-1"
          >
            {tags.map(({ id, name }) => {
              const chosen = tagIds.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={chosen}
                  onClick={() =>
                    onChange({
                      ...filters,
                      tagIds: chosen ? tagIds.filter((other) => other !== id) : [...tagIds, id],
                    })
                  }
                  className="flex min-h-11 items-center gap-1.5 rounded-xl border border-field-line bg-surface px-3.5 text-left text-sm font-medium wrap-anywhere transition-colors duration-150 aria-pressed:border-action aria-pressed:bg-action aria-pressed:text-white"
                >
                  <Icon name="tag" className="size-4" />
                  {name}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onManageTags}
              className="min-h-11 rounded-full px-3 text-sm font-semibold text-link underline-offset-4 hover:underline"
            >
              Editar etiquetas
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
