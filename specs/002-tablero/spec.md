# Spec 002: Tablero de oportunidades

Estado: **aprobada** (2026-12-23).

## 1. Propósito
Que el vendedor vea de un vistazo en qué etapa está cada venta y pueda moverla a la siguiente. Una oportunidad es una venta posible con un contacto.

Campos de una oportunidad: `title` (obligatorio), `contact_id` (obligatorio), `amount` (opcional, en dólares), `stage` (obligatorio) y `position` (orden dentro de la etapa, lo gestiona el sistema).

### Etapas
| Valor en la base | Nombre en pantalla |
| :--- | :--- |
| `new` | Nueva |
| `contacted` | Contactada |
| `proposal` | Propuesta |
| `negotiation` | Negociación |
| `won` | Ganada |
| `lost` | Perdida |

El orden es fijo y las etapas no se pueden personalizar.

## 2. Requisitos del Sistema (Formato EARS)

### RF-2.1: Ver el tablero
- **Event-driven:** Cuando el usuario abra el tablero, el sistema mostrará sus oportunidades agrupadas por etapa y ordenadas por `position`.
- **Ubiquitous:** Cada tarjeta mostrará el título, el nombre del contacto, su empresa si existe y el monto si existe.
- **Ubiquitous:** Cada etapa mostrará cuántas oportunidades tiene y la suma de sus montos. Las oportunidades sin monto cuentan, pero no suman.
- **Ubiquitous:** Sobre las etapas habrá un resumen con el monto y la cantidad de oportunidades abiertas. En escritorio mostrará también el monto de cada etapa abierta y lo ganado. (Añadido con el rediseño, 2026-12-23.)
- **State-driven:** Mientras se cargan las oportunidades, la vista mostrará un estado de carga accesible.
- **State-driven:** Cuando una etapa esté vacía, su columna seguirá visible y aceptará tarjetas.
- **State-driven:** Cuando el usuario tenga contactos pero ninguna oportunidad, la vista lo invitará a crear la primera.
- **State-driven:** Cuando el usuario no tenga contactos, la vista le explicará que primero necesita uno y lo llevará a Contactos.
- **Unwanted event:** Si falla la carga, el sistema mostrará un error en español y permitirá reintentar.

### RF-2.2: Mover una oportunidad
- **Event-driven:** Cuando el usuario suelte una tarjeta en otra etapa o en otro lugar de la misma etapa, el sistema guardará la nueva etapa y el nuevo orden.
- **Event-driven:** Cuando el usuario elija una etapa en "Mover a…", el sistema moverá la tarjeta al principio de esa etapa. Esta opción estará en todas las tarjetas, también en escritorio.
- **State-driven:** Mientras se guarda el movimiento, la tarjeta ya se mostrará en su nuevo lugar.
- **Unwanted event:** Si falla el guardado, el sistema devolverá la tarjeta a su lugar anterior y mostrará un error en español.
- **Event-driven:** Cuando el usuario suelte la tarjeta fuera de una etapa o cancele con Escape, el sistema no cambiará nada.
- **Ubiquitous:** Una oportunidad en Ganada o Perdida se podrá mover de nuevo a cualquier etapa.

### RF-2.3: Crear y editar oportunidades
- **Event-driven:** Cuando el usuario guarde una oportunidad válida, el sistema la creará al principio de la etapa elegida. La etapa inicial propuesta será Nueva.
- **Event-driven:** Cuando el usuario guarde cambios válidos, el sistema actualizará la tarjeta. Si cambió la etapa, la tarjeta pasará al principio de la nueva.
- **State-driven:** Mientras se guarda, el sistema evitará envíos duplicados y mostrará estado pendiente.
- **Unwanted event:** Si falla el guardado, el sistema mostrará un error en español y conservará los datos del formulario.

