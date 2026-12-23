import { phoneKey } from "../../lib/phone";
import { normalizeText } from "./search";

export type DuplicateReason = "phone" | "email" | "name";

export type Comparable = { id: string; name: string; email: string | null; phone: string | null };

export type DuplicatePair<T> = { first: T; second: T; reasons: DuplicateReason[] };

export type DuplicateMatch = {
  id: string;
  name: string;
  company: string | null;
  reasons: DuplicateReason[];
};

const reasonLabels: Record<DuplicateReason, string> = {
  phone: "mismo teléfono",
  email: "mismo correo",
  name: "mismo nombre",
};

/** For example "mismo teléfono y mismo nombre". */
export function describeReasons(reasons: DuplicateReason[]): string {
  const labels = reasons.map((reason) => reasonLabels[reason]);
  return labels.length < 2 ? labels.join() : `${labels.slice(0, -1).join(", ")} y ${labels.at(-1)}`;
}

type Keys = Record<DuplicateReason, string | null>;

function textKey(text: string | null): string | null {
  return (text && normalizeText(text).replace(/\s+/g, " ")) || null;
}

function keysOf({ name, email, phone }: Omit<Comparable, "id">): Keys {
  return { phone: phone ? phoneKey(phone) : null, email: textKey(email), name: textKey(name) };
}

const allReasons: DuplicateReason[] = ["phone", "email", "name"];

function sharedReasons(a: Keys, b: Keys): DuplicateReason[] {
  return allReasons.filter((reason) => a[reason] !== null && a[reason] === b[reason]);
}

/** The same for both orders. The database stores the smaller id first. */
export function pairKey(a: string, b: string): string {
  return a < b ? `${a} ${b}` : `${b} ${a}`;
}

/** Pairs that share a phone, email or name, except those the user marked as different people. */
export function findDuplicates<T extends Comparable>(
  contacts: T[],
  distinct: Set<string>,
): DuplicatePair<T>[] {
  const pairs = new Map<string, DuplicatePair<T>>();
  const seen = new Map<string, T[]>();

  for (const contact of contacts) {
    const keys = keysOf(contact);
    for (const reason of allReasons) {
      if (keys[reason] === null) continue;
      const slot = `${reason} ${keys[reason]}`;
      const matches = seen.get(slot) ?? [];
      for (const other of matches) {
        const key = pairKey(other.id, contact.id);
        const pair = pairs.get(key);
        if (pair) pair.reasons.push(reason);
        else if (!distinct.has(key)) pairs.set(key, { first: other, second: contact, reasons: [reason] });
      }
      seen.set(slot, [...matches, contact]);
    }
  }
  return [...pairs.values()];
}

/**
 * Contacts that look like the one being saved. When editing, `id` leaves out the contact itself
 * and what it already shared before, so the same warning does not come back on every change.
 */
export function findMatches<T extends Comparable & { company: string | null }>(
  input: Omit<Comparable, "id">,
  contacts: T[],
  distinct: Set<string>,
  id: string | null = null,
): DuplicateMatch[] {
  const keys = keysOf(input);
  const before = contacts.find((contact) => contact.id === id);
  const oldKeys = before && keysOf(before);

  return contacts.flatMap((contact) => {
    if (contact.id === id || (id && distinct.has(pairKey(id, contact.id)))) return [];
    const otherKeys = keysOf(contact);
    const reasons = sharedReasons(keys, otherKeys);
    const known = oldKeys ? sharedReasons(oldKeys, otherKeys) : [];
    if (reasons.every((reason) => known.includes(reason))) return [];
    return [{ id: contact.id, name: contact.name, company: contact.company, reasons }];
  });
}
