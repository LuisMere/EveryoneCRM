# Plan 001: Contactos y base del sistema

## 1. Objetivo y alcance
Implementar la primera rebanada vertical del CRM: acceso demo con sesión anónima, gestión de contactos (crear, listar, editar, buscar y eliminar con confirmación y cascada) y la base de interfaz y seguridad.

Quedan fuera de este plan: tablero Kanban (Spec 002), registro de actividades y gestión de tareas (Spec 003), pantalla Hoy (Spec 004), pulido/despliegue (Spec 005).

## 2. Constitución aplicada
1. **Claro para cualquiera:** la pantalla de contactos tendrá una acción principal visible ("Nuevo contacto") y la demo una sola acción ("Probar demo").
2. **La spec manda:** cada parte de abajo referencia los requisitos que cubre.
3. **Datos privados:** RLS por `owner_id = auth.uid()` y validación de sesión en cada Server Action; restricción de mismo dueño en relaciones.
4. **Lógica separada y con tests:** validadores, búsqueda y datos demo en módulos puros con Vitest; UI y Server Actions delgadas.
5. **Carga, vacío y error:** `loading.tsx`, `error.tsx` y estados vacíos explícitos en contactos y demo.
6. **Accesible:** teclado, foco visible, `aria-*`, contraste alto, 375 px, tema oscuro persistente y movimiento reducido.

## 3. Arquitectura y flujo
```
Navegador
  └─ src/proxy.ts (renombra middleware; refresca y valida sesión con Supabase SSR)
       └─ Server Components (src/app/contacts/page.tsx) leen contactos con RLS
            ├─ Client Components: búsqueda, formulario, diálogo de borrado
            └─ Server Actions (src/features/contacts/actions.ts)
                 └─ Supabase Postgres con RLS
```

- Next.js 16 App Router: Server Components por defecto; `"use client"` solo para interacción.
- Sin dependencias nuevas: validación y filtros se escriben en TypeScript; animaciones con `motion/react` ya instalado.

## 4. Plan por capas

### A. Base de sesión, layout y tema
**Cubre:** RF-1 (sesión), RNF de tema, accesibilidad e interfaz en español.

- Renombrar `src/middleware.ts` a `src/proxy.ts` con export `proxy` (convención Next.js 16 y `AGENTS.md`).
- Ajustar `src/lib/supabase/proxy.ts`: validar sesión con `getClaims()` y mantener sincronización de cookies (`getAll/setAll`).
- `src/app/layout.tsx`: `lang="es"`, fuente Inter, metadata "CRM ligero", layout base responsive.
- `src/app/globals.css`: tokens de `docs/design/design.md` (colores, radios, sombras, tipografía), modo claro/oscuro con `prefers-color-scheme` y clase/atributo persistente, regla global de `prefers-reduced-motion`.
- Componente de tema mínimo para alternar claro/oscuro y persistir preferencia en `localStorage`.

### B. Base de datos, RLS y relaciones
**Cubre:** seguridad, RF-10 (cascada) y la regla de mismo dueño.

- Mantener la migración inicial ya aplicada.
- Crear `supabase/migrations/20261223000000_contact_ownership.sql`:
  - `unique (id, owner_id)` en `contacts` para permitir FK compuestas.
  - Reemplazar las FK simples `contact_id` de `deals`, `activities` y `tasks` por FK compuestas `(contact_id, owner_id) → contacts(id, owner_id) ON DELETE CASCADE`, garantizando que un registro solo apunte a un contacto del mismo dueño.
  - Rehacer políticas RLS de las 4 tablas con `USING (owner_id = auth.uid())` y `WITH CHECK (owner_id = auth.uid())` explícitos para `select`, `insert`, `update`, `delete`.
  - Índices en `owner_id` y `(contact_id, owner_id)` para consultas eficientes.
- Verificar aplicando la migración en Supabase y probando lectura/escritura anónima autenticada.

### C. Dominio y lógica pura (con tests)
**Cubre:** RF-2, RF-3, RF-4, RF-1 (datos demo), constitución 4.

Archivos previstos en `src/features/contacts/`:
- `types.ts`: `Contact`, `ContactInput`, `ContactFieldErrors`.
- `validation.ts`:
  - `validateContactInput(input)`: recorta espacios, exige `name` no vacío, convierte opcionales vacíos a `null`, devuelve errores por campo.
  - `toContactPayload(input, ownerId)`.
- `search.ts`: `normalizeText` (minúsculas y sin diacríticos) y `filterContacts(contacts, query)` por nombre o empresa.
- `src/features/demo/seed-data.ts`: datos ficticios tipados (contactos con oportunidades, actividades y tareas asociadas) y `hasExistingData`/payload builders idempotentes.
- Tests Vitest:
  - `validation.test.ts`: nombre vacío/solo espacios, recorte, opcionales vacíos, contacto válido.
  - `search.test.ts`: coincidencia por nombre/empresa, mayúsculas, acentos, consulta vacía, sin resultados.
  - `seed-data.test.ts`: estructura válida, `owner_id` aplicado, relaciones coherentes, sin datos reales.

### D. Datos y Server Actions
**Cubre:** RF-1, RF-2, RF-3, RF-10, seguridad.

- `src/features/contacts/queries.ts` (solo servidor): `listContacts()` lee contactos del usuario autenticado ordenados por `created_at desc`.
- `src/features/contacts/actions.ts` (`"use server"`):
  - `createContact(input)`: valida sesión, valida datos con el módulo puro, inserta con `owner_id` del usuario, revalida `/contacts`.
  - `updateContact(id, input)`: igual que crear, actualiza solo contacto del usuario.
  - `deleteContact(id)`: valida sesión, elimina por `id` (RLS/cascada), revalida.
  - Todas devuelven resultado tipado `{ ok: true } | { ok: false, error }` con mensajes en español, sin lanzar errores crudos a la UI.
