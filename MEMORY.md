## Estado actual
Spec 001 (contactos y base) terminada y verificada con Supabase real. Detalle en `specs/001-contactos/tasks.md`.
Spec 002 (tablero) terminada y verificada con Supabase real. Detalle en `specs/002-tablero/tasks.md`.
Spec 003 (actividades y tareas) terminada y verificada con Supabase real. Detalle en `specs/003-actividades-tareas/tasks.md`.

## Decisiones
- Next.js 16 (App Router) + Supabase SSR.
- RLS estricto por `owner_id = auth.uid()`.
- Sesión demo anónima para permitir prueba inmediata sin registro manual inicial.
- Eliminación en cascada en Postgres para contactos y sus dependencias.
- La portada no redirige si hay sesión: RF-1 pide que "Probar demo" la reutilice, y así se puede reintentar un sembrado fallido.
- Sembrado demo: ids estables por usuario y marca `demo_seeded` en `user_metadata` (no se usa para autorizar).
- Los botones usan índigos más oscuros que #6366F1, porque el texto blanco sobre ese color no llega a contraste AA.
- Mover oportunidades pasa por la función SQL `move_deal` (todo o nada). `board.ts` sigue la misma regla de orden: si cambia una, cambia la otra.
- Montos solo en dólares. Se validan en la app y en la base (nunca negativos).
- Diseño rehecho (2026-12-23) a partir de las dos imágenes de `docs/design/`: marco lavanda, barra lateral índigo (abajo en el celular), resumen con monto por etapa, tarjeta rosa de ganado e iconos por etapa. Sin fotos ni avatares, como pide `design.md`; cada contacto muestra las etapas de sus oportunidades.
- Los colores nuevos son variables en `globals.css`; `bg-panel` y `bg-pink-panel` son los dos fondos con degradado.
- Fechas de tareas y actividades: texto `AAAA-MM-DD` sin hora (`src/lib/dates.ts`). "Hoy" siempre es el día del navegador (`useToday`), nunca el del servidor.
- Formularios nuevos: usar `FormDialog`; borrados: `ConfirmDeleteDialog`.

## Herramientas
- Claude Code lee `.mcp.json`; opencode lee `opencode.json`. Si cambias un MCP, cambia ambos.
- Las skills viven en `.agents/skills/`. `.claude/skills` es un enlace local ignorado por git; en un clon nuevo (PowerShell, desde la raíz):
  `New-Item -ItemType Directory -Force .claude; New-Item -ItemType Junction -Path .claude\skills -Target (Resolve-Path .agents\skills)`

## Pendiente
1. Escribir y aprobar la spec 004 (pantalla Hoy: tareas de todos los contactos).
2. CAPTCHA desactivado en Supabase durante el desarrollo (2026-12-23). Integrarlo y reactivarlo antes de publicar.
3. La migración inicial se aplicó a mano y no consta en el historial de Supabase; tenerlo en cuenta antes de usar `supabase db push`.
