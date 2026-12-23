import { createHash } from "node:crypto";
import { addDays } from "../../lib/dates";
import type { ActivityType } from "../activities/types";

type DealStage = "new" | "contacted" | "proposal" | "negotiation" | "won" | "lost";

type DemoContact = {
  key: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  notes: string | null;
  deal: { title: string; amount: number; stage: DealStage };
  activity: { type: ActivityType; description: string; daysAgo: number };
  task: { title: string; dueInDays: number };
};

// Fictional people. example.com is reserved, so these addresses cannot reach anyone.
export const demoContacts: DemoContact[] = [
  {
    key: "valeria",
    name: "Valeria Montes",
    company: "Panadería La Espiga",
    email: "valeria@example.com",
    phone: "555-0101",
    notes: "Prefiere que la llamen antes de las 10.",
    deal: { title: "Horno de convección", amount: 2400, stage: "proposal" },
    activity: { type: "call", description: "Pidió una cotización con instalación incluida.", daysAgo: 1 },
    task: { title: "Enviar la cotización del horno", dueInDays: 0 },
  },
  {
    key: "tomas",
    name: "Tomás Echeverría",
    company: "Ferretería El Tornillo",
    email: "tomas@example.com",
    phone: "555-0102",
    notes: null,
    deal: { title: "Estanterías para bodega", amount: 1150, stage: "contacted" },
    activity: { type: "email", description: "Recibió el catálogo de estanterías.", daysAgo: 2 },
    task: { title: "Llamar para resolver dudas del catálogo", dueInDays: 1 },
  },
  {
    key: "ines",
    name: "Inés Carrasco",
    company: "Veterinaria Patitas",
    email: "ines@example.com",
    phone: "555-0103",
    notes: "Decide junto con su socio.",
    deal: { title: "Mesa de exploración", amount: 890, stage: "negotiation" },
    activity: { type: "meeting", description: "Visitó la tienda y comparó dos modelos.", daysAgo: 4 },
    task: { title: "Confirmar el descuento por pago al contado", dueInDays: -1 },
  },
  {
    key: "ramiro",
    name: "Ramiro Solís",
    company: "Café Brújula",
    email: "ramiro@example.com",
    phone: "555-0104",
    notes: "Abre su segundo local en primavera.",
    deal: { title: "Equipo para segundo local", amount: 5200, stage: "new" },
    activity: { type: "note", description: "Llegó recomendado por otro cliente.", daysAgo: 3 },
    task: { title: "Agendar la primera visita", dueInDays: 3 },
  },
  {
    key: "noelia",
    name: "Noelia Bravo",
    company: "Estudio Lienzo",
    email: "noelia@example.com",
    phone: "555-0105",
    notes: null,
    deal: { title: "Iluminación del estudio", amount: 760, stage: "won" },
    activity: { type: "call", description: "Confirmó que la instalación quedó bien.", daysAgo: 6 },
    task: { title: "Preguntar si necesita algo más", dueInDays: 7 },
  },
];

/** The same owner and key always give the same id, so a retry cannot duplicate rows. */
function stableId(ownerId: string, key: string): string {
  const hex = createHash("sha256").update(`${ownerId}:${key}`).digest("hex");
  const variant = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `8${hex.slice(13, 16)}`,
    `${variant}${hex.slice(17, 20)}`,
    hex.slice(20, 32),
  ].join("-");
}

export function buildDemoData(ownerId: string, today: string) {
  const contactId = (key: string) => stableId(ownerId, `contact:${key}`);
  const link = (kind: string, key: string) => ({
    id: stableId(ownerId, `${kind}:${key}`),
    owner_id: ownerId,
    contact_id: contactId(key),
  });

  return {
    contacts: demoContacts.map(({ key, name, company, email, phone, notes }) => ({
      id: contactId(key),
      owner_id: ownerId,
      name,
      company,
      email,
      phone,
      notes,
    })),
    deals: demoContacts.map(({ key, deal }) => ({ ...link("deal", key), ...deal, position: 0 })),
    activities: demoContacts.map(({ key, activity }) => ({
      ...link("activity", key),
      type: activity.type,
      description: activity.description,
      occurred_on: addDays(today, -activity.daysAgo),
    })),
    tasks: demoContacts.map(({ key, task }) => ({
      ...link("task", key),
      title: task.title,
      due_date: addDays(today, task.dueInDays),
      done: false,
    })),
  };
}
