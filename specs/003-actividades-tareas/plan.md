# Plan 003: Actividades y tareas

Escrito el 2026-12-23, tras aprobar la spec. Las tareas están en `tasks.md`.

## Cómo se hará
- **Ruta nueva `/contacts/[id]`**, leída en el servidor con una sola consulta: contacto, oportunidades, actividades y tareas. Un contacto ajeno o inexistente da el mismo mensaje, porque RLS devuelve lo mismo en ambos casos.
- **Código en `src/features/activities/` y `src/features/tasks/`**: validación, Server Actions y formularios. La página y el orden del historial van en `src/features/contacts/`.
- **Fechas en `src/lib/dates.ts`**, como texto `AAAA-MM-DD` y sin hora, con tests.
- **"Hoy" sale del navegador.** El servidor no conoce la zona horaria del usuario: envía la página sin las palabras "Hoy" o "Atrasada", y el navegador las añade al abrirla.
- **Fecha futura:** el formulario la compara con el día del usuario. El servidor la vuelve a comprobar con el día más adelantado del planeta, así que rechaza datos absurdos sin bloquear a nadie.
- **Marcar y desmarcar al instante** con `useOptimistic`: si el guardado falla, la tarea vuelve a su lugar.
- **Eliminar el contacto desde su página** lleva a Contactos en el mismo paso, sin pasar por "No encontramos este contacto".
- **Piezas compartidas nuevas:** un formulario en ventana y una confirmación de borrado. La confirmación sustituye a las dos que ya eran casi iguales.
- **Demo:** los ejemplos usarán el día del usuario y las actividades tendrán fechas de días anteriores.
- Sin dependencias nuevas.

## Migración
`activities_and_tasks` (`20261223172630`), aplicada el 2026-12-23:
- `activities.occurred_on` (fecha, obligatoria). Las existentes toman el día en que se crearon.
- `activities.type` solo admite `call`, `email`, `meeting` y `note`.
- `tasks.completed_on` (fecha). La base exige que exista solo si la tarea está hecha.
- RLS, permisos e índices no cambian: las reglas actuales ya cubren las columnas nuevas.

## Riesgos
- El código nuevo necesita la migración, así que hay que aplicarla antes de publicar esta versión en otro entorno.
- El nombre del contacto pasa a ser un enlace dentro de una tarjeta que se arrastra: hay que probar que arrastrar no abra la página.
- Las pruebas crearán uno o dos usuarios anónimos más en Supabase.
