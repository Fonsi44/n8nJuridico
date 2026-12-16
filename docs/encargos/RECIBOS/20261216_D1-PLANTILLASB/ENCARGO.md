# D1-PLANTILLASB — Recuperar un borrador con citas que ya no están disponibles

Complejidad: media (tres fuentes del redactor, validación estricta existente y regresión con Postgres)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0171 (`pjm search 'CitaAusente'`). El commit original `eec5c22` es anterior a la tabla. Coordinación asignó la base funcional D1-PLANTILLAS (Plan 6, fase 1, líneas 51-53). Lee D24 y D27 en `docs/DECISIONES.md` y `docs/conocimiento/paginas/trampas-encargos.md`.

`web/lib/redaccion/borradores.ts:9-24` recupera por expediente y cuenta el escrito versionado y la biblioteca disponible. `web/componentes/redaccion/Redactor.tsx:125` llama durante el render a `componer`, que lanza en `web/lib/redaccion/escrito.ts:127-141`. El guardado valida con esa misma composición en `web/lib/redaccion/borradores.ts:28-31`. `web/lib/salidas/error-http.ts:11` convierte `CitaAusente` en 409 donde se usa ese controlador. Coordina el orden con #0158, que puede cambiar la disponibilidad de citas en la biblioteca.

## Lo que hay que hacer

1. Añade a `componer(e, citas, modo: "estricto" | "editor" = "estricto")` el modo de editor. Cuando falte el ID, el modo estricto debe lanzar `CitaAusente` como ahora. En el editor conserva el texto y la posición del tramo, devuelve su cita sin resolver y omite su nota. Mantén la numeración consecutiva de las citas resueltas y conserva intacto el `Escrito` de entrada.
2. Usa el modo `"editor"` exclusivamente en `Redactor`. Guardado, exportación y copia siguen usando composición estricta. Cuenta las referencias en el escrito original para aplicar `limiteCitas` (40, `escrito.ts:41`). Detecta las ausentes por el ID del tramo original y la resolución del mismo tramo en el documento. Si queda alguna, muestra un aviso `role="alert"` con «Una o más citas ya no están disponibles. Quítelas para guardar o exportar el escrito.», deshabilita «Guardar borrador» y omite `Exportar` completo, incluida la copia a nube. Conserva los campos editables y el regreso al expediente.
3. En `Hoja` muestra «Cita no disponible» donde el tramo original tenga referencia sin resolver y ofrece un botón `type="button"` con nombre accesible «Quitar cita no disponible N» (N es su ordinal de lectura entre las ausentes, desde 1). Usa la acción de retirada y enfoque existente. Tras quitar una cita, conserva el foco del editor en el tramo correspondiente. Al retirar la última, desaparece el aviso y vuelven el guardado y la exportación según sus reglas actuales. El guardado es expreso y conserva el control por versión.

## Comprobación previa

Sonda de solo lectura ejecutada con el `Redactor` y el compositor actuales transpilados en memoria, ganchos de React sustituidos, un tramo con texto y una referencia válida sintácticamente, y biblioteca vacía. La llamada al componente lanzó `CitaAusente: Una cita ya no está en este expediente. Revise las consultas guardadas.`. La regresión del encargo monta la interfaz y usa un borrador procedente de Postgres.

## Archivos que puedes tocar

- `web/lib/redaccion/escrito.ts`
- `web/componentes/redaccion/Redactor.tsx`
- `web/componentes/redaccion/Hoja.tsx`
- `web/pruebas/redactor-cita-ausente.test.tsx`
- `tmp_codex/RESULTADO.md`

## Tests

Con `prepararEsquema(aleatorio())` y un expediente de prueba con un guardado de las grabaciones actuales, persiste en el esquema de prueba un borrador histórico con una cita vigente y dos referencias ausentes. Siembra solo ese borrador mediante SQL parametrizado, usando un ID de cuenta y expediente de la prueba. Monta el `Redactor` con los datos de `leerBorrador`. Comprueba texto a ambos lados de los tramos, su posición, una cita válida con su nota, aviso y ausencia de exportaciones. Quita una ausente y comprueba que sigue bloqueado. Quita la última, comprueba controles activos, guarda por la ruta existente con Postgres y reabre como cuenta propietaria. Comprueba que otra cuenta recibe 404 al pedir el borrador del mismo expediente. Coteja que el texto y la cita válida se mantienen, y que las referencias ausentes no se eliminaron de la fila antes del guardado expreso. Cubre también el compositor estricto y el intento de entregar por la frontera de salida existente, con rechazo por cita ausente. Da un timeout propio de 30 s a la prueba que monta la interfaz y usa Postgres. Comprueba el foco al retirar, que 40 referencias siguen agotando el cupo cuando alguna no se resuelve y que el modo editor deja intacto el original, por ejemplo cotejándolo con una copia congelada. Usa stubs solo para el entorno de interfaz o del transporte, conservando el repositorio y la persistencia reales.

- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/redactor-cita-ausente.test.tsx pruebas/escrito.test.ts pruebas/exportacion.test.ts pruebas/escrito-nube.test.ts`
- `pnpm -C web typecheck`
- `pnpm -C web lint`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/redaccion/escrito.ts,componentes/redaccion/Redactor.tsx,componentes/redaccion/Hoja.tsx`

## Aceptación

El redactor abre el borrador histórico y permite recuperar su texto y sus citas vigentes. Las citas ausentes se señalan en su posición y solo desaparecen del borrador guardado por acción expresa del usuario. La exportación y la copia requieren un escrito con todas las referencias resueltas. Registra el rojo, el verde y la mutación por fuente con el umbral vigente del 85 %.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
