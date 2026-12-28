# Design System: CRM Ligero

## Filosofía
Un diseño "amigable pero capaz". La interfaz actúa como un asistente personal, no como una herramienta técnica pesada. La prioridad es la legibilidad y la acción rápida.

## Paleta de colores
- **Base (Modo Claro):** #F3F4F6 (Gris azulado muy suave)
- **Base (Modo Oscuro):** #111827 (Gris carbón profundo)
- **Contenedores:** #FFFFFF (Claro) / #1F2937 (Oscuro)
- **Principal (Acción):** #6366F1 (Índigo vivo)
- **Acento (Urgente/Estados):** #EC4899 (Rosa/Fucsia para contraste)
- **Texto:** Alto contraste (Claro: #111827 / Oscuro: #F9FAFB)

## Estructura y Adaptabilidad
- **Desktop:** Dashboard tipo "Centro de Mando" con tableros Kanban y detalle informativo.
- **Mobile:** Vista simplificada tipo "App". Se priorizan acciones sobre visualización de datos densos.
- **Jerarquía:** El Tablero Kanban es la vista principal para la gestión de clientes.

## Componentes y Estilo
- **Tarjetas:** Borde redondeado (16px), sombras sutiles (0 4px 6px -1px rgba(0, 0, 0, 0.1)).
- **Isla y fondo:** En pantallas medianas y grandes la app es una isla. Detrás, asomando por sus bordes, hay círculos, aros, cuadrados y barras en índigo, rosa y blanco (`src/components/ui/backdrop-shapes.tsx`). Nunca dentro de la isla. En móvil la app ocupa toda la pantalla y no hay figuras. (Pedido por el usuario, 2026-12-23.)
- **Glassmorphism:** Reservado exclusivamente para componentes flotantes (modales, tooltips) para mantener la limpieza visual.
- **Avatares:** Foto redonda junto al nombre en todas las tarjetas (decisión del 2026-12-23; antes estaban desactivados). Los contactos de la demo usan fotos de archivo; los demás, sus iniciales.
- **Cabecera de Hoy:** un solo panel con la hoja de calendario del día, lo que queda y la tarea con la que seguir. La ruta del día pone una parada por tarea, con la foto de su contacto, y su línea se vuelve rosa a medida que se completan. (Pedido por el usuario, 2026-12-28.)
- **Tarjeta de contacto:** como una tarjeta de presentación. La franja lateral lleva el color y el icono de su etapa más avanzada.
- **Tarjeta de oportunidad:** como un ticket. Arriba, quién y qué; en el talón, el monto y las acciones.
- **Color por etapa:** se vuelve más intenso a medida que avanza la venta (`stageFill` en `src/features/deals/stages.ts`). Ganada es rosa y Perdida, gris.
- **Botones en tarjetas:** 44 px al tacto; más pequeños solo con ratón.

## Accesibilidad
- Modo claro diseñado con WCAG AAA (alto contraste).
- Modo oscuro disponible y persistente según preferencia del usuario.
- Tipografía Inter con escalado legible tanto en desktop como en dispositivos móviles.

## Animaciones
Ampliadas por el usuario (2026-12-28): "que tenga animaciones bonitas", de entrada, en puntos clave y sin sobrecargar.
- **Entradas:** una sola vez, al aparecer, de 350 a 600 ms y con frenado suave. Los grupos entran en cascada con `stagger` (`src/components/ui/stagger.ts`). Las clases `animate-*` están en `globals.css`.
- **Dónde:** la hoja del calendario y la ruta de Hoy, las barras y columnas del tablero, las tarjetas de contacto, las secciones, los avisos, la portada y las figuras del fondo.
- **Dónde no:** al buscar o filtrar contactos, ni en las tarjetas del tablero, que se vuelven a dibujar al cambiar de etapa.
- **Cambios de estado:** de 150 a 300 ms. La marca blanca del menú se desliza hasta la sección actual.
- Sin rebotes ni movimiento continuo. Con movimiento reducido, todo aparece al instante.
