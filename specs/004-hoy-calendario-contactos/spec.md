# Spec 004: Hoy, calendario y contactos ordenados

Estado: **aprobada** (2026-12-23).

## 1. Propósito
Que el vendedor abra la app y sepa qué hacer hoy y a quién escribir, vea sus próximos compromisos en un calendario y mantenga sus contactos ordenados y sin repetir.

Se organiza en tres entregas que se construyen a la vez, por decisión del usuario (2026-12-23):

| Entrega | Contenido |
| :--- | :--- |
| **A** | Pantalla Hoy y botón de WhatsApp |
| **B** | Fecha estimada de cierre y calendario |
| **C** | Etiquetas, filtros y contactos duplicados |

## 2. Requisitos del Sistema (Formato EARS)

### Entrega A

#### RF-4.1: Pantalla Hoy
- **Event-driven:** Cuando el usuario entre en la app, también con "Probar demo", el sistema abrirá Hoy.
- **Ubiquitous:** Hoy mostrará las tareas pendientes de todos los contactos en dos grupos: Atrasadas, la más antigua primero, y Para hoy.
- **Ubiquitous:** Cada tarea mostrará su título, su fecha si está atrasada y el nombre del contacto, que abrirá su página. Si el contacto tiene teléfono, ofrecerá llamar y, si es posible, escribir por WhatsApp.
- **Event-driven:** Cuando el usuario marque una tarea como hecha, el sistema la pasará al grupo "Hechas hoy" y al historial del contacto. Desde ese grupo se podrá devolver a pendientes.
- **Event-driven:** Cuando el usuario cree una tarea desde Hoy, el sistema le pedirá elegir el contacto.
- **Event-driven:** Cuando el usuario edite o elimine una tarea desde Hoy, se aplicarán las reglas de la spec 003.
- **State-driven:** Cuando no haya tareas atrasadas ni para hoy, el sistema lo dirá y mostrará la próxima tarea pendiente, si existe.
- **State-driven:** Cuando el usuario no tenga contactos, el sistema le explicará que primero necesita uno y lo llevará a Contactos.
- **State-driven:** Mientras se cargan las tareas, la vista mostrará un estado de carga accesible.
- **Unwanted event:** Si falla la carga, el sistema mostrará un error en español y permitirá reintentar.
- **Unwanted event:** Si falla el guardado al marcar una tarea, esta volverá a su lugar y se mostrará un error en español.

#### RF-4.2: WhatsApp
- **Event-driven:** Cuando el usuario pulse el botón de WhatsApp de un contacto, el sistema abrirá en otra pestaña o en la app de WhatsApp un chat con su número, sin enviar nada.
- **Ubiquitous:** El botón estará en la lista de contactos, en la página del contacto y en Hoy.
- **Ubiquitous:** Un teléfono de diez dígitos sin código de país se tratará como de República Dominicana y llevará `+1` delante. Un teléfono guardado con su código de país lo conservará.
- **State-driven:** Cuando un teléfono no esté completo, por ejemplo con siete dígitos, el botón no aparecerá. El enlace para llamar seguirá disponible.
- **Ubiquitous:** El teléfono se seguirá mostrando tal como lo escribió el usuario.

### Entrega B

#### RF-4.3: Fecha estimada de cierre
- **Ubiquitous:** Una oportunidad podrá tener una fecha estimada de cierre. Será opcional.
- **Ubiquitous:** La fecha se verá en la tarjeta del tablero y en la página del contacto.
- **State-driven:** Cuando la fecha ya haya pasado y la oportunidad siga abierta, el sistema mostrará "Cierre vencido". Las oportunidades en Ganada o Perdida no lo mostrarán.
- **Ubiquitous:** Hoy tendrá un grupo "Cierres" con las oportunidades abiertas cuya fecha sea hoy o ya haya pasado.
- **Unwanted event:** Si la fecha no es válida, el sistema no guardará y lo señalará en el campo.

