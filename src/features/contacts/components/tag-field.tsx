"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { addTag, tagKey, validateTagName, type Tag } from "../tags";

export type TagDraft = {
  /** Names chosen for the contact. */
  names: string[];
  /** Text in the box that has not been added yet. */
  text: string;
};

type Props = {
  tags: Tag[];
  value: TagDraft;
  error?: string;
  onChange: (value: TagDraft) => void;
};

/** Turns the existing tags on or off and adds new ones. */
export function TagField({ tags, value, error, onChange }: Props) {
  const [ownError, setOwnError] = useState("");
  // Tags that were typed here stay in the list even if they are turned off.
  const [typed, setTyped] = useState<string[]>([]);
  const options = typed.reduce(addTag, tags.map(({ name }) => name));
  const message = ownError || error;
  const isChosen = (name: string) => value.names.some((other) => tagKey(other) === tagKey(name));

  function toggle(name: string) {
    const names = isChosen(name)
      ? value.names.filter((other) => tagKey(other) !== tagKey(name))
      : addTag(value.names, name);
    onChange({ ...value, names });
  }

  function add() {
    const result = validateTagName(value.text);
    if (!result.ok) return setOwnError(result.error);
    setOwnError("");
    setTyped((current) => addTag(current, result.name));
    onChange({ names: addTag(value.names, result.name), text: "" });
  }

  return (
    <fieldset>
      <legend className="mb-1.5 font-medium">Etiquetas</legend>
      {options.length > 0 && (
        <div className="mb-2 flex max-h-36 flex-wrap gap-1.5 overflow-y-auto p-1">
          {options.map((name) => (
            <button
              key={tagKey(name)}
              type="button"
              aria-pressed={isChosen(name)}
              onClick={() => toggle(name)}
              className="min-h-11 rounded-xl border border-field-line bg-surface px-3.5 text-sm font-medium wrap-anywhere transition-colors duration-150 aria-pressed:border-action aria-pressed:bg-action aria-pressed:text-white"
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <input
          name="newTag"
          aria-label="Nueva etiqueta"
          placeholder="Nueva etiqueta"
          autoComplete="off"
          value={value.text}
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? "newTag-error" : undefined}
          onChange={(event) => {
            setOwnError("");
            onChange({ ...value, text: event.target.value });
          }}
          onKeyDown={(event) => {
            // Enter adds the tag instead of saving the contact.
            if (event.key !== "Enter" || event.nativeEvent.isComposing || !value.text.trim()) return;
            event.preventDefault();
            add();
          }}
          className="min-h-11 w-full min-w-0 rounded-xl border border-field-line bg-surface px-3.5 py-2.5 text-base placeholder:text-ink-muted aria-invalid:border-2 aria-invalid:border-urgent"
        />
        <Button variant="secondary" onClick={add}>
          Agregar
        </Button>
      </div>
      {message && (
        <p id="newTag-error" className="mt-1.5 text-sm font-medium text-urgent">
          {message}
        </p>
      )}
    </fieldset>
  );
}
