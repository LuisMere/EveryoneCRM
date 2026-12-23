const PLAIN = /^\d+(\.\d{1,2})?$/;
const WITH_COMMAS = /^\d{1,3}(,\d{3})+(\.\d{1,2})?$/;
// Keeps every amount, and the sum of many of them, exact in cents.
const MAX_AMOUNT = 999_999_999.99;

type ParsedAmount = { ok: true; amount: number | null } | { ok: false; error: string };

export function parseAmount(text: string): ParsedAmount {
  const value = text.trim().replace(/^\$\s*/, "");
  if (!value) return { ok: true, amount: null };

  if (!PLAIN.test(value) && !WITH_COMMAS.test(value)) {
    return { ok: false, error: "Escribe el monto solo con números, por ejemplo 1200 o 1200.50." };
  }

  const amount = Number(value.replaceAll(",", ""));
  if (amount > MAX_AMOUNT) return { ok: false, error: "El monto es demasiado grande." };
  return { ok: true, amount };
}

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatAmount(amount: number): string {
  return dollars.format(amount);
}

/** Adds in cents: 0.1 + 0.2 is not 0.3 with decimals. */
export function sumAmounts(items: { amount: number | null }[]): number {
  return items.reduce((cents, { amount }) => cents + Math.round((amount ?? 0) * 100), 0) / 100;
}