#### RF-4.4: Calendario
- **Ubiquitous:** El calendario ofrecerá una vista de mes y otra de semana, con un botón para cambiar entre ellas. La semana empezará el lunes.
- **Ubiquitous:** Mostrará las tareas pendientes en su fecha límite y las oportunidades abiertas en su fecha estimada de cierre. Se distinguirán por icono y texto, no solo por color.
- **Event-driven:** Cuando el usuario avance, retroceda o pulse "Hoy", el sistema mostrará el periodo correspondiente. Al recargar se conservarán la vista y el periodo.
- **Ubiquitous:** El día de hoy estará señalado, también para lectores de pantalla.
- **Event-driven:** Cuando el usuario elija un día, el sistema mostrará todo lo de ese día y permitirá crear una tarea con esa fecha.
- **Event-driven:** Cuando el usuario elija una tarea, podrá abrir su contacto, editarla o marcarla como hecha. Cuando elija un cierre, podrá abrir la página del contacto.
- **State-driven:** Cuando un día tenga más elementos de los que caben, mostrará cuántos faltan, por ejemplo "2 más".
- **State-driven:** Cuando el periodo no tenga nada, el sistema lo dirá y el calendario seguirá visible.
- **State-driven:** Mientras se carga el calendario, la vista mostrará un estado de carga accesible.
- **Unwanted event:** Si falla la carga, el sistema mostrará un error en español y permitirá reintentar.

### Entrega C

#### RF-4.5: Etiquetas
- **Event-driven:** Cuando el usuario cree o edite un contacto, podrá ponerle etiquetas ya existentes o escribir una nueva.
- **Ubiquitous:** Una etiqueta tendrá entre 1 y 30 caracteres. "Mayorista" y "mayorista" serán la misma: no se distinguirán mayúsculas ni acentos.
- **Ubiquitous:** Las etiquetas se verán en la lista de contactos y en la página del contacto.
- **Event-driven:** Cuando el usuario cambie el nombre de una etiqueta, el cambio se verá en todos sus contactos. Si el nombre ya existe, el sistema no guardará y lo explicará.
- **Event-driven:** Cuando el usuario solicite eliminar una etiqueta, el sistema pedirá confirmación y dirá cuántos contactos la tienen. Los contactos no se eliminarán.

#### RF-4.6: Filtrar contactos
- **Event-driven:** Cuando el usuario elija una o varias etiquetas, la lista mostrará solo los contactos que las tengan todas.
- **Event-driven:** Cuando el usuario elija una etapa, la lista mostrará solo los contactos con alguna oportunidad en ella.
- **Ubiquitous:** Los filtros se combinarán entre sí y con el buscador. El sistema mostrará cuántos contactos coinciden y permitirá quitar todos los filtros a la vez.
- **State-driven:** Cuando nada coincida, el sistema lo dirá y ofrecerá quitar los filtros.

#### RF-4.7: Detectar duplicados
- **Ubiquitous:** Dos contactos serán posibles duplicados si comparten teléfono, correo o nombre completo. Se compararán sin distinguir formato del teléfono, mayúsculas, acentos ni espacios sobrantes.
- **Event-driven:** Cuando el usuario guarde un contacto parecido a otro, el sistema mostrará con cuál coincide y en qué. Podrá abrir el existente, corregir los datos o guardar de todas formas.
- **State-driven:** Cuando haya posibles duplicados, Contactos mostrará cuántos son y permitirá revisarlos por parejas.
- **Event-driven:** Cuando el usuario indique que una pareja no es la misma persona, el sistema dejará de sugerirla.

#### RF-4.8: Unir dos contactos
- **Event-driven:** Cuando el usuario decida unir dos contactos, el sistema mostrará el resultado antes de guardar. En cada dato distinto, el usuario elegirá cuál conservar.
- **Ubiquitous:** Los datos vacíos se completarán con los del otro contacto. Si ambos tienen notas distintas, se conservarán las dos.
- **Event-driven:** Cuando el usuario confirme, las oportunidades, tareas, actividades y etiquetas de ambos quedarán en un solo contacto, y el otro se eliminará. El sistema advertirá antes de que no se puede deshacer.
- **Unwanted event:** Si algo falla al unir, no cambiará nada en ninguno de los dos y se mostrará un error en español.

### En las tres entregas
- **Ubiquitous:** El menú tendrá Hoy, Tablero, Calendario y Contactos, e indicará la sección actual. Calendario aparecerá con la entrega B.
- **Ubiquitous:** "Hoy" será el día en el dispositivo del usuario, como en la spec 003.
- **State-driven:** Mientras se guarda, el sistema evitará envíos duplicados y mostrará estado pendiente.
- **Unwanted event:** Si falla un guardado, el sistema mostrará un error en español y conservará los datos del formulario.

### Seguridad y propiedad de datos
- **Ubiquitous:** Cada usuario solo podrá ver y modificar sus propias etiquetas y parejas descartadas, y usarlas solo con sus propios contactos. Las tablas nuevas tendrán RLS.
- **Ubiquitous:** Solo se podrán unir dos contactos distintos del mismo usuario. La unión se guardará completa o no se guardará.
- **Ubiquitous:** Los duplicados se buscarán solo entre los contactos del propio usuario. El sistema nunca revelará si otro usuario tiene ese teléfono o correo.
- **Ubiquitous:** Toda Server Action validará sesión y datos.