- `src/features/demo/actions.ts`: `startDemo()` crea/reutiliza sesión anónima (`signInAnonymously` si no hay usuario), verifica si ya existen datos, siembra datos ficticios solo si faltan, y devuelve éxito/error. Idempotente ante reintentos.
- Manejo de `redirect` tras demo hacia `/contacts`.

### E. Interfaz de usuario
**Cubre:** RF-1, RF-2, RF-3, RF-4, RF-10, RNF de accesibilidad, responsive, estados y diseño.

Componentes base en `src/components/ui/` (Tailwind + tokens):
- `button.tsx`, `input.tsx`, `textarea.tsx`, `dialog.tsx` (foco atrapado, Escape, retorno de foco), `empty-state.tsx`, `error-state.tsx`, `spinner.tsx`/`skeleton.tsx`.
- Animaciones con `motion/react` de 150–300 ms, desactivadas o reducidas si `prefers-reduced-motion`.

Pantallas/rutas:
- `src/app/page.tsx`: landing mínima en español con acción principal "Probar demo" (client component con estado pendiente y error) que llama a `startDemo()`; si hay sesión activa, redirige a `/contacts`.
- `src/app/contacts/page.tsx`: Server Component que lista contactos; `loading.tsx` con skeleton accesible; `error.tsx` con mensaje y reintento.
- `src/features/contacts/components/contacts-view.tsx` (client):
  - Cabecera con botón "Nuevo contacto".
  - Buscador en tiempo real usando `filterContacts`.
  - Lista responsive (tarjetas/compacta según ancho, sin avatares; muestra nombre, empresa y contacto).
  - Estado vacío inicial vs. sin resultados de búsqueda.
  - Apertura de formulario para crear/editar y diálogo de confirmación para eliminar con aviso de datos relacionados.
- `contact-form.tsx`: modal accesible con campos `name` (obligatorio), `company`, `email`, `phone`, `notes`; validación en cliente con el mismo módulo puro y errores inline (`aria-invalid`, `aria-describedby`, foco al primer error); estados pendiente/error; cierre con Escape.
- `delete-contact-dialog.tsx`: confirmación explícita con nombre del contacto y aviso de cascada; cancelar no cambia nada; estado pendiente/error.
- Actualización de la lista tras crear/editar/eliminar (revalidación/refresh de servidor), sin recargar manualmente.

### F. Pruebas y verificación
**Cubre:** constitución 4 y 6, RNF.

- `npm test`: tests unitarios de validación, búsqueda y datos demo.
- `npm run lint` y `npm run build`.
- Prueba manual (cuando la migración esté aplicada y `.env.local` configurado):
  - 375 px: layout usable, acciones alcanzables, sin scroll horizontal.
  - Teclado: recorrer y operar formulario, diálogos y búsqueda; Escape cierra; foco vuelve.
  - Movimiento reducido activado en el sistema: sin animaciones molestas.
  - Flujos: Probar demo → lista con datos; crear con nombre vacío → error inline; crear válido → aparece; editar → cambia; buscar por nombre/empresa con/sin acentos; eliminar → confirmación → desaparece y cascada; forzar error de red/Supabase → mensaje en español sin perder datos.

## 5. Mapa de requisitos a partes del plan
| Requisito | Parte del plan | Archivos previstos | Verificación |
| :--- | :--- | :--- | :--- |
| RF-1 Sesión demo y datos propios | A, C, D, E | `src/features/demo/actions.ts`, `seed-data.ts`, `src/app/page.tsx` | Prueba manual + `seed-data.test.ts` |
| RF-2 Crear, listar y editar | B, C, D, E | `validation.ts`, `queries.ts`, `actions.ts`, `contacts-view.tsx`, `contact-form.tsx`, `contacts/page.tsx` | Tests validación + prueba manual |
| RF-3 Validación de nombre | C, E | `validation.ts`, `contact-form.tsx` | `validation.test.ts` + manual |
| RF-4 Búsqueda nombre/empresa | C, E | `search.ts`, `contacts-view.tsx` | `search.test.ts` + manual |
| RF-10 Eliminar con confirmación y cascada | B, D, E | migración de ownership, `deleteContact`, `delete-contact-dialog.tsx` | Prueba manual y SQL |
| RLS y mismo dueño | B, D | migración, `proxy.ts`, `actions.ts`, `queries.ts` | Prueba manual/SQL + revisión |
| Carga, vacío y error | E | `loading.tsx`, `error.tsx`, `empty-state.tsx`, componentes | Manual |
| Accesibilidad, 375 px, tema, movimiento reducido | A, E | `layout.tsx`, `globals.css`, componentes UI | Manual + lint/build |
| Lógica con tests | C, F | tests Vitest | `npm test` |

## 6. Prerrequisitos externos y riesgos
- Aplicar `20261223000000_contact_ownership.sql` en el proyecto Supabase antes de probar.
- Sesiones anónimas ya activadas; CAPTCHA del acceso público, si se activa en Supabase, requiere pasar token a `signInAnonymously` (no bloquea el desarrollo local; se documentará).
- La migración inicial ya está aplicada; no se edita, se corrige con una nueva.
- `opencode.json` mantiene placeholder de `project_ref`; no afecta a la app, solo a MCP.
