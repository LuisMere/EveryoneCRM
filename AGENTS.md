<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# CRM ligero
CRM para vendedores no técnicos: registrar clientes y saber qué hacer hoy.
 
## Stack
Next.js (App Router), TypeScript strict, Tailwind, Motion (motion/react),
@dnd-kit, Supabase (@supabase/ssr), Vitest, Vercel.
 
## Comandos
npm run dev · npm run build · npm run lint · npm test
 
## Estructura
src/app/  src/features/  src/components/ui/  src/lib/supabase/
supabase/migrations/  docs/  specs/
 
## Arquitectura
- Server Components por defecto; "use client" solo para interacción.
- Lecturas en servidor; cambios con Server Actions.
- Cada Server Action valida datos y sesión.
- La sesión se refresca en proxy.ts.
 
## Diseño
- Antes de crear o cambiar una pantalla, lee docs/design/design.md
  y usa la skill frontend-design.
 
## Reglas
- Lee docs/constitution.md, MEMORY.md y la spec activa antes de programar.
- Si algo no está en la spec, pregunta. Una tarea a la vez.
- Código en inglés, interfaz en español.
- No agregues dependencias sin permiso.
 
## Seguridad
- RLS en todas las tablas.
- NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
- Nunca una secret key en variables NEXT_PUBLIC_.
- .env.local no se sube; mantén .env.example.
 
## Verificación
lint, test y build; consola limpia y vista de 375 px.