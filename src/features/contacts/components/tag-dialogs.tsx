"use client";

import { Button } from "@/components/ui/button";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { FormDialog } from "@/components/ui/form-dialog";
import { IconButton } from "@/components/ui/icon-button";
import { deleteTag, renameTag } from "../tag-actions";
import { validateTagName, type Tag } from "../tags";

export type TagWithCount = Tag & { count: number };

function countLabel(count: number): string {
  if (count === 0) return "Sin contactos";
  return count === 1 ? "1 contacto" : `${count} contactos`;
}

type ManagerProps = {
  tags: TagWithCount[];
  onRename: (tag: TagWithCount) => void;
  onDelete: (tag: TagWithCount) => void;
  onClose: () => void;
};

export function TagManagerDialog({ tags, onRename, onDelete, onClose }: ManagerProps) {
  return (
    <Dialog title="Tus etiquetas" onClose={onClose}>
      <ul className="mt-4 max-h-[50dvh] divide-y divide-line overflow-y-auto">
        {tags.map((tag) => (
          <li key={tag.id} className="flex items-center gap-2 py-2 pr-1">
            <div className="min-w-0 flex-1">
              <p className="font-semibold wrap-anywhere">{tag.name}</p>
              <p className="text-sm text-ink-muted">{countLabel(tag.count)}</p>
            </div>
            <IconButton icon="pencil" label={`Cambiar el nombre de ${tag.name}`} onClick={() => onRename(tag)} />
            <IconButton
              icon="trash"
              label={`Eliminar la etiqueta ${tag.name}`}
              onClick={() => onDelete(tag)}
              className="text-urgent"
            />
          </li>
        ))}
      </ul>
      <div className="mt-5 flex justify-end">
        <Button variant="secondary" className="w-full sm:w-auto" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </Dialog>
  );
}

type TagProps = { tag: TagWithCount; onDone: () => void; onClose: () => void };

export function RenameTagDialog({ tag, onDone, onClose }: TagProps) {
  return (
    <FormDialog<"name">
      title="Cambiar nombre"
      submitLabel="Guardar cambios"
      validate={({ name }) => {
        const result = validateTagName(name);
        return result.ok ? result : { ok: false, fieldErrors: { name: result.error } };
      }}
      save={({ name }) => renameTag(tag.id, name)}
      onSaved={onDone}
      onClose={onClose}
    >
      {(errors) => (
        <TextField
          label="Nombre de la etiqueta"
          name="name"
          required
          autoFocus
          autoComplete="off"
          defaultValue={tag.name}
          error={errors.name}
        />
      )}
    </FormDialog>
  );
}

export function DeleteTagDialog({ tag, onDone, onClose }: TagProps) {
  return (
    <ConfirmDeleteDialog
      title="Eliminar etiqueta"
      confirmLabel="Eliminar etiqueta"
      onConfirm={() => deleteTag(tag.id)}
      onDeleted={onDone}
      onClose={onClose}
    >
      Vas a eliminar la etiqueta <strong>{tag.name}</strong>.{" "}
      {tag.count === 0
        ? "Ningún contacto la tiene."
        : tag.count === 1
          ? "La tiene 1 contacto, que seguirá en tu lista."
          : `La tienen ${tag.count} contactos, que seguirán en tu lista.`}
    </ConfirmDeleteDialog>
  );
}
