/** One or two letters to show when there is no photo. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  const picked = words.length > 1 ? [words[0], words[1]] : words;
  return picked.map((word) => Array.from(word)[0] ?? "").join("").toLocaleUpperCase("es");
}
