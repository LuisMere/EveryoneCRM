import type { ActionResult } from "@/lib/action-result";

export const activityTypes = [
  { id: "call", label: "Llamada" },
  { id: "email", label: "Correo" },
  { id: "meeting", label: "Reunión" },
  { id: "note", label: "Nota" },
] as const;

export type ActivityType = (typeof activityTypes)[number]["id"];

export type ActivityInput = { type: ActivityType; description: string; occurredOn: string };

export type Activity = ActivityInput & { id: string; createdAt: string };

export type ActivityField = keyof ActivityInput;

export type ActivityResult = ActionResult<ActivityField>;

export function isActivityType(value: unknown): value is ActivityType {
  return activityTypes.some(({ id }) => id === value);
}

export function activityLabel(type: ActivityType): string {
  return activityTypes.find(({ id }) => id === type)!.label;
}
