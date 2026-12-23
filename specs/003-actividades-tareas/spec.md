# Spec 003: Actividades y tareas

Estado: **aprobada** (2026-12-23).

## 1. Propósito
Que el vendedor recuerde qué pasó con cada contacto y sepa qué le falta por hacer. Todo se ve en una página propia del contacto.

- Una **actividad** es algo que ya ocurrió: una llamada, un correo, una reunión o una nota.
- Una **tarea** es algo por hacer, con una fecha límite.

Campos de una actividad: `type` (obligatorio), `description` (obligatorio) y fecha en que ocurrió (obligatoria).
Campos de una tarea: `title` (obligatorio), `due_date` (obligatorio), `done` y fecha en que se completó (la gestiona el sistema).

### Tipos de actividad
| Valor en la base | Nombre en pantalla |
| :--- | :--- |
| `call` | Llamada |
| `email` | Correo |
| `meeting` | Reunión |
| `note` | Nota |

Los tipos son fijos.

## 2. Requisitos del Sistema (Formato EARS)

### RF-3.1: Página del contacto
- **Event-driven:** Cuando el usuario elija un contacto en Contactos, o su nombre en una tarjeta del tablero, el sistema abrirá la página de ese contacto.
- **Ubiquitous:** La página mostrará los datos del contacto, sus oportunidades con etapa y monto, sus tareas pendientes y su historial.
- **Ubiquitous:** Desde la página se podrá editar y eliminar el contacto, con las reglas de la spec 001. Al eliminarlo, el sistema llevará al usuario a Contactos y confirmará el resultado.
- **State-driven:** Mientras se carga la página, el sistema mostrará un estado de carga accesible.
- **State-driven:** Cuando no haya oportunidades, tareas pendientes o historial, cada sección lo dirá. Tareas e historial invitarán además a añadir el primer elemento.
- **Unwanted event:** Si falla la carga, el sistema mostrará un error en español y permitirá reintentar.
- **Unwanted event:** Si el contacto no existe o es de otro usuario, el sistema mostrará el mismo mensaje en ambos casos, "No encontramos este contacto", y un enlace a Contactos.

### RF-3.2: Registrar actividades
- **Event-driven:** Cuando el usuario guarde una actividad válida, el sistema la mostrará en el historial del contacto.
- **Ubiquitous:** El formulario propondrá la fecha de hoy y permitirá elegir una anterior.
- **Event-driven:** Cuando el usuario guarde cambios válidos de una actividad, el sistema la actualizará y la colocará según su fecha.
- **Event-driven:** Cuando el usuario solicite eliminar una actividad, el sistema pedirá confirmación.

### RF-3.3: Gestionar tareas
- **Event-driven:** Cuando el usuario guarde una tarea válida, el sistema la mostrará entre las pendientes del contacto.
- **Ubiquitous:** Las tareas pendientes se ordenarán por fecha límite, la más próxima o atrasada primero.
- **Ubiquitous:** Cada tarea pendiente mostrará su fecha. Las atrasadas, las de hoy y las de mañana lo dirán con palabras: "Atrasada", "Hoy" y "Mañana".
- **Event-driven:** Cuando el usuario guarde cambios válidos de una tarea, el sistema la actualizará.
- **Event-driven:** Cuando el usuario solicite eliminar una tarea, el sistema pedirá confirmación.

### RF-3.4: Completar una tarea
- **Event-driven:** Cuando el usuario marque una tarea como hecha, el sistema guardará la fecha de ese día, la quitará de las pendientes y la mostrará en el historial.
- **Event-driven:** Cuando el usuario desmarque una tarea hecha, el sistema la quitará del historial y la devolverá a las pendientes con su fecha límite original.
- **State-driven:** Mientras se guarda el cambio, la tarea ya se mostrará en su nuevo lugar.
- **Unwanted event:** Si falla el guardado, el sistema devolverá la tarea a su lugar anterior y mostrará un error en español.

### RF-3.5: Historial
- **Ubiquitous:** El historial reunirá las actividades y las tareas hechas del contacto, de la más reciente a la más antigua. Si coinciden en fecha, irá primero la creada más tarde.
- **Ubiquitous:** Cada elemento mostrará su fecha y su tipo con nombre e icono. Las tareas hechas dirán "Tarea hecha".

