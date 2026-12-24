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
- **Tarjeta de contacto:** como una tarjeta de presentación. La franja lateral lleva el color y el icono de su etapa más avanzada.
- **Tarjeta de oportunidad:** como un ticket. Arriba, quién y qué; en el talón, el monto y las acciones.
- **Color por etapa:** se vuelve más intenso a medida que avanza la venta (`stageFill` en `src/features/deals/stages.ts`). Ganada es rosa y Perdida, gris.
- **Botones en tarjetas:** 44 px al tacto; más pequeños solo con ratón.

## Accesibilidad
- Modo claro diseñado con WCAG AAA (alto contraste).
- Modo oscuro disponible y persistente según preferencia del usuario.
- Tipografía Inter con escalado legible tanto en desktop como en dispositivos móviles.

## Animaciones
- Limitadas a transiciones de estado: elevación en hover, transiciones de entrada suaves (fade-in, scale-in). Nada de rebotes innecesarios.