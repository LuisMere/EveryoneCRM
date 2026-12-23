# Plan 004: Hoy, calendario y contactos ordenados

Escrito el 2026-12-23, tras aprobar la spec. Las tareas están en `tasks.md`. Las tres entregas se construyen a la vez.

## Cómo se hará
- **Rutas nuevas:** `/today`, `/calendar` y `/contacts/duplicates`. "Probar demo" pasa a abrir `/today`.
- **`src/features/agenda/`** reúne Hoy y Calendario. Los dos leen lo mismo en el servidor: tareas pendientes, tareas hechas hace poco y oportunidades abiertas con fecha de cierre. El navegador las reparte por día, porque solo él sabe qué día es para el usuario.
- **Calendario propio, sin dependencias.** Cambiar de mes o de semana no vuelve a consultar la base. La vista y el día van en la dirección de la página, así que se conservan al recargar.
- **Marcar tareas** usa el mismo código en la página del contacto, Hoy y Calendario.
- **WhatsApp:** un enlace `wa.me` con el número completo. La regla de diez dígitos y `+1` es una función con tests, que también sirve para comparar teléfonos.
- **Guardar un contacto con sus etiquetas** y **unir dos contactos** son funciones en la base: se guarda todo o nada, con los permisos del usuario.
- **Duplicados:** reglas puras con tests, que comparan solo los contactos del propio usuario. Al editar, avisa solo de coincidencias nuevas, para no repetir el mismo aviso en cada cambio.
- **Actualización de pantallas:** como casi todo se ve ya en varias, cada cambio refresca todas las secciones.
- Sin dependencias nuevas.

## Migración
`20261223175100_calendar_tags_and_duplicates`, aplicada con permiso el 2026-12-23:
- `deals.expected_close_on` (fecha, opcional).
- Tablas `tags`, `contact_tags` y `distinct_contacts` (parejas descartadas), con RLS y claves que obligan a que todo sea del mismo usuario.
- Funciones `save_contact`, `merge_contacts` y `text_key`.
- No modifica ni borra datos existentes.

`20261223175101_delete_user_data`, aplicada con permiso el mismo día: al borrar un usuario en Supabase se borran también sus datos. Antes daba error.

## Riesgos
- Unir contactos borra uno de los dos: se prueba que ante un fallo no cambia nada, y que no se puede usar con contactos ajenos.
- La base y la app comparan nombres de etiquetas cada una por su lado: se prueba que las dos usan la misma regla.
- Cuatro apartados y el botón de tema en el menú del celular: hay que comprobar que caben a 375 px.
- Supabase devuelve como máximo 1000 filas por consulta. Quien supere esa cantidad de contactos o de tareas pendientes no las vería todas.
- Las pruebas crearán uno o dos usuarios anónimos más en Supabase.