### RF-3.6: Validación y guardado
- **Unwanted event:** Si falta la descripción, el título o la fecha, el sistema no guardará, enfocará el primer campo con error y lo señalará. Un texto de solo espacios cuenta como vacío.
- **Unwanted event:** Si la fecha de una actividad es futura, el sistema no guardará y sugerirá crear una tarea.
- **Ubiquitous:** Una tarea podrá tener cualquier fecha límite válida, también una pasada.
- **State-driven:** Mientras se guarda, el sistema evitará envíos duplicados y mostrará estado pendiente.
- **Unwanted event:** Si falla el guardado, el sistema mostrará un error en español y conservará los datos del formulario.
- **Unwanted event:** Si falla la eliminación, el sistema conservará el elemento y mostrará un error en español.

### Fechas
- **Ubiquitous:** "Hoy" será el día en el dispositivo del usuario, no el del servidor. Así una tarea no aparece atrasada antes de tiempo por la noche.
- **Ubiquitous:** Las fechas serán días sin hora, y se mostrarán en español.

### Seguridad y propiedad de datos
- **Ubiquitous:** Cada usuario solo podrá leer y modificar sus propias actividades y tareas, y vincularlas solo a sus propios contactos. RLS y las claves compuestas de la spec 001 ya lo garantizan en la base.
- **Ubiquitous:** Toda Server Action validará sesión y datos, incluidos el tipo, la fecha y el contacto.

## 3. Requisitos No Funcionales y UI
- **Acción principal:** "Registrar actividad". "Nueva tarea" será una acción secundaria en su sección.
- **Escritorio:** tareas pendientes e historial visibles a la vez, junto a los datos del contacto.
- **Móvil (desde 375 px):** una sola columna con este orden: datos del contacto, tareas pendientes, historial y oportunidades.
- **Teclado y lector de pantalla:** toda acción se puede hacer sin ratón, y su resultado se anuncia en español.
- **Color:** una tarea atrasada se distingue por su texto, no solo por color.
- **Movimiento:** animaciones de 150 a 300 ms y respeto de `prefers-reduced-motion`.
- **Idioma, tema, contraste y estados:** iguales a la spec 001.
- **Diseño:** conforme a `docs/design/design.md` y al rediseño del 2026-12-23.

## 4. Cambios necesarios en la base
Requieren una migración y permiso aparte del usuario antes de aplicarla:
- Fecha en que ocurrió cada actividad. Las que ya existen tomarán el día en que se crearon.
- Fecha en que se completó cada tarea.
- El tipo de actividad solo admitirá los cuatro valores de la tabla.

## 5. Fuera de alcance
- Ver juntas las tareas de todos los contactos (pantalla Hoy, spec 004).
- Avisos, correos o notificaciones de tareas.
- Hora de las tareas, tareas repetidas y prioridades.
- Vincular una actividad o tarea a una oportunidad concreta.
- Llamar, enviar correos o conectar un calendario desde la app.
- Crear, editar o mover oportunidades desde la página del contacto.
- Registrar actividades de forma automática, por ejemplo al mover una tarjeta.

## 6. Clarificaciones
Decididas por el usuario (2026-12-23):
- Las actividades y tareas se ven en una página propia de cada contacto.
- La actividad propone la fecha de hoy y se puede cambiar.
- Una tarea hecha pasa al historial del contacto.

Propuestas en el borrador y confirmadas al aprobar:
- Una actividad no puede tener fecha futura, porque lo futuro es una tarea.
- El nombre del contacto en el tablero abre su página, para registrar una llamada sin buscarlo.
- Las tareas y actividades pertenecen al contacto, no a una oportunidad.
- Desmarcar una tarea la devuelve a pendientes y borra la fecha en que se completó.

## 7. Criterios de aceptación
1. Con los datos de ejemplo, la página de un contacto muestra sus datos, su oportunidad, su tarea y su actividad.
2. Una reunión registrada con fecha de ayer aparece en el lugar correcto del historial y sigue ahí al recargar.
3. Al marcar una tarea como hecha y recargar, está en el historial y no en pendientes. Al desmarcarla, vuelve con su fecha original.
4. Sin conexión, la tarea marcada vuelve a pendientes y aparece un error.
5. Una tarea para hoy dice "Hoy" aunque en el servidor ya sea el día siguiente.
6. Todo lo anterior se puede hacer con teclado y a 375 px.
7. Un segundo usuario no puede ver ni modificar las actividades y tareas del primero, y al abrir la página de un contacto ajeno ve "No encontramos este contacto".
