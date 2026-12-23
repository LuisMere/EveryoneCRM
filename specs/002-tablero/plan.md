# Plan 002: Tablero de oportunidades

Aprobado el 2026-12-23. Las tareas están en `tasks.md`.

## Cómo se hará
- **Ruta nueva `/board`**, leída en el servidor. "Probar demo" pasará a llevar ahí.
- **Código en `src/features/deals/`**: reglas puras con tests, lectura, Server Actions y componentes. Reutiliza los diálogos, campos y mensajes de Contactos.
- **Arrastrar con `@dnd-kit`**, ya instalado, con teclado y anuncios en español. Sin dependencias nuevas.
- **Movimiento inmediato en pantalla** con `useOptimistic`: si el guardado falla, la tarjeta vuelve a su lugar.
- **Mover = una función en la base, `move_deal`**: cambia la etapa y reordena todo o nada. Se ejecuta con los permisos del usuario, así que RLS sigue protegiendo los datos.
- **Tarjetas nuevas, o que cambian de etapa al editarlas**: se guardan con una posición menor que la primera, sin reordenar las demás.
- **Montos**: se aceptan `1200`, `1200.50` y `1,200.50`; se suman en centavos para evitar errores de redondeo.

## Riesgos
- Arrastrar y desplazar el tablero pueden interferir: el arrastre empezará tras mover el ratón unos píxeles, y "Mover a…" siempre estará disponible.
- Dos pestañas abiertas pueden mostrar un orden distinto hasta recargar; la spec lo deja fuera de alcance.
- Las pruebas crearán uno o dos usuarios anónimos más en tu Supabase.
