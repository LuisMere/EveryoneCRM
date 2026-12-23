# Tareas 001: Contactos y base del sistema

- [x] **T1. Sesión en `proxy.ts`** (plan A)
  Hecho cuando: el build no avisa de `middleware` obsoleto y la sesión se valida con `getClaims()`.
- [x] **T2. Archivo de migración `contact_ownership`** (plan B)
  Hecho cuando: el SQL cubre permisos, RLS por operación, mismo dueño, cascada e índices.
- [x] **T3. Validación y búsqueda** (RF-2, RF-3, RF-4)
  Hecho cuando: pasan `validation.test.ts` y `search.test.ts`.
- [x] **T4. Datos demo** (RF-1)
  Hecho cuando: pasa `seed-data.test.ts`; repetir el sembrado genera los mismos ids.
- [ ] **T5. Lectura y Server Actions** (RF-1, RF-2, RF-10)
  Hecho cuando: cada acción valida sesión y datos, y devuelve errores en español.
  Estado: código escrito; falta probarlo con datos reales (depende de T8).
- [x] **T6. Tema, componentes base y portada** (plan A y E)
  Hecho cuando: el tema persiste y la portada funciona a 375 px y con teclado.
- [ ] **T7. Pantalla de contactos** (RF-2, RF-3, RF-4, RF-10)
  Hecho cuando: crear, editar, buscar y eliminar tienen carga, vacío y error.
  Estado: código escrito; falta probarlo con datos reales (depende de T8).
- [ ] **T8. Aplicar la migración en Supabase** (requiere aprobación)
  Hecho cuando: un usuario con sesión accede a sus datos y no a los de otro.
- [ ] **T9. Verificación completa** (plan F)
  Hecho cuando: lint, test y build pasan, la consola está limpia y se probaron todos los flujos.
