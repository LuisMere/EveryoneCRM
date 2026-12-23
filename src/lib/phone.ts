/** Phones without a country code are from the Dominican Republic. */
const DEFAULT_COUNTRY = "1";

/** The number itself, without an extension or a second phone written after it. */
function mainPart(text: string): string {
  return text.trim().split(/[a-z#,;/]/i)[0];
}

/** Digits with the country code, or null when the number is not complete. */
export function fullPhone(text: string): string | null {
  const main = mainPart(text);
  let digits = main.replace(/\D/g, "");
  let hasCountry = main.trimStart().startsWith("+") || main.trimStart().startsWith("(+");

  if (!hasCountry && digits.startsWith("00")) {
    digits = digits.slice(2);
    hasCountry = true;
  }
  if (!hasCountry && digits.length === 10) return DEFAULT_COUNTRY + digits;
  if (!hasCountry && digits.length < 11) return null;
  // Country code 1 always comes with ten more digits.
  if (digits.startsWith("1")) return digits.length === 11 ? digits : null;
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

/** Opens a chat without sending anything. */
export function whatsAppUrl(phone: string): string | null {
  const digits = fullPhone(phone);
  return digits && `https://wa.me/${digits}`;
}

/** The same for two ways of writing one phone. Null when it has no digits. */
export function phoneKey(phone: string): string | null {
  return fullPhone(phone) ?? (mainPart(phone).replace(/\D/g, "") || null);
}
