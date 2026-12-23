## Estado actual
Plan 001 aprobado. Avance en `specs/001-contactos/tasks.md`: T1–T4 y T6 hechas; T5 y T7 escritas, sin probar con datos reales.

## Decisiones
- Next.js 16 (App Router) + Supabase SSR.
- RLS estricto por `owner_id = auth.uid()`.
- Sesión demo anónima para permitir prueba inmediata sin registro manual inicial.
- Eliminación en cascada en Postgres para contactos y sus dependencias.
- La portada no redirige si hay sesión: RF-1 pide que "Probar demo" la reutilice, y así se puede reintentar un sembrado fallido.
- Sembrado demo: ids estables por usuario y marca `demo_seeded` en `user_metadata` (no se usa para autorizar).
- Los botones usan índigos más oscuros que #6366F1, porque el texto blanco sobre ese color no llega a contraste AA.

## Herramientas
- Claude Code lee `.mcp.json`; opencode lee `opencode.json`. Si cambias un MCP, cambia ambos.
- Las skills viven en `.agents/skills/`. `.claude/skills` es un enlace local ignorado por git; en un clon nuevo (PowerShell, desde la raíz):
  `New-Item -ItemType Directory -Force .claude; New-Item -ItemType Junction -Path .claude\skills -Target (Resolve-Path .agents\skills)`

## Pendiente
1. Aplicar `20261223000000_contact_ownership.sql` en Supabase (requiere aprobación). Sin ella, `authenticated` no tiene permisos en las tablas.
2. CAPTCHA desactivado en Supabase durante el desarrollo (2026-12-23). Integrarlo y reactivarlo antes de publicar.
3. Probar T5 y T7 con datos reales y cerrar T9.