## 3. Requisitos No Funcionales y UI
- **Acción principal:** en Hoy y en Calendario, "Nueva tarea". En Contactos, "Nuevo contacto".
- **Calendario en el celular (desde 375 px):** en la vista de mes, un mes pequeño que marca los días con algo y, debajo, la lista del día elegido. En la de semana, los siete días uno debajo de otro.
- **Teclado y lector de pantalla:** todo se puede usar sin ratón, incluido moverse entre días, y los resultados se anuncian en español.
- **Menú en el celular:** los cuatro apartados y el botón de tema caben a 375 px, con textos legibles.
- **Movimiento:** animaciones de 150 a 300 ms y respeto de `prefers-reduced-motion`.
- **Idioma, tema, contraste y estados:** iguales a la spec 001.
- **Diseño:** conforme a `docs/design/design.md` y al rediseño del 2026-12-23.

## 4. Cambios necesarios en la base
Van en una sola migración, porque las tres entregas se hacen a la vez. Requiere permiso aparte del usuario antes de aplicarla. La entrega A no necesita ningún cambio.
- **Entrega B:** fecha estimada de cierre en las oportunidades.
- **Entrega C:** etiquetas, su relación con los contactos, las parejas descartadas y una función que une dos contactos.

## 5. Fuera de alcance
- Avisos en el celular o por correo, y tareas repetidas.
- Hora de las tareas y conexión con Google Calendar.
- Arrastrar tareas entre días del calendario.
- Enviar mensajes desde la app, plantillas de WhatsApp o guardar las conversaciones.
- Elegir el código de país desde la app.
- Filtrar el tablero o el calendario, y poner etiquetas a oportunidades o tareas.
- Unir más de dos contactos a la vez y deshacer una unión.
- Aviso de contactos olvidados (posible spec posterior).

## 6. Clarificaciones
Decididas por el usuario (2026-12-23):
- La spec incluye Hoy, WhatsApp, fecha estimada de cierre, calendario, etiquetas con filtros y duplicados.
- La app se abre en Hoy. Sustituye lo que decía RF-2.6 de la spec 002 sobre el Tablero.
- El calendario tiene vista de mes y de semana.
- Los duplicados se avisan y se pueden unir.
- Los teléfonos sin código de país son de República Dominicana (+1).

Propuestas en el borrador y confirmadas al aprobar:
- La spec se organiza en tres entregas: A, B y C.
- Hoy tiene los grupos "Hechas hoy" y "Cierres".
- El calendario muestra solo lo pendiente: ni tareas hechas ni oportunidades ya cerradas.
- Al filtrar por varias etiquetas, el contacto debe tenerlas todas.
- Compartir solo el nombre cuenta como posible duplicado, y se puede descartar la pareja si son personas distintas.
- Los contactos de ejemplo tendrán teléfonos ficticios de diez dígitos, para que se vea el botón de WhatsApp. También tendrán etiquetas y fechas de cierre, para que la demo muestre las funciones nuevas (añadido al programar).
- La demo tiene 14 contactos con foto y 22 oportunidades en las seis etapas (pedido por el usuario después de aprobar).

## 7. Criterios de aceptación

### Entrega A
1. Al entrar con "Probar demo" se abre Hoy, con las tareas atrasadas y las de hoy de distintos contactos.
2. Una tarea marcada como hecha en Hoy aparece en "Hechas hoy" y en el historial de su contacto, y sigue así al recargar.
3. El botón de WhatsApp de `809-555-0101` abre un chat con `18095550101`. Con `555-0101` no hay botón.

### Entrega B
4. Una oportunidad con fecha de cierre de ayer dice "Cierre vencido" y aparece en Hoy. Al pasarla a Ganada, deja de aparecer.
5. Una tarea y un cierre se ven en su día en las vistas de mes y de semana, también en un cambio de año.
6. A 375 px se puede elegir un día, ver lo que tiene y crear una tarea en él.

### Entrega C
7. Al filtrar por dos etiquetas y buscar un nombre, solo quedan los contactos que cumplen todo.
8. Al guardar un contacto con el teléfono de otro escrito con distinto formato, aparece el aviso.
9. Al unir dos contactos, el que queda tiene las oportunidades, tareas, actividades y etiquetas de ambos. Si falla, los dos siguen como estaban.
10. Una pareja descartada no vuelve a sugerirse al recargar.

### En las tres
11. Todo se puede hacer con teclado y a 375 px.
12. Un segundo usuario no puede ver, cambiar ni unir nada del primero.
