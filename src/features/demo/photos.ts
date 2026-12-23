/** People of the demo with a stock photo in public/demo. See public/demo/CREDITS.md. */
const people = new Set([
  "camila",
  "esteban",
  "ines",
  "noelia",
  "oscar",
  "ramiro",
  "tomas",
  "valeria",
  "yesenia",
]);

/** The fictional address identifies them: nobody real can have an email at example.com. */
export function demoPhoto(email: string | null): string | null {
  const [person, domain] = email?.split("@") ?? [];
  return domain === "example.com" && people.has(person) ? `/demo/${person}.jpg` : null;
}
