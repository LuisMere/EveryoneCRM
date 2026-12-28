## Estado actual
Spec 001 (contactos y base) terminada y verificada con Supabase real. Detalle en `specs/001-contactos/tasks.md`.
Spec 002 (tablero) terminada y verificada con Supabase real. Detalle en `specs/002-tablero/tasks.md`.
Spec 003 (actividades y tareas) terminada y verificada con Supabase real. Detalle en `specs/003-actividades-tareas/tasks.md`.
Spec 004 (Hoy, WhatsApp, fecha de cierre, calendario, etiquetas y duplicados) terminada y verificada con Supabase real. Detalle en `specs/004-hoy-calendario-contactos/tasks.md`.

## Decisiones
- `.env.example` se mantiene solo en local, fuera de Git, y el README no lleva instalación ni comandos (decisión del usuario, 2026-12-23).
- El producto se llama EveryoneCRM en la interfaz (2026-12-23); antes, "CRM ligero". El título de cada página se completa en `src/app/layout.tsx`.
- Next.js 16 (App Router) + Supabase SSR.
- RLS estricto por `owner_id = auth.uid()`.
- Sesión demo anónima para permitir prueba inmediata sin registro manual inicial.
- Eliminación en cascada en Postgres para contactos y sus dependencias.
- La portada no redirige si hay sesión: RF-1 pide que "Probar demo" la reutilice, y así se puede reintentar un sembrado fallido.
- Sembrado demo: ids estables por usuario y marca `demo_seeded` en `user_metadata` (no se usa para autorizar).
- La demo se reinicia en cada visita (decisión del usuario, 2026-12-23): `src/features/demo/visit.ts` detecta si seguía abierta en alguna pestaña. Solo sesiones anónimas; al crear el registro (spec 005) hay que decidir qué pasa con los datos de quien se registra desde la demo.
- Los botones usan índigos más oscuros que #6366F1, porque el texto blanco sobre ese color no llega a contraste AA.
- Mover oportunidades pasa por la función SQL `move_deal` (todo o nada). `board.ts` sigue la misma regla de orden: si cambia una, cambia la otra.
- Montos solo en dólares. Se validan en la app y en la base (nunca negativos).
- Diseño rehecho (2026-12-23) a partir de las dos imágenes de `docs/design/`: marco lavanda, barra lateral índigo (abajo en el celular), resumen con monto por etapa, tarjeta rosa de ganado e iconos por etapa. Cada contacto muestra las etapas de sus oportunidades.
- Fotos en las tarjetas (2026-12-23, pedido por el usuario): solo para los contactos de la demo, según su correo `@example.com` (`src/features/demo/photos.ts`). No hay columna de foto en la base; el resto muestra sus iniciales.
- Lo que se arrastra en el tablero no se puede girar en su elemento exterior: dnd-kit lo mide y las flechas del teclado fallan.
- Los colores nuevos son variables en `globals.css`; `bg-panel` y `bg-pink-panel` son los dos fondos con degradado.
- Fechas de tareas y actividades: texto `AAAA-MM-DD` sin hora (`src/lib/dates.ts`). "Hoy" siempre es el día del navegador (`useToday`), nunca el del servidor.
- Formularios nuevos: usar `FormDialog`; borrados: `ConfirmDeleteDialog`.
- La app se abre en Hoy (`/today`). Hoy y Calendario comparten `src/features/agenda/`.
- Cada cambio llama a `revalidateApp()`, que refresca todas las secciones.
- Teléfonos sin código de país: República Dominicana (+1). Regla en `src/lib/phone.ts`.
- `normalizeText` (app) y `text_key` (SQL) siguen la misma regla: si cambia una, cambia la otra.
- Guardar un contacto con etiquetas y unir dos contactos pasan por `save_contact` y `merge_contacts` (todo o nada).
- Al borrar un usuario en Supabase se borran todos sus datos.

## Herramientas
- Claude Code lee `.mcp.json`; opencode lee `opencode.json`. Si cambias un MCP, cambia ambos.
- Las skills viven en `.agents/skills/`. `.claude/skills` es un enlace local ignorado por git; en un clon nuevo (PowerShell, desde la raíz):
  `New-Item -ItemType Directory -Force .claude; New-Item -ItemType Junction -Path .claude\skills -Target (Resolve-Path .agents\skills)`

## Próximos pasos
Orden decidido por el usuario (2026-12-24). Cada uno empieza por su spec y necesita su aprobación antes de programar.
1. **Demo vacía (spec 005, siguiente).** Además de la demo con datos, ofrecer una sin datos para empezar de cero. Por preguntar: cómo se elige en la portada, si también se reinicia al cerrarla y si se puede pasar de una a otra.
2. **Login (después).** Propuesta: registro con correo y contraseña, junto con el CAPTCHA, desactivado en Supabase durante el desarrollo (2026-12-23). Por preguntar: qué pasa con los datos de quien se registra desde la demo.
3. **Despliegue en Vercel (al final).** El CAPTCHA debe estar integrado y reactivado antes de publicar.

## A tener en cuenta
- La migración inicial se aplicó a mano y no consta en el historial de Supabase: importa antes de usar `supabase db push`.
- En Supabase quedan usuarios anónimos de prueba. Se pueden borrar, pero solo con permiso del usuario.
- El aviso de hidratación con `bis_skin_checked` viene de la extensión Urban VPN del navegador, no del código.