### RF-2.4: Validación
- **Unwanted event:** Si falta el título o el contacto, el sistema no guardará, enfocará el primer campo con error y lo señalará.
- **Unwanted event:** Si el monto no es un número, es negativo o tiene más de dos decimales, el sistema no guardará y explicará el formato esperado.
- **Ubiquitous:** El sistema guardará como `null` un monto vacío. Cero es un monto válido.
- **Ubiquitous:** Los montos se mostrarán en dólares con el formato `$1,200.00`.

### RF-2.5: Eliminar una oportunidad
- **Event-driven:** Cuando el usuario solicite eliminar una oportunidad, el sistema pedirá confirmación. El contacto y sus demás datos no se verán afectados.
- **Unwanted event:** Si la eliminación falla, el sistema conservará la tarjeta y mostrará un error en español.

### RF-2.6: Navegación
- **Ubiquitous:** El sistema ofrecerá navegación entre Tablero y Contactos, e indicará la sección actual.
- **Event-driven:** Cuando el usuario entre con "Probar demo", el sistema lo llevará al Tablero.

### Seguridad y propiedad de datos
- **Ubiquitous:** Cada usuario solo podrá leer y modificar sus propias oportunidades, y vincularlas solo a sus propios contactos. RLS y la clave compuesta de la spec 001 ya lo garantizan en la base.
- **Ubiquitous:** Toda Server Action validará sesión y datos, incluidos la etapa y el contacto.
- **Ubiquitous:** Mover una tarjeta actualizará su etapa y el orden de las afectadas en una sola operación: se guarda todo o nada.

## 3. Requisitos No Funcionales y UI
- **Escritorio:** seis columnas en el orden de la tabla, con arrastrar y soltar. Si no caben, el tablero se desplaza de lado sin desplazar la página.
- **Móvil (desde 375 px):** una etapa a la vez, con un selector que muestra el nombre y la cantidad de cada una. Las tarjetas se mueven con "Mover a…", sin arrastrar.
- **Teclado y lector de pantalla:** todo movimiento se puede hacer sin ratón, y su resultado se anuncia en español.
- **Movimiento:** animaciones de 150 a 300 ms y respeto de `prefers-reduced-motion`.
- **Color:** Ganada y Perdida se distinguen por su nombre, no solo por color.
- **Idioma, tema, contraste y estados:** iguales a la spec 001.
- **Diseño:** conforme a `docs/design/design.md`.

## 4. Fuera de alcance
- Crear o ver actividades y tareas (spec 003).
- Pantalla Hoy (spec 004).
- Personalizar etapas, usar otras monedas, filtrar el tablero o ver reportes.
- Registrar la fecha de cierre o el motivo de pérdida.
- Sincronizar cambios en vivo entre dos pestañas o dispositivos.

## 5. Clarificaciones
Decididas por el usuario (2026-12-23):
- Los montos se muestran solo en dólares.
- Ganada y Perdida son las dos últimas columnas del tablero.
- En el celular se ve una etapa a la vez.

Propuestas en el borrador y confirmadas al aprobar:
- El tablero será la primera pantalla tras entrar, porque `design.md` lo define como vista principal. La spec 004 podrá cambiarlo por la pantalla Hoy.
- Las tarjetas nuevas o movidas con "Mover a…" van al principio de la etapa, para que se vean enseguida.
- Se puede eliminar una oportunidad sin eliminar el contacto.
- Los requisitos se numeran RF-2.x para no chocar con los de otras specs.

## 6. Criterios de aceptación
1. Al entrar con "Probar demo" se ve el tablero con las oportunidades de ejemplo en sus etapas.
2. Al arrastrar una tarjeta a otra etapa y recargar, la tarjeta sigue en el mismo lugar.
3. El mismo cambio se puede hacer solo con teclado, y a 375 px con "Mover a…".
4. Sin conexión, la tarjeta movida vuelve a su lugar y aparece un error.
5. Los totales de cada etapa coinciden con sus tarjetas después de crear, editar, mover y eliminar.
6. Un segundo usuario no puede ver ni mover las oportunidades del primero.
