import { isDate } from "../../lib/dates";
import { isUuid } from "../contacts/validation";
import { parseAmount } from "./amount";
import { isDealStage } from "./stages";
import type { DealFieldErrors, DealInput } from "./types";

type ValidationResult =
  | { ok: true; data: DealInput }
  | { ok: false; fieldErrors: DealFieldErrors };

/** Accepts unknown because Server Actions can receive any payload. */
export function validateDealInput(input: unknown): ValidationResult {
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  const { contactId, stage } = raw;
  const amount = parseAmount(typeof raw.amount === "string" ? raw.amount : "");

  const expectedCloseOn = raw.expectedCloseOn || null;

  const fieldErrors: DealFieldErrors = {};
  if (!title) fieldErrors.title = "Escribe un título para la oportunidad.";
  if (!isUuid(contactId)) fieldErrors.contactId = "Elige un contacto.";
  if (!amount.ok) fieldErrors.amount = amount.error;
  if (!isDealStage(stage)) fieldErrors.stage = "Elige una etapa.";
  if (expectedCloseOn !== null && !isDate(expectedCloseOn)) {
    fieldErrors.expectedCloseOn = "Elige una fecha válida o deja el campo vacío.";
  }

  // Repeats the checks so TypeScript knows the final types.
  if (
    !title ||
    !isUuid(contactId) ||
    !amount.ok ||
    !isDealStage(stage) ||
    (expectedCloseOn !== null && !isDate(expectedCloseOn))
  ) {
    return { ok: false, fieldErrors };
  }
  return { ok: true, data: { title, contactId, amount: amount.amount, stage, expectedCloseOn } };
}
