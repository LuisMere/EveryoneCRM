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
  tags: string[];
  deals: { title: string; amount: number; stage: DealStage; closesInDays: number }[];
  activities: { type: ActivityType; description: string; daysAgo: number }[];
  tasks: { title: string; dueInDays: number }[];
};

// Fictional people. example.com and the numbers 555-01xx are reserved, so nobody can be reached.
export const demoContacts: DemoContact[] = [
  {
    key: "valeria",
    name: "Valeria Montes",
    company: "Panadería La Espiga",
    email: "valeria@example.com",
    phone: "809-555-0101",
    notes: "Prefiere que la llamen antes de las 10.",
    tags: ["Mayorista", "Zona Norte"],
    deals: [
      { title: "Horno de convección", amount: 2400, stage: "proposal", closesInDays: 2 },
      { title: "Vitrina refrigerada", amount: 1850, stage: "new", closesInDays: 18 },
    ],
    activities: [
      { type: "call", description: "Pidió una cotización con instalación incluida.", daysAgo: 1 },
      { type: "meeting", description: "Mostró el espacio donde irá el horno.", daysAgo: 8 },
    ],
    tasks: [{ title: "Enviar la cotización del horno", dueInDays: 0 }],
  },
  {
    key: "tomas",
    name: "Tomás Echeverría",
    company: "Ferretería El Tornillo",
    email: "tomas@example.com",
    phone: "809-555-0102",
    notes: null,
    tags: ["Mayorista"],
    deals: [
      { title: "Estanterías para bodega", amount: 1150, stage: "contacted", closesInDays: 9 },
      { title: "Carretillas de carga", amount: 640, stage: "won", closesInDays: -12 },
      { title: "Pintura para fachada", amount: 420, stage: "new", closesInDays: 13 },
    ],
    activities: [
      { type: "email", description: "Recibió el catálogo de estanterías.", daysAgo: 2 },
      { type: "note", description: "Las carretillas llegaron completas.", daysAgo: 10 },
    ],
    tasks: [{ title: "Llamar para resolver dudas del catálogo", dueInDays: 1 }],
  },
  {
    key: "ines",
    name: "Inés Carrasco",
    company: "Veterinaria Patitas",
    email: "ines@example.com",
    phone: "809-555-0103",
    notes: "Decide junto con su socio.",
    tags: ["Zona Norte"],
    deals: [
      { title: "Mesa de exploración", amount: 890, stage: "negotiation", closesInDays: -2 },
      { title: "Jaulas de recuperación", amount: 2100, stage: "contacted", closesInDays: 15 },
    ],
    activities: [
      { type: "meeting", description: "Visitó la tienda y comparó dos modelos.", daysAgo: 4 },
    ],
    tasks: [{ title: "Confirmar el descuento por pago al contado", dueInDays: -1 }],
  },
  {
    key: "ramiro",
    name: "Ramiro Solís",
    company: "Café Brújula",
    email: "ramiro@example.com",
    phone: "809-555-0104",
    notes: "Abre su segundo local en primavera.",
    tags: ["Recomendado", "Zona Norte"],
    deals: [
      { title: "Equipo para segundo local", amount: 5200, stage: "new", closesInDays: 20 },
      { title: "Molino de café", amount: 980, stage: "negotiation", closesInDays: 4 },
      { title: "Mesas para terraza", amount: 1600, stage: "proposal", closesInDays: 9 },
    ],
    activities: [
      { type: "note", description: "Llegó recomendado por otro cliente.", daysAgo: 3 },
    ],
    tasks: [{ title: "Agendar la primera visita", dueInDays: 3 }],
  },
  {
    key: "noelia",
    name: "Noelia Bravo",
    company: "Estudio Lienzo",
    email: "noelia@example.com",
    phone: "809-555-0105",
    notes: null,
    tags: ["Recomendado"],
    deals: [
      { title: "Iluminación del estudio", amount: 760, stage: "won", closesInDays: -6 },
      { title: "Caballetes plegables", amount: 310, stage: "new", closesInDays: 10 },
    ],
    activities: [
      { type: "call", description: "Confirmó que la instalación quedó bien.", daysAgo: 6 },
    ],
    tasks: [{ title: "Preguntar si necesita algo más", dueInDays: 7 }],
  },
  {
    key: "camila",
    name: "Camila Duarte",
    company: "Yoga Raíz",
    email: "camila@example.com",
    phone: "809-555-0106",
    notes: "Responde más rápido por WhatsApp.",
    tags: ["Zona Colonial"],
    deals: [
      { title: "Colchonetas y bloques", amount: 540, stage: "proposal", closesInDays: 5 },
      { title: "Espejos para el salón", amount: 1320, stage: "contacted", closesInDays: 16 },
      { title: "Equipo de sonido", amount: 890, stage: "new", closesInDays: 28 },
      { title: "Alfombra acústica", amount: 650, stage: "lost", closesInDays: -7 },
    ],
    activities: [
      { type: "email", description: "Pidió ver los colores disponibles.", daysAgo: 1 },
    ],
    tasks: [{ title: "Mandar fotos de los colores", dueInDays: 0 }],
  },
  {
    key: "yesenia",
    name: "Yesenia Polanco",
    company: "Salón Corona",
    email: "yesenia@example.com",
    phone: "809-555-0108",
    notes: "Cierra los lunes.",
    tags: ["Recomendado", "Zona Colonial"],
    deals: [
      { title: "Sillas de corte", amount: 2750, stage: "proposal", closesInDays: 7 },
      { title: "Lavacabezas", amount: 1100, stage: "new", closesInDays: 25 },
      { title: "Secadores de pie", amount: 920, stage: "negotiation", closesInDays: 0 },
    ],
    activities: [
      { type: "meeting", description: "Probó dos sillas y prefiere la negra.", daysAgo: 3 },
    ],
    tasks: [{ title: "Preparar la propuesta con tres sillas", dueInDays: 2 }],
  },
  {
    key: "esteban",
    name: "Esteban Rivas",
    company: "Clínica Dental Rivas",
    email: "esteban@example.com",
    phone: "809-555-0109",
    notes: "Necesita factura con comprobante fiscal.",
    tags: ["Mayorista"],
    deals: [
      { title: "Mobiliario de recepción", amount: 3600, stage: "negotiation", closesInDays: 6 },
      { title: "Sillas de espera", amount: 870, stage: "won", closesInDays: -20 },
      { title: "Lámparas de trabajo", amount: 1680, stage: "new", closesInDays: 17 },
    ],
    activities: [
      { type: "email", description: "Envió los planos de la recepción.", daysAgo: 2 },
    ],
    tasks: [{ title: "Revisar los planos de la recepción", dueInDays: 4 }],
  },
  {
    key: "oscar",
    name: "Óscar Beltrán",
    company: "Barbería Don Óscar",
    email: "oscar@example.com",
    phone: "809-555-0114",
    notes: "Le gusta pasar por la tienda.",
    tags: ["Zona Norte"],
    deals: [
      { title: "Sillón de barbero", amount: 1450, stage: "won", closesInDays: -3 },
      { title: "Letrero luminoso", amount: 480, stage: "lost", closesInDays: -15 },
      { title: "Espejos con luz", amount: 780, stage: "contacted", closesInDays: 19 },
    ],
    activities: [
      { type: "meeting", description: "Recogió el sillón y quedó contento.", daysAgo: 3 },
    ],
    tasks: [{ title: "Pedirle que nos recomiende", dueInDays: 9 }],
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
  const tagId = (name: string) => stableId(ownerId, `tag:${name}`);
  const link = (kind: string, key: string, index: number) => ({
    id: stableId(ownerId, `${kind}:${key}:${index}`),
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
    tags: [...new Set(demoContacts.flatMap(({ tags }) => tags))].map((name) => ({
      id: tagId(name),
      owner_id: ownerId,
      name,
    })),
    contact_tags: demoContacts.flatMap(({ key, tags }) =>
      tags.map((name) => ({ owner_id: ownerId, contact_id: contactId(key), tag_id: tagId(name) })),
    ),
    deals: demoContacts
      .flatMap(({ key, deals }) =>
        deals.map(({ closesInDays, ...deal }, index) => ({
          ...link("deal", key, index),
          ...deal,
          expected_close_on: addDays(today, closesInDays),
        })),
      )
      // Each stage counts its own positions from 0.
      .map((deal, index, all) => ({
        ...deal,
        position: all.slice(0, index).filter(({ stage }) => stage === deal.stage).length,
      })),
    activities: demoContacts.flatMap(({ key, activities }) =>
      activities.map(({ type, description, daysAgo }, index) => ({
        ...link("activity", key, index),
        type,
        description,
        occurred_on: addDays(today, -daysAgo),
      })),
    ),
    tasks: demoContacts.flatMap(({ key, tasks }) =>
      tasks.map(({ title, dueInDays }, index) => ({
        ...link("task", key, index),
        title,
        due_date: addDays(today, dueInDays),
        done: false,
      })),
    ),
  };
}
