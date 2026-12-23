# Spec 001: Contactos y Base del Sistema

## 1. Propósito
Proveer la base funcional del CRM para vendedores no técnicos: acceso demo con sesión anónima, y gestión completa de contactos (crear, listar, editar, buscar y eliminar con confirmación y borrado en cascada) protegida con RLS.

Campos de un contacto (confirmados): `name` (obligatorio), `company`, `email`, `phone`, `notes`.

## 2. Requisitos del Sistema (Formato EARS)

### RF-1: Sesión demo
- **Event-driven:** Cuando el usuario pulse "Probar demo" sin sesión activa, el sistema creará una sesión anónima en Supabase Auth.
- **Event-driven:** Cuando el usuario pulse "Probar demo" con una sesión ya activa, el sistema reutilizará esa sesión y no creará otra.
- **Event-driven:** Cuando se inicie una sesión demo sin datos previos, el sistema sembrará datos ficticios propios de ese usuario: contactos con oportunidades, actividades y tareas asociadas, suficientes para alimentar las vistas posteriores.
- **Event-driven:** Cuando el usuario cierre la demo y vuelva a entrar, el sistema borrará sus cambios y empezará con los ejemplos originales. (Añadido el 2026-12-23.)
- **State-driven:** Mientras la demo siga abierta en alguna pestaña, los cambios se conservarán, también al recargar. (Añadido el 2026-12-23.)
- **Ubiquitous:** El reinicio solo afectará a sesiones anónimas, nunca a cuentas registradas. (Añadido el 2026-12-23.)
- **State-driven:** Mientras se inicia la demo, el botón mostrará estado pendiente y no aceptará dobles pulsaciones.
- **Unwanted event:** Si falla la creación de sesión o el sembrado, el sistema mostrará un error en español y permitirá reintentar sin duplicar los datos ya creados.

### RF-2: Crear, listar y editar contactos
- **Event-driven:** Cuando el usuario guarde un contacto válido, el sistema lo persistirá en `public.contacts` con `owner_id` del usuario y lo mostrará en la lista.
- **Event-driven:** Cuando el usuario guarde cambios válidos de un contacto existente, el sistema actualizará ese contacto y reflejará los cambios en la lista.
- **Ubiquitous:** Cada contacto de la lista mostrará las etapas en que tiene oportunidades. (Añadido con el rediseño, 2026-12-23.)
- **Ubiquitous:** Cada contacto mostrará una foto de ejemplo si es de la demo, o sus iniciales si no lo es. (Añadido el 2026-12-23.)
- **State-driven:** Mientras se cargan los contactos, la vista mostrará un estado de carga accesible.
- **State-driven:** Cuando el usuario no tenga contactos, la vista mostrará un estado vacío con invitación a crear el primero.
- **Unwanted event:** Si falla la carga, creación o edición, el sistema mostrará un error en español y conservará los datos del formulario para reintentar.
- **State-driven:** Mientras se guarda una acción, el sistema evitará envíos duplicados y mostrará estado pendiente.

### RF-3: Validación de contactos
- **Unwanted event:** Si el usuario intenta guardar un contacto sin nombre o con solo espacios en blanco, el sistema no guardará el registro, mantendrá abierto el formulario, enfocará el campo y lo señalará visualmente como obligatorio.
- **Ubiquitous:** El sistema recortará espacios al inicio y fin de los campos y almacenará como `null` los campos opcionales vacíos.

### RF-4: Búsqueda y filtrado
- **Event-driven:** Cuando el usuario escriba en el buscador de contactos, el sistema filtrará en tiempo real la lista por coincidencia en nombre o empresa, sin distinguir mayúsculas/minúsculas ni acentos.
- **State-driven:** Con el buscador vacío, el sistema mostrará todos los contactos del usuario.
- **State-driven:** Cuando la búsqueda no tenga coincidencias, el sistema mostrará un estado sin resultados y permitirá limpiar la búsqueda.

### RF-10: Eliminar contacto con confirmación
- **Event-driven:** Cuando el usuario solicite eliminar un contacto, el sistema pedirá confirmación explícita advirtiendo que también se eliminarán sus oportunidades, actividades y tareas.
- **Event-driven:** Cuando el usuario cancele, el sistema cerrará la confirmación sin modificar datos.
- **Event-driven:** Cuando el usuario confirme, el sistema eliminará el contacto y, mediante `ON DELETE CASCADE`, sus registros relacionados; luego lo quitará de la lista.
- **Unwanted event:** Si la eliminación falla, el sistema conservará el contacto en la lista y mostrará un error en español.

### Seguridad y propiedad de datos
- **Ubiquitous:** Cada usuario solo podrá leer, crear, actualizar y eliminar sus propios registros (`owner_id = auth.uid()`), reforzado con RLS en `contacts`, `deals`, `activities` y `tasks`.
- **Ubiquitous:** Un registro de `deals`, `activities` o `tasks` solo podrá apuntar a un contacto del mismo `owner_id`.
- **Ubiquitous:** Toda Server Action validará sesión y datos antes de escribir.

## 3. Requisitos No Funcionales y UI
- **Accesibilidad:** Uso completo con teclado, foco visible, etiquetas semánticas, mensajes anunciados y contraste alto.
- **Responsive:** Funcional y legible desde 375 px; en escritorio puede mostrar más información por elemento.
- **Movimiento:** Animaciones de 150 a 300 ms y respeto de `prefers-reduced-motion`.
- **Tema:** Modo claro de alto contraste y modo oscuro disponible y persistente.
- **Estados:** Toda vista tiene estados de carga, vacío y error.
- **Idioma:** Interfaz en español; código y nombres técnicos en inglés.
- **Diseño:** Conforme a `docs/design/design.md`.

## 4. Clarificaciones QA
- La intención mencionaba "editar" pero no había requisito EARS de edición: se añadió en RF-2.
- La spec del producto exige que un registro apunte a un contacto del mismo dueño; la migración inicial solo validaba `owner_id`: se corrige en el plan con restricciones compuestas.
- "En tiempo real" podía implicar servidor o cliente: se resuelve filtrando en cliente sobre los contactos cargados del usuario, sin consultas por tecla.
- Se fija búsqueda insensible a acentos además de mayúsculas/minúsculas.
- El sembrado demo debe ser idempotente para evitar duplicados al reintentar.
- CAPTCHA en acceso público y sesiones anónimas son configuración del panel Supabase; queda documentado como prerrequisito externo.
