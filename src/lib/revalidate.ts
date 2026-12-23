import { revalidatePath } from "next/cache";

/** Contacts, deals and tasks appear in several sections, so a change refreshes all of them. */
export function revalidateApp() {
  revalidatePath("/(app)", "layout");
}
