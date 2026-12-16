# I2-CORREOB — Alinear las guías web con la retirada de la lectura de Gmail

Complejidad: baja (corrección de dos guías cotejada con el comportamiento actual)
Carril: E
Skills: superpowers:verification-before-completion

## Antecedentes

Repara #0199. El texto antiguo llegó en `2e5813b`. I2-CORREO retiró la lectura delegada de Gmail en `9243982` y mantuvo la importación local y Outlook por mensaje. Lee la fase de correo de `docs/superpowers/plans/2026-12-13-integraciones.md` y la revisión de `docs/encargos/RECIBOS/20261213_I2-CORREO/REVISION.md`. El resumen de integraciones, el apartado Gmail y Outlook y la guía de usuario aún describen un camino con bandera para Gmail.

## Lo que hay que hacer

1. Actualiza el resumen y las secciones de correo de `web/INTEGRACIONES.md` y `web/README.md`. La vía disponible para Gmail consiste en descargar su original .eml desde el propio proveedor y seleccionar ese archivo en la importación local, que exige un almacén configurado. El camino de conexión de lectura de Gmail permanece retirado aunque se suministre su antigua variable. Si mencionas que la API de Gmail figuraba habilitada en la consola, identifica ese dato como inventario histórico, independiente del producto. Retira las instrucciones y enlaces que orientan a solicitar `gmail.readonly`.
2. Documenta Outlook por separado como integración de correo apagada de origen. Conserva su requisito de autorización específica, alcance `Mail.Read`, búsqueda de un solo mensaje por Message-ID, .eml local como alternativa y las comprobaciones locales ya descritas. Ajusta las referencias al permiso durante descargas para que nombren los servicios que lo usan actualmente. Conserva los enlaces internos y el procedimiento local ya vigente.
3. Limita la reparación a documentación. Coteja la información con el código que autoriza y presenta opciones y con el test local de conexiones. Usa la configuración de prueba aislada de la suite cuando corresponda. Cualquier consentimiento, cambio de bandera, cuenta, consola, conexión real o prueba con un proveedor queda fuera del encargo.

## Comprobación previa

Sonda Node de solo lectura sobre `integracionActiva`, transpilada en memoria. Ante dos objetos de entorno sintéticos, la antigua bandera de Gmail devolvió falso y la de Outlook devolvió verdadero. El estado descrito en ambas guías diverge de esta comprobación para Gmail.

## Tests

- `pnpm -C web test pruebas/conexiones.test.ts`
- `git diff --check`
- Coteja las secciones intervenidas y los destinos de los enlaces internos. `rg -n 'WEB_GMAIL|gmail\.readonly|Message-ID|WEB_OUTLOOK' web/README.md web/INTEGRACIONES.md`

## Archivos que puedes tocar

- `web/INTEGRACIONES.md`
- `web/README.md`
- `tmp_codex/RESULTADO.md`

## Aceptación

Las dos guías describen el .eml local, la retirada del permiso de Gmail y el estado actual de Outlook sin instruir al lector para que cambie permisos. El resultado cita el cotejo local con el comportamiento existente. Encargo documental sin fuente productiva para medir mutación ni operación nueva que probar en Postgres.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
