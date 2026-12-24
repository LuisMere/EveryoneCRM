# EveryoneCRM

CRM ligero para vendedores que no son técnicos. Reúne los clientes, las ventas en curso y las tareas pendientes en un solo lugar, y al abrirlo responde a una pregunta: qué hay que hacer hoy.

![Portada de EveryoneCRM con el resumen de ventas por etapa](docs/screenshots/home.png)

## Estado del proyecto

En desarrollo. Las funciones descritas aquí están terminadas y se pueden probar con la demo. Todavía no existe el registro de usuarios, por lo que la aplicación no está lista para guardar clientes reales.

## Funciones

| Sección | Qué permite |
| :--- | :--- |
| **Hoy** | Ver las tareas atrasadas, las del día y las ventas cuyo cierre vence, y completar tareas sin salir de la pantalla. |
| **Tablero** | Seguir cada oportunidad por seis etapas: Nueva, Contactada, Propuesta, Negociación, Ganada y Perdida. Se mueven con el ratón, el teclado o un menú. |
| **Calendario** | Consultar tareas y cierres por mes o por semana, y crear tareas en un día concreto. |
| **Contactos** | Buscar y filtrar por etiqueta o etapa, llamar o abrir un chat de WhatsApp y consultar el historial de cada cliente. |
| **Repetidos** | Detectar contactos con el mismo teléfono, correo o nombre, y unirlos sin perder su información. |

Además:

- Tema claro y oscuro.
- Diseño adaptado a teléfonos desde 375 px de ancho.
- Uso completo con teclado y textos para lectores de pantalla.

### La demo

El botón "Probar demo" crea una sesión anónima con 9 contactos y 25 oportunidades ficticias. Los cambios se conservan mientras la demo siga abierta en alguna pestaña. Al cerrarla y volver a entrar, empieza de nuevo con los ejemplos originales.

## Tecnologías

| Área | Herramienta |
| :--- | :--- |
| Aplicación | Next.js 16 (App Router), React 19, TypeScript en modo estricto |
| Estilos y animación | Tailwind CSS 4, Motion |
| Arrastrar y soltar | dnd-kit |
| Base de datos y sesiones | Supabase (PostgreSQL y Auth) |
| Pruebas | Vitest |

## Estructura

```text
src/
  app/              Rutas y páginas
  components/ui/    Componentes compartidos de la interfaz
  features/         Código de cada función: contactos, oportunidades, tareas,
                    actividades, agenda y demo
  lib/              Fechas, teléfonos y conexión con Supabase
supabase/
  migrations/       Cambios de la base de datos, en orden
specs/              Requisitos, plan y tareas de cada entrega
docs/               Principios del proyecto y guía de diseño
```

## Arquitectura

- **Lecturas en el servidor.** Las páginas son Server Components. El código de cliente se limita a lo que necesita interacción.
- **Cambios con Server Actions.** Cada una comprueba la sesión y valida los datos antes de guardar.
- **Operaciones completas o ninguna.** Mover una oportunidad, guardar un contacto con sus etiquetas y unir dos contactos se resuelven con funciones de PostgreSQL, de modo que un fallo no deja datos a medias.
- **Lógica separada de la interfaz.** Las reglas de negocio están en archivos propios, con sus pruebas.

## Seguridad

- Todas las tablas tienen Row Level Security: cada usuario solo puede leer y modificar sus propios registros.
- La base de datos impide asociar una oportunidad, tarea, actividad o etiqueta a un contacto de otro usuario.
- Las funciones de PostgreSQL se ejecutan con los permisos de quien las llama, por lo que respetan las mismas reglas.
- El reinicio de la demo solo afecta a sesiones anónimas.

## Forma de trabajo

Cada función empieza por una especificación en `specs/`, que se aprueba antes de programar. A partir de ella se escriben el plan y la lista de tareas.

| Especificación | Contenido | Estado |
| :--- | :--- | :--- |
| [001](specs/001-contactos/spec.md) | Contactos y base del sistema | Terminada |
| [002](specs/002-tablero/spec.md) | Tablero de oportunidades | Terminada |
| [003](specs/003-actividades-tareas/spec.md) | Actividades y tareas | Terminada |
| [004](specs/004-hoy-calendario-contactos/spec.md) | Hoy, calendario, etiquetas y contactos repetidos | Terminada |

Lo siguiente previsto es el registro con correo y contraseña, junto con el CAPTCHA.

Un cambio se da por terminado cuando pasan la revisión del código, las pruebas y la compilación.

## Créditos

Las fotografías de la demo proceden de Unsplash y se usan con su licencia gratuita. El origen de cada una figura en [public/demo/CREDITS.md](public/demo/CREDITS.md). Los contactos y las empresas de ejemplo son ficticios y no tienen relación con las personas fotografiadas.
