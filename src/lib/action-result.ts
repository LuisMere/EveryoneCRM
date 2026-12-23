export type FieldErrors<Field extends string> = Partial<Record<Field, string>>;

export type ActionResult<Field extends string = never> =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: FieldErrors<Field> };
